"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { clsx } from "clsx";
import { Clock, Loader2, Sparkles } from "lucide-react";
import { supabaseBrowser, supabaseConfigured } from "@/lib/supabase/client";
import { GRADES, QUEUE_COOLDOWN_MIN, QUEUE_INTERVAL_MIN, gradeLabel } from "@/lib/constants";
import type { QueueEntry, Subject } from "@/lib/types";
import { useAuth } from "./AuthProvider";
import { Avatar } from "./Avatar";

/** Nächster Cron-Lauf (alle 10 Minuten zur vollen Zehnerminute) */
function nextRun(now: number) {
  const step = QUEUE_INTERVAL_MIN * 60_000;
  return Math.ceil((now + 1000) / step) * step;
}

function fmt(ms: number) {
  const min = Math.max(0, Math.round(ms / 60_000));
  if (min < 1) return "gleich";
  if (min < 60) return `in ~${min} Min.`;
  return `in ~${Math.floor(min / 60)} Std. ${min % 60} Min.`;
}

export function AiQueue({ subjects }: { subjects: Subject[] }) {
  const { user } = useAuth();
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [recent, setRecent] = useState<QueueEntry[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [subject, setSubject] = useState<number | "">("");
  const [topic, setTopic] = useState("");
  const [grade, setGrade] = useState("");
  const [wishes, setWishes] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [lastMine, setLastMine] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!supabaseConfigured) return;
    const sb = supabaseBrowser();
    const sel = "id, user_id, subject_id, topic_name, grade, status, note_id, created_at, subjects(name, emoji), profiles(username, avatar)";
    const [{ data: q }, { data: r }] = await Promise.all([
      sb.from("ai_queue").select(sel).in("status", ["queued", "processing"]).order("created_at"),
      sb.from("ai_queue").select(sel).eq("status", "done").order("processed_at", { ascending: false }).limit(5),
    ]);
    setQueue((q ?? []) as unknown as QueueEntry[]);
    setRecent((r ?? []) as unknown as QueueEntry[]);
    if (user) {
      const { data: m } = await sb.from("ai_queue").select("created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle();
      setLastMine(m ? new Date(m.created_at).getTime() : null);
    }
  }, [user]);

  useEffect(() => {
    load();
    const t = setInterval(() => setNow(Date.now()), 15_000);
    const r = setInterval(load, 60_000);
    return () => {
      clearInterval(t);
      clearInterval(r);
    };
  }, [load]);

  const cooldownLeft = lastMine ? lastMine + QUEUE_COOLDOWN_MIN * 60_000 - now : 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const { error } = await supabaseBrowser()
      .from("ai_queue")
      .insert({ user_id: user!.id, subject_id: subject, topic_name: topic.trim(), grade, wishes: wishes.trim() || null });
    setBusy(false);
    if (error) {
      setMsg({ ok: false, text: error.message.includes("COOLDOWN") ? "Du kannst nur einen Wunsch pro Stunde abgeben." : error.message });
    } else {
      setMsg({ ok: true, text: "Du bist in der Warteschlange! 🎉" });
      setTopic("");
      setWishes("");
      load();
    }
  };

  const first = nextRun(now);
  const queuedOnly = queue.filter((q) => q.status === "queued");

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="card p-5">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-black">
          <Sparkles className="h-5 w-5 text-brand-500" /> Zettel wünschen
        </h2>
        <p className="mb-4 text-sm font-semibold text-muted">Alle {QUEUE_INTERVAL_MIN} Minuten erstellt die KI den nächsten Zettel aus der Schlange.</p>
        {!user ? (
          <div className="rounded-2xl bg-brand-50 p-4 text-sm font-bold">
            <Link href="/login" className="text-brand-600 underline">Melde dich an</Link>, um dir einen Zettel zu wünschen.
          </div>
        ) : cooldownLeft > 0 ? (
          <div className="rounded-2xl bg-brand-50 p-4 text-sm font-bold text-brand-700">
            <Clock className="mb-1 h-5 w-5" />
            Nächster Wunsch {fmt(cooldownLeft)} möglich.
            {msg?.ok && <p className="mt-2 text-green-700">{msg.text}</p>}
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <select className="input" value={subject} onChange={(e) => setSubject(Number(e.target.value) || "")} required aria-label="Fach">
                <option value="">Fach</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>
                ))}
              </select>
              <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)} required aria-label="Klassenstufe">
                <option value="">Stufe</option>
                {GRADES.map((g) => (
                  <option key={g} value={g}>{gradeLabel(g)}</option>
                ))}
              </select>
            </div>
            <input className="input" placeholder="Thema, z. B. Photosynthese" value={topic} onChange={(e) => setTopic(e.target.value)} minLength={2} maxLength={80} required />
            <textarea className="input min-h-16" placeholder="Wünsche (optional), z. B. mit Beispielaufgaben" value={wishes} onChange={(e) => setWishes(e.target.value)} maxLength={500} />
            {msg && <p className={clsx("text-sm font-bold", msg.ok ? "text-green-600" : "text-red-600")}>{msg.text}</p>}
            <button className="btn btn-primary w-full" disabled={busy}>
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : "In die Warteschlange"}
            </button>
          </form>
        )}
      </section>

      <section className="card p-5">
        <h2 className="mb-4 flex items-center justify-between text-lg font-black">
          Warteschlange
          <span className="chip py-0.5 text-xs">{queue.length} offen</span>
        </h2>
        {queue.length === 0 ? (
          <p className="py-6 text-center font-semibold text-muted">Die Schlange ist leer. Dein Wunsch wäre sofort dran!</p>
        ) : (
          <ol className="max-h-80 space-y-2 overflow-y-auto pr-1">
            {queue.map((q) => {
              const pos = queuedOnly.indexOf(q);
              const eta = q.status === "processing" ? "wird erstellt…" : fmt(first + pos * QUEUE_INTERVAL_MIN * 60_000 - now);
              const mine = q.user_id === user?.id;
              return (
                <li key={q.id} className={clsx("flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5", mine ? "border-brand-300 bg-brand-50" : "border-line")}>
                  <span className="w-5 text-center text-sm font-black text-muted">{q.status === "processing" ? <Loader2 className="h-4 w-4 animate-spin text-brand-500" /> : pos + 1}</span>
                  <span className="text-lg">{q.subjects?.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-extrabold">{q.topic_name}</div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-muted">
                      <Avatar n={q.profiles?.avatar} size={16} className="ring-0" /> {q.profiles?.username ?? "Gast"} · {gradeLabel(q.grade)}
                    </div>
                  </div>
                  <span className={clsx("shrink-0 text-xs font-extrabold", q.status === "processing" ? "text-brand-600" : "text-muted")}>{eta}</span>
                </li>
              );
            })}
          </ol>
        )}
        {recent.length > 0 && (
          <>
            <h3 className="mb-2 mt-5 text-sm font-black text-muted">Gerade fertig</h3>
            <ul className="space-y-1">
              {recent.map((r) => (
                <li key={r.id}>
                  <Link href={`/zettel/${r.note_id}`} className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-bold hover:bg-canvas">
                    {r.subjects?.emoji} <span className="truncate">{r.topic_name}</span>
                    <span className="ml-auto text-xs text-brand-600">Ansehen →</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
