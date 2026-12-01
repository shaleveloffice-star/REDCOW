export type ChatKnowledge = {
  id: string;
  question: string;
  answer: string;
  status: "pending" | "draft" | "approved";
  source: string;
  updatedAt: string;
  approvedAt: string | null;
  approvedBy: string | null;
};
