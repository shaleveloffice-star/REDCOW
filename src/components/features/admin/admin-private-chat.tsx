"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AdminMarkdownTextarea } from "@/components/features/admin/admin-markdown-textarea";
import {
  askPrivateChatAction,
  deleteChatKnowledgeAction,
  deleteChatKnowledgeBulkAction,
  importChatFaqAction,
  saveChatKnowledgeAction
} from "@/server/actions/private-chat.actions";
import { renderInlineMarkdown } from "@/lib/seo-content/inline-markdown";
import type { ChatKnowledge } from "@/types/private-chat";

export function AdminPrivateChat() {
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<{ question: string; answer: string; source?: string; ok: boolean }[]>([]);
  return <div className="admin-chat-panel">
    <p>בדיקה פרטית לאדמין בלבד. כל שאלה נבדקת בפני עצמה מול תשובות מאושרות. אין להזין שמות לקוחות או פרטים אישיים.</p>
    <p>אין למידה אוטומטית מהשיחה. שאלות ללא תשובה נשמרות ברשימת הטיפול; שאר השיחה נמצאת רק בחלון הזה.</p>
    <div aria-live="polite" aria-relevant="additions" className="admin-chat-messages">
      {messages.map((message, index) => <article key={index} className="admin-chat-message">
        <strong>השאלה: {message.question}</strong>
        <p>{renderInlineMarkdown(message.answer)}</p>
        {message.source && <small>תשובה מאושרת: {message.source}</small>}
        {!message.ok && <small>הבדיקה לא הושלמה.</small>}
      </article>)}
    </div>
    <form className="admin-form" onSubmit={async event => {
      event.preventDefault();
      if (busy || !question.trim()) return;
      const sent = question;
      setBusy(true);
      try {
        const result = await askPrivateChatAction(sent);
        setMessages(previous => [...previous.slice(-19), { question: sent, answer: result.message, source: "source" in result ? result.source : undefined, ok: result.ok }]);
        if (result.ok) setQuestion("");
      } catch {
        setMessages(previous => [...previous.slice(-19), { question: sent, answer: "השליחה נכשלה. ודאו שאתם מחוברים לאדמין ונסו שוב.", ok: false }]);
      } finally { setBusy(false); }
    }}>
      <label htmlFor="chat-question">שאלת בדיקה</label>
      <textarea id="chat-question" required maxLength={600} value={question} onChange={event => setQuestion(event.target.value)} rows={3} />
      <div className="admin-chat-actions">
        <button className="button" disabled={busy || !question.trim()}>{busy ? "בודק…" : "שליחה לבדיקה"}</button>
        <button className="button secondary" type="button" disabled={busy} onClick={() => setMessages([])}>ניקוי השיחה בחלון</button>
      </div>
    </form>
  </div>;
}

function KnowledgeEditor({ row }: { row?: ChatKnowledge }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState(row?.answer || "");
  return <form className="admin-form admin-chat-editor" onSubmit={async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    data.set("answer", answer);
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    data.set("approve", submitter?.value === "yes" ? "yes" : "no");
    setBusy(true); setMessage("");
    try {
      await saveChatKnowledgeAction(data);
      setMessage(data.get("approve") === "yes" ? "התשובה אושרה ונוספה למאגר הצ׳אט." : "נשמרה טיוטה. הבוט לא ישתמש בה עד לאישור.");
      if (!row) {
        form.reset();
        setAnswer("");
      }
    } catch { setMessage("השמירה נכשלה. בדקו את החיבור וההרשאות ונסו שוב."); }
    finally { setBusy(false); }
  }}>
    <input type="hidden" name="id" value={row?.id || ""} />
    <label>שאלה<textarea name="question" defaultValue={row?.question || ""} required maxLength={600} rows={2} /></label>
    <AdminMarkdownTextarea
      label="תשובה"
      value={answer}
      onChange={setAnswer}
      required
      rows={4}
      placeholder="למשל: אפשר לראות את כל המנות ב[תפריט](/menu)."
      hint="סמנו טקסט ולחצו «קישור» — למשל לתפריט (/menu), למיקומים (/locations) או לכל עמוד באתר."
    />
    <p className="muted">שמירת טיוטה מסירה את התשובה מהמאגר הפעיל. אישור חל על הנוסח שנשמר כעת. יש להזין מידע עסקי בלבד.</p>
    <div className="admin-chat-actions">
      <button className="button secondary" disabled={busy} name="approve" value="no">שמירת טיוטה</button>
      <button className="button" disabled={busy} name="approve" value="yes">שמירה ואישור לבוט</button>
      {row && <button type="button" className="button secondary" disabled={busy} onClick={async () => {
        if (!window.confirm("למחוק את השאלה והתשובה מהמאגר?")) return;
        setBusy(true);
        try { await deleteChatKnowledgeAction(row.id); }
        catch { setMessage("המחיקה נכשלה. נסו שוב."); }
        finally { setBusy(false); }
      }}>מחיקה</button>}
    </div>
    <p role="status">{message}</p>
  </form>;
}

export function AdminChatKnowledge({ rows }: { rows: ChatKnowledge[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"review" | "approved">("review");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const labels = { pending: "ממתינה לתשובה", draft: "טיוטה", approved: "מאושרת לבוט" };
  const approvedCount = rows.filter((row) => row.status === "approved").length;
  const visible = useMemo(
    () =>
      rows.filter(
        (row) =>
          (filter === "approved" ? row.status === "approved" : row.status !== "approved") &&
          `${row.question} ${row.answer}`.includes(search)
      ),
    [filter, rows, search]
  );
  const visibleIds = useMemo(() => visible.map((row) => row.id), [visible]);
  const selectedVisibleCount = selectedIds.filter((id) => visibleIds.includes(id)).length;
  const allVisibleSelected = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;

  const setFilterTab = (next: "review" | "approved") => {
    setFilter(next);
    setSelectedIds([]);
  };

  const toggleSelected = (id: string, checked: boolean) => {
    setSelectedIds((previous) =>
      checked ? (previous.includes(id) ? previous : [...previous, id]) : previous.filter((item) => item !== id)
    );
  };

  const toggleSelectAllVisible = (checked: boolean) => {
    setSelectedIds((previous) => {
      if (checked) {
        return [...new Set([...previous, ...visibleIds])];
      }
      return previous.filter((id) => !visibleIds.includes(id));
    });
  };

  const deleteSelected = async () => {
    const ids = selectedIds.filter((id) => visibleIds.includes(id));
    if (!ids.length) return;
    if (!window.confirm(`למחוק ${ids.length} שאלות שנבחרו? פעולה זו לא ניתנת לביטול.`)) return;
    setBusy(true);
    setMessage("");
    try {
      const result = await deleteChatKnowledgeBulkAction(ids);
      setSelectedIds([]);
      setMessage(`נמחקו ${result.deleted} שאלות.`);
      router.refresh();
    } catch {
      setMessage("המחיקה המרובה נכשלה. נסו שוב.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-chat-panel">
      <p>אשרו רק מידע עדכני ומאומת על העסק. שיחות ופרטים אישיים אינם מתווספים למאגר התשובות באופן אוטומטי.</p>
      <button
        type="button"
        className="button secondary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setMessage("");
          try {
            await importChatFaqAction();
            setMessage("השאלות הקיימות באתר יובאו כטיוטות לבדיקה ואישור. שאלות שכבר קיימות לא נדרסו.");
            router.refresh();
          } catch {
            setMessage("הייבוא לא הושלם. ייתכן שנשמרו חלק מהטיוטות; אפשר לנסות שוב בלי ליצור כפילויות.");
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "מייבא…" : "ייבוא שאלות האתר כטיוטות"}
      </button>
      <p role="status">{message}</p>
      <details>
        <summary>הוספת שאלה ותשובה</summary>
        <KnowledgeEditor />
      </details>
      <div className="admin-chat-tabs" role="group" aria-label="תצוגת שאלות">
        <button type="button" aria-pressed={filter === "review"} onClick={() => setFilterTab("review")}>
          שאלות לטיפול ({rows.length - approvedCount})
        </button>
        <button type="button" aria-pressed={filter === "approved"} onClick={() => setFilterTab("approved")}>
          מאושרות לבוט ({approvedCount})
        </button>
      </div>
      <div className="admin-chat-actions admin-chat-bulk-bar">
        <label>
          חיפוש <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        {visibleIds.length > 0 ? (
          <>
            <label className="admin-chat-select-all">
              <input
                type="checkbox"
                checked={allVisibleSelected}
                disabled={busy}
                onChange={(event) => toggleSelectAllVisible(event.target.checked)}
              />
              <span>בחירת כל המוצגות ({visibleIds.length})</span>
            </label>
            <button
              type="button"
              className="button secondary admin-btn-danger"
              disabled={busy || selectedVisibleCount === 0}
              onClick={() => void deleteSelected()}
            >
              {busy ? "מוחק…" : `מחיקת נבחרות (${selectedVisibleCount})`}
            </button>
          </>
        ) : null}
      </div>
      {!visible.length && <p>אין שאלות בתצוגה הזו.</p>}
      {visible.map((row) => (
        <details key={`${row.id}-${row.updatedAt}`} className={selectedIds.includes(row.id) ? "is-selected" : undefined}>
          <summary>
            <label className="admin-chat-select-row" onClick={(event) => event.stopPropagation()}>
              <input
                type="checkbox"
                checked={selectedIds.includes(row.id)}
                disabled={busy}
                aria-label={`בחירת שאלה: ${row.question}`}
                onChange={(event) => toggleSelected(row.id, event.target.checked)}
              />
            </label>
            <span className="admin-chat-summary-text">
              {row.question}{" "}
              <span className={`admin-chat-status admin-chat-status--${row.status}`}>{labels[row.status]}</span>
            </span>
          </summary>
          <p className="muted">
            מקור: {row.source} · עדכון: {new Date(row.updatedAt).toLocaleString("he-IL")}
          </p>
          <KnowledgeEditor row={row} />
        </details>
      ))}
    </div>
  );
}
