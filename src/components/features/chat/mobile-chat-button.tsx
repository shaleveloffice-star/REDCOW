"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { isChatScrollVisible } from "@/lib/chat-scroll-visibility";

const MobileChatDialog = dynamic(() => import("./mobile-chat-dialog"), { ssr: false });

export function MobileChatButton() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) return;
    const mobile = window.matchMedia("(max-width: 767px)");
    let frame = 0;
    const update = () => {
      frame = 0;
      setVisible(mobile.matches && isChatScrollVisible(window.scrollY, document.documentElement.scrollHeight, window.innerHeight));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    mobile.addEventListener("change", schedule);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mobile.removeEventListener("change", schedule);
    };
  }, [open]);

  return <>
    {visible && <button ref={button} type="button" className="site-mobile-chat" dir="rtl" aria-label="שאלו את SO - פתיחת הצ׳אט" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      <span>שאלו את <bdi>SO</bdi></span>
    </button>}
    {open && <MobileChatDialog onDismiss={() => { setOpen(false); button.current?.focus({ preventScroll: true }); }} />}
  </>;
}
