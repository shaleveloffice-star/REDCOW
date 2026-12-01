export type ChatKnowledge = {
  id: string;
  question: string;
  answer: string;
  status: "pending" | "draft" | "approved";
  source: string;
  updatedAt: string;
  approvedAt: string | null;
  approvedBy: string | null;
  /** How many times this normalized question was asked in chat. */
  askCount: number;
  /** Last time this question was asked (ISO). */
  lastAskedAt: string | null;
};
