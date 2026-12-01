"use client";

import Link from "next/link";
import { SiteChatWidget } from "@/components/features/chat/site-chat-widget";
import { askPrivateChatAction } from "@/server/actions/private-chat.actions";

export function CustomerChatPreview() {
  return (
    <main className="customer-chat-preview" dir="rtl">
      <div className="customer-chat-preview-intro">
        <span className="customer-chat-eyebrow">SO WHAT · CHAT PREVIEW</span>
        <h1>עוד שאלה לפני הביס?</h1>
        <p>תצוגת לקוח לבדיקה פרטית. הצ׳אט הציבורי זמין גם ב־`/chat` ובפוטר.</p>
        <Link href="/admin/chat-questions">חזרה לניהול שאלות ותשובות</Link>
      </div>
      <SiteChatWidget
        openByDefault
        ask={(question) => askPrivateChatAction(question)}
        notice="תצוגת אדמין: כל שאלה נבדקת מול תשובות מאושרות. אין לשלוח פרטים אישיים."
      />
    </main>
  );
}
