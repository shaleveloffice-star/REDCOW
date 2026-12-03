"use client";

import { MessageCircle } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";

const MobileChatDialog = dynamic(() => import("./mobile-chat-dialog"), { ssr: false });

const LABELS = {
  he: { short: "שאלו את SO", aria: "שאלו את SO - פתיחת הצ׳אט" },
  en: { short: "Ask SO", aria: "Ask SO - open the chat" },
  fr: { short: "Demandez à SO", aria: "Demandez à SO - ouvrir le chat" }
} as const;

/** Floating chat launcher. Rendered inside the language FAB column so it always sits right above it. */
export function FloatingChatButton() {
  const pathname = usePathname() ?? "";
  const { locale } = useLocale();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const label = LABELS[locale] ?? LABELS.he;

  // The standalone /chat page already is the chat; admin pages are not part of the public site.
  if (pathname.startsWith("/admin") || pathname === "/chat") return null;

  return (
    <>
      <button
        ref={button}
        type="button"
        className="floating-chat"
        aria-label={label.aria}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <MessageCircle className="floating-chat-icon" aria-hidden="true" />
        <span className="floating-chat-label" aria-hidden="true">
          {label.short}
        </span>
      </button>
      {open && (
        <MobileChatDialog
          onDismiss={() => {
            setOpen(false);
            button.current?.focus({ preventScroll: true });
          }}
        />
      )}
    </>
  );
}
