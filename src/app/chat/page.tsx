import { BUSINESS } from "@/data/business";
import type { Metadata } from "next";
import { PublicSiteChat } from "@/components/features/chat/public-site-chat";
import { SITE_URL } from "@/lib/seo";
import "../admin/chat-preview/preview.css";
import "./chat-page.css";

export const metadata: Metadata = {
  title: `שאלו את SO | ${BUSINESS.name}`,
  description: "שאלו את העוזר הדיגיטלי של SO WHAT על התפריט, הכשרות, השעות וההגעה.",
  alternates: { canonical: `${SITE_URL}/chat` }
};

export default function PublicChatPage() {
  return (
    <main id="main-content" className="public-chat-page" dir="rtl">
      <div className="public-chat-page-intro">
        <p className="public-chat-eyebrow">שאלו את SO</p>
        <h1>עוד שאלה לפני הביס?</h1>
        <p>שאלו על התפריט, הכשרות, השעות או איך מגיעים — והעוזר הדיגיטלי שלנו יעזור.</p>
      </div>
      <PublicSiteChat />
    </main>
  );
}
