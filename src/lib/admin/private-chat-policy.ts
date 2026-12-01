import type { ChatKnowledge } from "@/types/private-chat";

export const CHAT_UNCERTAIN =
  "עדיין אין לי תשובה מאושרת לשאלה הזו. העברתי אותה לצוות, ובפעם הבאה כבר אוכל לענות עליה.";

export function cleanChatText(value: unknown, max: number): string {
  if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
    throw new Error(`יש להזין טקסט באורך של עד ${max} תווים.`);
  }
  return value.trim();
}

// Block obvious personal contact sharing — not normal business questions like opening hours.
export function hasContactDetails(value: string): boolean {
  if (/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(value)) return true;
  const digits = value.replace(/\D/g, "");
  // Require a phone-like cluster with enough digits (hours like 12:00-00:00 must not match).
  return digits.length >= 9 && /(?:\+?\d[\d\s().-]{8,}\d)/.test(value);
}

export function approvedChatEntries(rows: ChatKnowledge[]) {
  return rows.filter(row => row.status === "approved" && row.approvedAt && row.answer.trim());
}

export function selectedChatEntry(raw: string, rows: ChatKnowledge[]) {
  try {
    const result = JSON.parse(raw);
    if (result.supported !== true || typeof result.id !== "string") return null;
    return approvedChatEntries(rows).find(row => row.id === result.id) ?? null;
  } catch { return null; }
}
