import { requireAdmin } from "@/lib/auth/admin-guard";
import { AdminCard } from "@/components/features/admin/admin-card";
import { AdminChatKnowledge } from "@/components/features/admin/admin-private-chat";
import { listChatKnowledge } from "@/services/private-chat.service";

export default async function ChatQuestionsPage() {
  await requireAdmin();
  try {
    const rows = await listChatKnowledge();
    return (
      <AdminCard
        title="ניהול שאלות הצ׳אט"
        description="שאלות לטיפול, טיוטות ותשובות שאושרו לשימוש הבוט בלבד."
      >
        <AdminChatKnowledge rows={rows} />
      </AdminCard>
    );
  } catch {
    return (
      <AdminCard title="ניהול שאלות הצ׳אט">
        <p role="alert">
          לא ניתן לקרוא את מאגר השאלות. בדקו את חיבור Firebase Admin והרשאות הקריאה והכתיבה לאוסף
          privateChatKnowledge. אם המאגר עבר 500 שאלות נדרשת הרחבת מנגנון האחזור. לא מוצגים נתוני דוגמה.
        </p>
      </AdminCard>
    );
  }
}
