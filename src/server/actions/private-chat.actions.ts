"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { consumeRateLimitAsync, getRequestClientIp } from "@/lib/security/rate-limit";
import { CHAT_UNCERTAIN, cleanChatText, hasContactDetails } from "@/lib/admin/private-chat-policy";
import {
  bumpChatAskCount,
  chatCollection,
  listChatKnowledge,
  matchApprovedAnswer,
  queueChatQuestion
} from "@/services/private-chat.service";
import { getResolvedSeoPageContent } from "@/services/seo-content.service";

function refresh() {
  revalidateTag("chat-popular-questions", "max");
  revalidatePath("/admin/chat-questions");
  revalidatePath("/admin/chat-preview");
  revalidatePath("/chat");
}

type ChatAskResult =
  | { ok: true; message: string; source?: string }
  | { ok: false; message: string };

async function runChatAsk(
  input: string,
  rateKey: string,
  sourceLabel: string
): Promise<ChatAskResult> {
  let question: string;
  try {
    question = cleanChatText(input, 600);
  } catch {
    return { ok: false, message: "יש להזין שאלה קצרה וברורה." };
  }

  if (hasContactDetails(question)) {
    return {
      ok: false,
      message: "אפשר לשאול על העסק בלבד. בלי מספרי טלפון, דוא״ל או פרטים אישיים."
    };
  }

  if (!(await consumeRateLimitAsync(rateKey, 15, 60_000))) {
    return { ok: false, message: "נשלחו יותר מדי שאלות. נסו שוב בעוד דקה." };
  }

  let selected: Awaited<ReturnType<typeof matchApprovedAnswer>> = null;
  try {
    const rows = await listChatKnowledge();
    selected = await matchApprovedAnswer(question, rows);
  } catch (error) {
    console.error("[private-chat] match failed; queueing question for review", error);
  }

  if (selected) {
    try {
      await bumpChatAskCount(selected.id);
      refresh();
    } catch (error) {
      console.error("[private-chat] ask-count bump failed", error);
    }
    return { ok: true, message: selected.answer, source: selected.question };
  }

  try {
    await queueChatQuestion(question, "", sourceLabel);
    refresh();
    return { ok: true, message: CHAT_UNCERTAIN };
  } catch (error) {
    console.error("[private-chat] queue failed", error);
    return {
      ok: false,
      message: "לא ניתן לשמור את השאלה כרגע. נסו שוב בעוד רגע."
    };
  }
}

/** Public site chat — rate-limited by IP, no admin session required. */
export async function askPublicChatAction(input: string): Promise<ChatAskResult> {
  const ip = await getRequestClientIp();
  return runChatAsk(input, `public-chat:${ip || "unknown"}`, "צ׳אט האתר");
}

/** Admin preview / internal test chat. */
export async function askPrivateChatAction(input: string): Promise<ChatAskResult> {
  const session = await requireAdmin();
  return runChatAsk(input, `private-chat:${session.email}`, "בדיקת הצ׳אט");
}

export async function saveChatKnowledgeAction(form: FormData) {
  const session = await requireAdmin();
  const question = cleanChatText(form.get("question"), 600);
  const answer = cleanChatText(form.get("answer"), 3000);
  const approved = form.get("approve") === "yes";
  const id = String(form.get("id") || "");
  if (id && !/^[a-zA-Z0-9_-]{1,128}$/.test(id)) throw new Error("מזהה שאלה לא תקין.");
  const collection = await chatCollection();
  const ref = id ? collection.doc(id) : collection.doc();
  await ref.set(
    {
      question,
      answer,
      status: approved ? "approved" : "draft",
      source: "עריכת אדמין",
      updatedAt: new Date().toISOString(),
      approvedAt: approved ? new Date().toISOString() : null,
      approvedBy: approved ? session.email : null
    },
    { merge: true }
  );
  refresh();
}

const CHAT_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

export async function deleteChatKnowledgeAction(id: string) {
  await requireAdmin();
  if (!CHAT_ID_PATTERN.test(id)) throw new Error("מזהה שאלה לא תקין.");
  await (await chatCollection()).doc(id).delete();
  refresh();
}

export async function deleteChatKnowledgeBulkAction(ids: string[]) {
  await requireAdmin();
  const unique = [...new Set(ids.map((id) => String(id || "").trim()).filter(Boolean))];
  if (unique.length === 0) throw new Error("לא נבחרו שאלות למחיקה.");
  if (unique.length > 200) throw new Error("ניתן למחוק עד 200 שאלות במכה אחת.");
  if (unique.some((id) => !CHAT_ID_PATTERN.test(id))) throw new Error("מזהה שאלה לא תקין.");

  const collection = await chatCollection();
  await Promise.all(unique.map((id) => collection.doc(id).delete()));
  refresh();
  return { ok: true as const, deleted: unique.length };
}

export async function importChatFaqAction() {
  await requireAdmin();
  // Import is explicit and drafts only. Public FAQ approval does not imply chat approval.
  for (const page of ["home", "about", "menu", "locations", "kosher"] as const) {
    const content = await getResolvedSeoPageContent("he", page);
    for (const item of content.faq.items) {
      if (item.question.trim() && item.answer.trim()) {
        await queueChatQuestion(
          cleanChatText(item.question, 600),
          cleanChatText(item.answer, 3000),
          `שאלות האתר: ${page}`
        );
      }
    }
  }
  refresh();
}
