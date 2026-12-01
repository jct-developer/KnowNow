"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import { BookOpen, LogOut, PlayCircle, Shield, Star } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { levelInfo } from "@/lib/constants";
import { NOTE_SELECT, type Note } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { Avatar } from "@/components/Avatar";
import { Empty } from "@/components/Empty";
import { NoteGrid } from "@/components/NoteCard";
import { Modal } from "@/components/Modal";

export default function ProfilePage() {
  const { user, profile, loading, refresh } = useAuth();
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [stats, setStats] = useState({ notes_count: 0, rating_ratio: 0 });
  const [pick, setPick] = useState(false);

  useEffect(() => {
    if (!user) return;
    const sb = supabaseBrowser();
    sb.from("notes").select(NOTE_SELECT).eq("author_id", user.id).order("created_at", { ascending: false }).then(({ data }: { data: unknown }) => setNotes((data ?? []) as Note[]));
    sb.from("profile_stats").select("notes_count, rating_ratio").eq("id", user.id).maybeSingle().then(({ data }: { data: typeof stats | null }) => data && setStats(data));
  }, [user]);

  if (loading) return null;
  if (!user || !profile)
    return (
      <Empty img="roadtoknowledge" title="Dein Profil" text="Melde dich an, um Zettel zu teilen, XP zu sammeln und deine Zettel auf allen Geräten zu haben.">
        <div className="flex flex-col gap-3">
          <Link href="/login" className="btn btn-primary">Anmelden oder registrieren</Link>
          <button className="btn btn-ghost" onClick={() => window.dispatchEvent(new Event("show-onboarding"))}>
            <PlayCircle className="h-5 w-5" /> Einführung ansehen
          </button>
        </div>
      </Empty>
    );

  const lvl = levelInfo(profile.xp);

  const setAvatar = async (n: number) => {
    await supabaseBrowser().from("profiles").update({ avatar: n }).eq("id", user.id);
    setPick(false);
    refresh();
  };

  return (
    <div className="space-y-8">
      <section className="card flex flex-col items-center gap-4 p-6 text-center md:flex-row md:text-left">
        <button onClick={() => setPick(true)} aria-label="Avatar ändern">
          <Avatar n={profile.avatar} size={96} className="ring-4 ring-brand-100" />
        </button>
        <div className="w-full flex-1">
          <h1 className="text-2xl font-black">{profile.username}</h1>
          <p className="text-sm font-bold text-muted">Dabei seit {new Date(profile.created_at).toLocaleDateString("de-DE", { month: "long", year: "numeric" })}</p>
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-sm font-extrabold">
              <span className="text-brand-600">Level {lvl.level}</span>
              <span className="text-muted">noch {lvl.toNext} XP</span>
            </div>
            <div className="h-4 overflow-hidden rounded-full bg-brand-50">
              <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${Math.max(4, lvl.progress * 100)}%` }} />
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-3 gap-3">
        {[
          ["⚡", profile.xp, "XP"],
          ["📄", stats.notes_count, "Zettel"],
          ["⭐", stats.rating_ratio ? Number(stats.rating_ratio).toFixed(1) : "–", "Ø Bewertung"],
        ].map(([e, v, l]) => (
          <div key={l} className="card p-4 text-center">
            <div className="text-2xl">{e}</div>
            <div className="text-xl font-black">{v}</div>
            <div className="text-xs font-bold text-muted">{l}</div>
          </div>
        ))}
      </section>

      <section className="card divide-y-2 divide-line">
        {profile.role === "admin" && (
          <Link href="/admin" className="flex items-center gap-3 px-5 py-4 font-extrabold">
            <Shield className="h-5 w-5 text-brand-500" /> Admin-Bereich
          </Link>
        )}
        <button onClick={() => window.dispatchEvent(new Event("show-onboarding"))} className="flex w-full items-center gap-3 px-5 py-4 font-extrabold">
          <PlayCircle className="h-5 w-5 text-brand-500" /> Einführung erneut ansehen
        </button>
        <Link href="/datenschutz" className="flex items-center gap-3 px-5 py-4 font-extrabold">
          <BookOpen className="h-5 w-5 text-brand-500" /> Datenschutz & Rechtliches
        </Link>
        <button
          onClick={async () => {
            await supabaseBrowser().auth.signOut();
            router.push("/");
            router.refresh();
          }}
          className="flex w-full items-center gap-3 px-5 py-4 font-extrabold text-red-500"
        >
          <LogOut className="h-5 w-5" /> Abmelden
        </button>
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-black">
          <Star className="h-5 w-5 fill-sun text-sun" /> Meine Zettel
        </h2>
        {notes.length ? (
          <NoteGrid notes={notes} />
        ) : (
          <Empty img="post-photo" title="Noch nichts geteilt" text="Dein erster Zettel bringt dir 50 XP.">
            <Link href="/hochladen" className="btn btn-primary">Zettel hochladen</Link>
          </Empty>
        )}
      </section>

      <Modal open={pick} onClose={() => setPick(false)} title="Avatar wählen">
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <button key={n} onClick={() => setAvatar(n)} className={clsx("grid place-items-center rounded-2xl border-2 p-2", profile.avatar === n ? "border-brand-500 bg-brand-50" : "border-line")}>
              <Avatar n={n} size={56} />
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
