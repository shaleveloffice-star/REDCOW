"use server";

import { unstable_cache } from "next/cache";
import { listChatKnowledge } from "@/services/private-chat.service";
import { popularChatQuestions } from "@/lib/chat-popular-questions";

const readPopularQuestions = unstable_cache(
  async () => popularChatQuestions(await listChatKnowledge()),
  ["chat-popular-questions-v1"],
  { revalidate: 60, tags: ["chat-popular-questions"] }
);

/** Expose only approved question labels, never the private review records. */
export async function getPopularChatQuestionsAction(): Promise<string[]> {
  return readPopularQuestions();
}
