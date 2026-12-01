import { approvedChatEntries, hasContactDetails } from "@/lib/admin/private-chat-policy";
import type { ChatKnowledge } from "@/types/private-chat";

export function popularChatQuestions(rows: ChatKnowledge[]): string[] {
  const seen = new Set<string>();
  return approvedChatEntries(rows)
    .filter(row => row.question.trim() && !hasContactDetails(row.question))
    .sort((a, b) => (b.askCount ?? 0) - (a.askCount ?? 0) || a.question.localeCompare(b.question, "he"))
    .filter(row => {
      const key = row.question.trim().replace(/\s+/g, " ").toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 5)
    .map(row => row.question.trim());
}
