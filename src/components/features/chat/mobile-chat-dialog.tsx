"use client";

import { SiteChatWidget } from "./site-chat-widget";
import { askPublicChatAction } from "@/server/actions/private-chat.actions";
import "@/app/admin/chat-preview/preview.css";

export default function MobileChatDialog({ onDismiss }: { onDismiss: () => void }) {
  return <SiteChatWidget ask={askPublicChatAction} openByDefault hideLauncher onDismiss={onDismiss} />;
}
