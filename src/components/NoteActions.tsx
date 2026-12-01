"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, Download, Flag, PenLine, Share2 } from "lucide-react";
import { supabaseBrowser, fileUrl } from "@/lib/supabase/client";
import { getSaved, putSaved, removeSaved } from "@/lib/local";
import type { Note } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { Modal } from "./Modal";

export function NoteActions({ note }: { note: Note }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [report, setReport] = useState(false);
  const [reason, setReason] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    getSaved(note.id).then((s) => setSaved(Boolean(s)));
  }, [note.id]);

  const toggleSave = async () => {
    if (saved) {
      await removeSaved(note.id);
      setSaved(false);
    } else {
      const now = new Date().toISOString();
      await putSaved({ note, savedAt: now, updatedAt: now, sync: false, annotations: {} });
      setSaved(true);
    }
  };

  const download = async () => {
    supabaseBrowser().rpc("count_download", { p_note: note.id });
    if (note.format === "text") return window.print();
    for (const [i, f] of note.files.entries()) {
      const res = await fetch(fileUrl(f));
      const blob = await res.blob();
      const ext = f.split(".").pop();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${note.title}${note.files.length > 1 ? ` (${i + 1})` : ""}.${ext}`;
      a.click();
      URL.revokeObjectURL(a.href);
    }
  };

  const share = async () => {
    const url = location.href;
    if (navigator.share) await navigator.share({ title: note.title, url }).catch(() => {});
    else await navigator.clipboard.writeText(url);
  };

  const sendReport = async () => {
    const { error } = await supabaseBrowser().from("reports").insert({ note_id: note.id, user_id: user!.id, reason });
    if (!error) setSent(true);
  };

  return (
    <div className="no-print flex flex-wrap gap-2">
      <button onClick={toggleSave} className={saved ? "btn btn-ghost btn-sm border-brand-300 text-brand-600" : "btn btn-primary btn-sm"}>
        {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
        {saved ? "Im Kollektiv" : "Speichern"}
      </button>
      {saved && (
        <Link href={`/kollektiv/${note.id}`} className="btn btn-ghost btn-sm">
          <PenLine className="h-4 w-4" /> Markieren
        </Link>
      )}
      <button onClick={download} className="btn btn-ghost btn-sm">
        <Download className="h-4 w-4" /> {note.format === "text" ? "Als PDF" : "Download"}
      </button>
      <button onClick={share} className="btn btn-ghost btn-sm" aria-label="Teilen">
        <Share2 className="h-4 w-4" />
      </button>
      <button onClick={() => setReport(true)} className="btn btn-ghost btn-sm text-muted" aria-label="Melden">
        <Flag className="h-4 w-4" />
      </button>

      <Modal open={report} onClose={() => setReport(false)} title="Zettel melden">
        {!user ? (
          <p className="font-semibold text-muted">
            Bitte <Link href="/login" className="text-brand-600 underline">melde dich an</Link>, um Inhalte zu melden.
          </p>
        ) : sent ? (
          <p className="font-semibold">Danke! Wir schauen uns das an.</p>
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-muted">Falsche Inhalte, Urheberrecht, Beleidigung oder Spam? Kurz beschreiben:</p>
            <textarea className="input min-h-24" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />
            <button className="btn btn-primary w-full" disabled={reason.trim().length < 3} onClick={sendReport}>
              Meldung senden
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
