import "server-only";
import { createHash } from "crypto";
import OpenAI from "openai";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "@/lib/firebase/admin-runtime";
import { approvedChatEntries, selectedChatEntry } from "@/lib/admin/private-chat-policy";
import { CHAT_MATCHING_INSTRUCTIONS } from "@/lib/admin/private-chat-matching";
import type { ChatKnowledge } from "@/types/private-chat";

const COLLECTION = "privateChatKnowledge";

function normalizeChatKnowledge(id: string, raw: FirebaseFirestore.DocumentData | undefined): ChatKnowledge {
  const askCount = typeof raw?.askCount === "number" && raw.askCount > 0 ? Math.floor(raw.askCount) : 1;
  return {
    id,
    question: String(raw?.question ?? ""),
    answer: String(raw?.answer ?? ""),
    status:
      raw?.status === "approved" || raw?.status === "draft" || raw?.status === "pending"
        ? raw.status
        : "pending",
    source: String(raw?.source ?? ""),
    updatedAt: String(raw?.updatedAt ?? ""),
    approvedAt: typeof raw?.approvedAt === "string" ? raw.approvedAt : null,
    approvedBy: typeof raw?.approvedBy === "string" ? raw.approvedBy : null,
    askCount,
    lastAskedAt:
      typeof raw?.lastAskedAt === "string"
        ? raw.lastAskedAt
        : typeof raw?.updatedAt === "string"
          ? raw.updatedAt
          : null
  };
}

export async function chatCollection() {
  const db = await getAdminFirestore();
  if (!db) throw new Error("חיבור Firebase Admin חסר. יש להגדיר הרשאות שרת למסד הנתונים.");
  return db.collection(COLLECTION);
}

export async function listChatKnowledge(): Promise<ChatKnowledge[]> {
  const snapshot = await (await chatCollection()).orderBy("updatedAt", "desc").limit(501).get();
  if (snapshot.size > 500) throw new Error("מאגר הבדיקה הגיע למגבלת 500 שאלות. יש לצמצם אותו לפני המשך הבדיקה.");
  return snapshot.docs.map((doc) => normalizeChatKnowledge(doc.id, doc.data()));
}

export async function bumpChatAskCount(id: string) {
  if (!id) return;
  const now = new Date().toISOString();
  await (await chatCollection()).doc(id).set(
    {
      askCount: FieldValue.increment(1),
      lastAskedAt: now
    },
    { merge: true }
  );
}

export async function queueChatQuestion(question: string, answer = "", source = "בדיקת הצ׳אט") {
  const id = createHash("sha256").update(question.trim().replace(/\s+/g, " ").toLowerCase()).digest("hex");
  const ref = (await chatCollection()).doc(id);
  const now = new Date().toISOString();
  // create is atomic: repeated questions/imports never overwrite an approved answer.
  try {
    await ref.create({
      question,
      answer,
      source,
      status: answer ? "draft" : "pending",
      updatedAt: now,
      approvedAt: null,
      approvedBy: null,
      askCount: 1,
      lastAskedAt: now
    });
  } catch (error) {
    if ((error as { code?: number }).code !== 6) throw error;
    const existing = await ref.get();
    if (!existing.exists) return;
    const data = existing.data() as ChatKnowledge | undefined;
    const patch: Record<string, unknown> = {
      askCount: FieldValue.increment(1),
      lastAskedAt: now
    };
    // Keep pending/draft visible at the top of the review queue.
    if (data && data.status !== "approved") {
      patch.updatedAt = now;
      if (answer && !String(data.answer || "").trim()) {
        patch.answer = answer;
        patch.status = "draft";
      }
    }
    await ref.set(patch, { merge: true });
  }
}

export async function matchApprovedAnswer(question: string, rows: ChatKnowledge[]) {
  const approved = approvedChatEntries(rows);
  if (!approved.length) return null;
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    console.error("[private-chat] OPENAI_API_KEY missing; skipping match and queueing for review");
    return null;
  }
  const client = new OpenAI({ apiKey, timeout: 20_000, maxRetries: 0 });
  const response = await client.responses.create({
    model: process.env.OPENAI_CHAT_MODEL?.trim() || "gpt-4.1",
    store: false,
    max_output_tokens: 200,
    input: [
      { role: "system", content: CHAT_MATCHING_INSTRUCTIONS },
      {
        role: "user",
        content: JSON.stringify({
          question,
          entries: approved.map(({ id, question: entryQuestion, answer }) => ({
            id,
            question: entryQuestion,
            answer
          }))
        })
      }
    ],
    text: {
      format: {
        type: "json_schema",
        name: "approved_faq_selection",
        strict: true,
        schema: {
          type: "object",
          properties: { supported: { type: "boolean" }, id: { type: "string" } },
          required: ["supported", "id"],
          additionalProperties: false
        }
      }
    }
  });
  const selected = selectedChatEntry(response.output_text, approved);
  if (!selected) return null;
  // Re-read to respect edits/revocations that happened while the provider was running.
  const current = await (await chatCollection()).doc(selected.id).get();
  const latest = current.exists ? normalizeChatKnowledge(current.id, current.data()) : null;
  return latest && latest.updatedAt === selected.updatedAt && approvedChatEntries([latest]).length
    ? latest
    : null;
}
