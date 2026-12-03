"use client";

import { useEffect, useId, useRef, useState } from "react";

import { useLocale } from "@/components/providers/locale-provider";
import { IconLanguage } from "@/components/shared/site-icons";
import { LOCALE_ACCESSIBLE_NAMES, LOCALE_LABELS, LOCALES, type Locale } from "@/i18n/config";

const LANGUAGE_PREVIEW_INTERVAL = 5000;
const MAX_LANGUAGE_PREVIEW_RUNS = 4;

export function FloatingLanguageButton({ children }: { children?: React.ReactNode } = {}) {
  const { locale, setLocale, messages } = useLocale();
  const [open, setOpen] = useState(false);
  const [rolling, setRolling] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(() => LOCALES.indexOf(locale));
  const rootRef = useRef<HTMLDivElement>(null);
  const previewRunsRef = useRef(0);
  const menuId = useId();

  useEffect(() => {
    const selectedIndex = LOCALES.indexOf(locale);
    setPreviewIndex(selectedIndex);
    setRolling(false);
    if (open) return;
    if (previewRunsRef.current >= MAX_LANGUAGE_PREVIEW_RUNS) return;
    let steps: number[] = [];
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      if (previewRunsRef.current >= MAX_LANGUAGE_PREVIEW_RUNS) {
        window.clearInterval(timer);
        return;
      }
      previewRunsRef.current += 1;
      steps.forEach((id) => window.clearTimeout(id));
      steps = [];
      setRolling(true);
      setPreviewIndex((selectedIndex + 1) % LOCALES.length);
      for (let step = 2; step <= LOCALES.length * 3; step++) {
        steps.push(
          window.setTimeout(() => {
            setPreviewIndex((selectedIndex + step) % LOCALES.length);
            if (step === LOCALES.length * 3) setRolling(false);
          }, (step - 1) * 360)
        );
      }
      if (previewRunsRef.current >= MAX_LANGUAGE_PREVIEW_RUNS) {
        window.clearInterval(timer);
      }
    }, LANGUAGE_PREVIEW_INTERVAL);
    return () => {
      window.clearInterval(timer);
      steps.forEach((id) => window.clearTimeout(id));
    };
  }, [locale, open]);
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const selectLocale = (code: Locale) => {
    setLocale(code);
    setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={`floating-lang floating-lang-glass${rolling ? " is-expanded" : ""}${open ? " is-open" : ""}`}
    >
      {open ? (
        <div id={menuId} className="floating-lang-menu" role="menu" aria-label={messages.lang.label}>
          {LOCALES.map((code) => {
            const isActive = code === locale;
            return (
              <button
                key={code}
                type="button"
                role="menuitemradio"
                className={`floating-lang-option${isActive ? " is-active" : ""}`}
                aria-checked={isActive}
                aria-label={`${messages.lang.switchTo}: ${LOCALE_ACCESSIBLE_NAMES[code]}`}
                onClick={() => selectLocale(code)}
              >
                <span className="floating-lang-option-code">{LOCALE_LABELS[code]}</span>
                <span className="floating-lang-option-name">{LOCALE_ACCESSIBLE_NAMES[code]}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <button
        type="button"
        className="floating-lang-toggle"
        aria-label={messages.lang.label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <IconLanguage className="floating-lang-icon" />
        <span className="floating-lang-current" aria-hidden="true" dir="auto">
          {LOCALE_LABELS[open ? locale : LOCALES[previewIndex]]}
        </span>
      </button>
      {/* Extra FAB (chat) — CSS order places it visually above the language button. */}
      {children}
    </div>
  );
}
