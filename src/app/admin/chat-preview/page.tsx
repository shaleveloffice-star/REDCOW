import { requireAdmin } from "@/lib/auth/admin-guard";
import { CustomerChatPreview } from "@/components/features/admin/customer-chat-preview";
import "./preview.css";

export const dynamic = "force-dynamic";

export default async function ChatPreviewPage() {
  await requireAdmin();
  return <CustomerChatPreview />;
}
