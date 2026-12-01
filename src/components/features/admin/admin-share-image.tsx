"use client";
import { useState } from "react";
import { AdminImageUrlField } from "./admin-site-image-picker";
import type { AdminPickableImage } from "@/lib/admin/pickable-site-images";
import { saveShareImageAction } from "@/server/actions/settings.actions";

export function AdminShareImage({ initial, images }: { initial: string; images: AdminPickableImage[] }) {
  const [url, setUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return <form className="admin-form" onSubmit={async event => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const data = new FormData();
      data.set("imageUrl", url);
      await saveShareImageAction(data);
      setMessage("תמונת השיתוף נשמרה");
    } catch {
      setMessage("השמירה נכשלה. בחרו תמונה ונסו שוב.");
    } finally { setBusy(false); }
  }}>
    <AdminImageUrlField label="התמונה שתופיע בשיתוף קישור" images={images} value={url} onChange={setUrl} />
    <p>מומלץ לבחור תמונה רוחבית בגודל 1200×630. WhatsApp עשויה להמשיך להציג תצוגה מקדימה שנשמרה במטמון.</p>
    <button className="button" disabled={busy || !url}>{busy ? "שומר…" : "שמירת תמונת שיתוף"}</button>
    <p role="status">{message}</p>
  </form>;
}
