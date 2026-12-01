"use client";

import { ArrowUp, MessageCircle, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { renderInlineMarkdown } from "@/lib/seo-content/inline-markdown";
import { getPopularChatQuestionsAction } from "@/server/actions/chat-popular.actions";

type Message = { role: "user" | "assistant"; text: string };

type SiteChatWidgetProps = {
  ask: (question: string) => Promise<{ ok: boolean; message: string }>;
  openByDefault?: boolean;
  notice?: string;
  hideLauncher?: boolean;
  onDismiss?: () => void;
};

export function SiteChatWidget({
  ask,
  openByDefault = true,
  hideLauncher = false,
  onDismiss,
  notice = "אפשר לשאול על התפריט, הכשרות, השעות וההגעה. בלי פרטים אישיים."
}: SiteChatWidgetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const feed = useRef<HTMLDivElement>(null);
  const launch = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(openByDefault);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    getPopularChatQuestionsAction().then(rows => {
      if (active) setSuggestions(rows);
    }).catch(() => { /* The chat remains usable when suggestions are unavailable. */ });
    return () => { active = false; };
  }, [open]);

  useLayoutEffect(() => {
    const element = dialog.current;
    if (open && !element?.open) element?.showModal();
    if (!open && element?.open) element.close();
    const previous = document.body.style.overflow;
    const previousRoot = document.documentElement.style.overflow;
    if (open) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = previous;
      document.documentElement.style.overflow = previousRoot;
    };
  }, [open]);

  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight;
  }, [messages, busy, open]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setQuestion("");
    setMessages((previous) => [...previous.slice(-38), { role: "user", text: trimmed }]);
    try {
      const result = await ask(trimmed);
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: result.message || "כרגע לא הצלחתי לבדוק את המידע. אפשר לנסות שוב בעוד רגע."
        }
      ]);
    } catch {
      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: "השליחה לא הצליחה. נסו שוב בעוד רגע." }
      ]);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      {!hideLauncher && <button
        ref={launch}
        type="button"
        className="customer-chat-launch"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <MessageCircle size={22} aria-hidden="true" /> שאלו את SO
      </button>}
      <dialog
        ref={dialog}
        dir="rtl"
        className="customer-chat-window"
        aria-labelledby="customer-chat-title"
        onClose={() => {
          setOpen(false);
          launch.current?.focus({ preventScroll: true });
          onDismiss?.();
        }}
      >
        <div className="customer-chat-frame">
          <header className="customer-chat-header">
            <div className="customer-chat-avatar" aria-hidden="true">
              SO
              <br />
              WHAT?
            </div>
            <div>
              <h2 id="customer-chat-title">שאלו את <bdi>SO</bdi></h2>
              <p>
                <span aria-hidden="true" /> העוזר הדיגיטלי של SO WHAT
              </p>
            </div>
            <button
              type="button"
              className="customer-chat-close"
              onClick={() => dialog.current?.close()}
              aria-label="סגירת הצ׳אט"
              autoFocus
            >
              <X size={20} />
            </button>
          </header>
          <div
            className="customer-chat-feed"
            ref={feed}
            role="log"
            aria-label="השיחה עם SO WHAT"
            aria-live="polite"
            aria-relevant="additions"
          >
            <div className="customer-chat-welcome">
              <span className="customer-chat-welcome-mark" aria-hidden="true">
                <MessageCircle size={28} />
              </span>
              <h3>היי, מה תרצו לדעת?</h3>
              <p>
                על התפריט, הכשרות או הדרך אלינו.
                <br />
                שאלו אותי ואנסה לעזור.
              </p>
            </div>
            <p className="customer-chat-notice">{notice}</p>
            {suggestions.length > 0 ? (
              <section className="customer-chat-suggestions" aria-label="שאלות נפוצות">
                <h3 className="customer-chat-faq-title">שאלות נפוצות</h3>
                {suggestions.map((text) => (
                  <button key={text} type="button" disabled={busy} onClick={() => void send(text)}>
                    {text}
                    <span aria-hidden="true">↖</span>
                  </button>
                ))}
              </section>
            ) : null}
            {messages.map((message, index) => (
              <div className={`customer-chat-bubble customer-chat-bubble--${message.role}`} key={index}>
                <span className="customer-chat-speaker">
                  {message.role === "user" ? "אתם" : "SO WHAT"}
                </span>
                <p>{message.role === "assistant" ? renderInlineMarkdown(message.text) : message.text}</p>
              </div>
            ))}
            {busy ? (
              <div className="customer-chat-typing" role="status">
                <span />
                <span />
                <span />
                <span className="customer-chat-typing-label">בודק את המידע…</span>
              </div>
            ) : null}
          </div>
          <footer className="customer-chat-composer">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void send(question);
              }}
            >
              <input
                aria-label="ההודעה שלכם"
                placeholder="מה תרצו לשאול?"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                maxLength={600}
                required
                autoComplete="off"
                enterKeyHint="send"
              />
              <button type="submit" disabled={busy || !question.trim()} aria-label="שליחת הודעה">
                <ArrowUp size={22} />
              </button>
            </form>
            <p>SO WHAT · ביס טוב מתחיל בשיחה</p>
          </footer>
        </div>
      </dialog>
    </>
  );
}
