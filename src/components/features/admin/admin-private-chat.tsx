"use client";

import { useState } from "react";
import { AdminMarkdownTextarea } from "@/components/features/admin/admin-markdown-textarea";
import { askPrivateChatAction, deleteChatKnowledgeAction, importChatFaqAction, saveChatKnowledgeAction } from "@/server/actions/private-chat.actions";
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
  const [filter, setFilter] = useState("review");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const labels = { pending: "ממתינה לתשובה", draft: "טיוטה", approved: "מאושרת לבוט" };
  const approvedCount = rows.filter(row => row.status === "approved").length;
  const visible = rows.filter(row => (filter === "approved" ? row.status === "approved" : row.status !== "approved") && `${row.question} ${row.answer}`.includes(search));
  return <div className="admin-chat-panel">
    <p>אשרו רק מידע עדכני ומאומת על העסק. שיחות ופרטים אישיים אינם מתווספים למאגר התשובות באופן אוטומטי.</p>
    <button type="button" className="button secondary" disabled={busy} onClick={async () => {
      setBusy(true); setMessage("");
      try { await importChatFaqAction(); setMessage("השאלות הקיימות באתר יובאו כטיוטות לבדיקה ואישור. שאלות שכבר קיימות לא נדרסו."); }
      catch { setMessage("הייבוא לא הושלם. ייתכן שנשמרו חלק מהטיוטות; אפשר לנסות שוב בלי ליצור כפילויות."); }
      finally { setBusy(false); }
    }}>{busy ? "מייבא…" : "ייבוא שאלות האתר כטיוטות"}</button>
    <p role="status">{message}</p>
    <details><summary>הוספת שאלה ותשובה</summary><KnowledgeEditor /></details>
    <div className="admin-chat-tabs" role="group" aria-label="תצוגת שאלות">
      <button type="button" aria-pressed={filter === "review"} onClick={() => setFilter("review")}>
        שאלות לטיפול ({rows.length - approvedCount})
      </button>
      <button type="button" aria-pressed={filter === "approved"} onClick={() => setFilter("approved")}>
        מאושרות לבוט ({approvedCount})
      </button>
    </div>
    <div className="admin-chat-actions">
      <label>חיפוש <input type="search" value={search} onChange={event => setSearch(event.target.value)} /></label>
    </div>
    {!visible.length && <p>אין שאלות בתצוגה הזו.</p>}
    {visible.map(row => <details key={`${row.id}-${row.updatedAt}`}>
      <summary>{row.question} <span className={`admin-chat-status admin-chat-status--${row.status}`}>{labels[row.status]}</span></summary>
      <p className="muted">מקור: {row.source} · עדכון: {new Date(row.updatedAt).toLocaleString("he-IL")}</p>
      <KnowledgeEditor row={row} />
    </details>)}
  </div>;
}
