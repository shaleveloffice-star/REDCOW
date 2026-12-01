import Link from "next/link";
import { requireAdmin } from "@/lib/auth/admin-guard";
import { AdminCard } from "@/components/features/admin/admin-card";
import { AdminPrivateChat } from "@/components/features/admin/admin-private-chat";

export default async function ChatTestPage() {
  await requireAdmin();
  return <AdminCard title="בדיקת הצ׳אט" description="סביבת בדיקה פרטית - לא מוצגת באתר הציבורי.">
    <Link href="/admin/chat-questions">ניהול שאלות ותשובות מאושרות</Link>
    <p><Link href="/admin/chat-preview">פתיחת תצוגת הצ׳אט ללקוח</Link></p>
    {!process.env.OPENAI_API_KEY?.trim() && <p role="status">חסר OPENAI_API_KEY בשרת. יש להגדיר אותו כדי להפעיל התאמת תשובות באמצעות AI.</p>}
    <AdminPrivateChat />
  </AdminCard>;
}
