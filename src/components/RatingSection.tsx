"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { Rating } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { Avatar } from "./Avatar";
import { Stars } from "./Stars";

export function RatingSection({ noteId, authorId, initial }: { noteId: string; authorId: string | null; initial: Rating[] }) {
  const { user, profile, refresh } = useAuth();
  const router = useRouter();
  const mine = initial.find((r) => r.user_id === user?.id);
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [comment, setComment] = useState(mine?.comment ?? "");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const own = user && authorId === user.id;

  const submit = async () => {
    setBusy(true);
    const { error } = await supabaseBrowser()
      .from("ratings")
      .upsert({ note_id: noteId, user_id: user!.id, stars, comment: comment.trim() || null });
    setBusy(false);
    if (!error) {
      setDone(true);
      refresh();
      router.refresh();
    }
  };

  return (
    <section className="no-print mt-10">
      <h2 className="mb-4 text-xl font-black">Bewertungen</h2>

      {!user ? (
        <div className="card mb-6 flex items-center justify-between gap-4 p-4">
          <p className="font-bold text-muted">Melde dich an, um diesen Zettel zu bewerten.</p>
          <Link href="/login" className="btn btn-primary btn-sm">Anmelden</Link>
        </div>
      ) : own ? null : (
        <div className="card mb-6 space-y-3 p-4">
          <div className="flex items-center gap-3">
            <Avatar n={profile?.avatar} size={36} />
            <Stars value={stars} size={28} onChange={setStars} />
            <span className="ml-auto text-sm font-extrabold text-muted">{stars}/5</span>
          </div>
          <textarea
            className="input min-h-20"
            placeholder="Was war hilfreich, was fehlt? (optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={1000}
          />
          <div className="flex items-center justify-end gap-3">
            {done && <span className="text-sm font-bold text-green-600">Gespeichert{!mine && " · +5 XP"}</span>}
            <button className="btn btn-primary btn-sm" onClick={submit} disabled={busy}>
              {mine ? "Aktualisieren" : "Bewerten"}
            </button>
          </div>
        </div>
      )}

      <ul className="space-y-3">
        {initial
          .filter((r) => r.comment)
          .map((r) => (
            <li key={r.user_id} className="card flex gap-3 p-4">
              <Avatar n={r.profiles?.avatar} size={36} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold">{r.profiles?.username}</span>
                  <Stars value={r.stars} size={13} />
                </div>
                <p className="mt-1 whitespace-pre-line font-semibold text-ink/80">{r.comment}</p>
              </div>
            </li>
          ))}
        {!initial.some((r) => r.comment) && <p className="font-semibold text-muted">Noch keine Kommentare.</p>}
      </ul>
    </section>
  );
}
