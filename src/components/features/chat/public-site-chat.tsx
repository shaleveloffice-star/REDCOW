"use client";

import { SiteChatWidget } from "@/components/features/chat/site-chat-widget";
import { askPublicChatAction } from "@/server/actions/private-chat.actions";

export function PublicSiteChat() {
  return (
    <SiteChatWidget
      openByDefault
      ask={(question) => askPublicChatAction(question)}
      notice="אפשר לשאול על התפריט, הכשרות, השעות וההגעה. בלי פרטים אישיים."
    />
  );
}
