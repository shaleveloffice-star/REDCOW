"use client";

import { SiteChatWidget } from "./site-chat-widget";
import { createPortal } from "react-dom";
import { askPublicChatAction } from "@/server/actions/private-chat.actions";
import "@/app/admin/chat-preview/preview.css";

export default function MobileChatDialog({ onDismiss }: { onDismiss: () => void }) {
  return createPortal(
    <SiteChatWidget ask={askPublicChatAction} openByDefault hideLauncher onDismiss={onDismiss} />,
    document.body
  );
}
