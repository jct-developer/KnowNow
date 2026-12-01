import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { clsx } from "clsx";
import type { Metadata } from "next";
import { supabaseServer, supabaseConfigured } from "@/lib/supabase/server";
import { NOTE_SELECT, type Note, type Rating } from "@/lib/types";
import { gradeLabel, isTopRated } from "@/lib/constants";
import { NotePages } from "@/components/NotePages";
import { NoteActions } from "@/components/NoteActions";
import { RatingSection } from "@/components/RatingSection";
import { Avatar } from "@/components/Avatar";
import { Stars } from "@/components/Stars";

async function load(id: string) {
  if (!supabaseConfigured || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const sb = await supabaseServer();
  const { data } = await sb.from("notes").select(`${NOTE_SELECT}, content_md`).eq("id", id).maybeSingle();
  return data as unknown as Note | null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const note = await load((await params).id);
  return { title: note?.title ?? "Lernzettel", description: note?.description ?? undefined };
}

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await load(id);
  if (!note) notFound();
  const sb = await supabaseServer();
  const { data: ratings } = await sb
    .from("ratings")
    .select("note_id, user_id, stars, comment, created_at, profiles(username, avatar)")
    .eq("note_id", id)
    .order("created_at", { ascending: false });

  const top = isTopRated(Number(note.rating_avg), note.rating_count);

  return (
    <article className="mx-auto max-w-3xl">
      <Link href={note.subjects ? `/fach/${note.subjects.slug}` : "/"} className="no-print mb-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-muted">
        <ArrowLeft className="h-4 w-4" strokeWidth={3} /> {note.subjects?.name ?? "Zurück"}
      </Link>

      <header className="mb-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="chip">
            {note.subjects?.emoji} {note.subjects?.name}
          </span>
          {note.topics && <span className="chip">{note.topics.name}</span>}
          <span className="chip">{gradeLabel(note.grade)}</span>
          {note.kind === "ai" && (
            <span className="chip border-brand-200 bg-brand-50 text-brand-600">
              <Sparkles className="h-3.5 w-3.5" /> KI
            </span>
          )}
          {top && <span className="chip border-sun bg-sun/20">⭐ Top bewertet</span>}
        </div>
        <h1 className="text-[28px] font-black leading-tight tracking-tight md:text-4xl">{note.title}</h1>
        {note.description && <p className="mt-2 font-semibold text-muted">{note.description}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm font-bold text-muted">
          {note.kind === "community" && note.profiles ? (
            <span className="inline-flex items-center gap-2">
              <Avatar n={note.profiles.avatar} size={28} /> {note.profiles.username}
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-500 text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              Know Now KI
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Stars value={Number(note.rating_avg)} size={15} /> {note.rating_count ? Number(note.rating_avg).toFixed(1) : "–"} ({note.rating_count})
          </span>
          <span>{new Date(note.created_at).toLocaleDateString("de-DE")}</span>
        </div>
      </header>

      <NoteActions note={note} />

      <div className={clsx("mt-5", top && "rounded-[1.4rem] p-1 ring-4 ring-sun/70")}>
        <NotePages note={note} />
      </div>

      <RatingSection noteId={note.id} authorId={note.author_id} initial={(ratings ?? []) as unknown as Rating[]} />
    </article>
  );
}
