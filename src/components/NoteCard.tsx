import Link from "next/link";
import { clsx } from "clsx";
import { FileText, Image as ImageIcon, Sparkles, Star, Type } from "lucide-react";
import type { Note } from "@/lib/types";
import { gradeLabel, isTopRated } from "@/lib/constants";

const formatIcon = { pdf: FileText, image: ImageIcon, text: Type };

export function NoteCard({ note, href }: { note: Note; href?: string }) {
  const top = isTopRated(Number(note.rating_avg), note.rating_count);
  const Icon = formatIcon[note.format];
  const color = note.subjects?.color ?? "#2f7bf5";
  return (
    <Link
      href={href ?? `/zettel/${note.id}`}
      className={clsx(
        "card group relative flex flex-col gap-3 p-4 transition hover:-translate-y-0.5 hover:border-brand-200",
        top && "top-rated"
      )}
    >
      {top && (
        <span className="absolute -top-2.5 right-4 rounded-full bg-sun px-2.5 py-0.5 text-[11px] font-black text-ink">
          TOP
        </span>
      )}
      <div className="flex items-center gap-2">
        <span
          className="grid h-9 w-9 place-items-center rounded-xl text-lg"
          style={{ background: `${color}18` }}
        >
          {note.subjects?.emoji ?? "📄"}
        </span>
        <div className="min-w-0 text-xs font-bold text-muted">
          <div className="truncate">{note.subjects?.name}</div>
          <div className="truncate">{note.topics?.name ?? gradeLabel(note.grade)}</div>
        </div>
        {note.kind === "ai" && <Sparkles className="ml-auto h-4 w-4 text-brand-500" />}
      </div>
      <h3 className="line-clamp-2 font-extrabold leading-snug">{note.title}</h3>
      <div className="mt-auto flex items-center gap-3 text-xs font-bold text-muted">
        <span className="inline-flex items-center gap-1">
          <Star className="h-3.5 w-3.5 fill-sun text-sun" />
          {note.rating_count ? Number(note.rating_avg).toFixed(1) : "–"}
          <span className="font-semibold opacity-70">({note.rating_count})</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Icon className="h-3.5 w-3.5" />
          {gradeLabel(note.grade)}
        </span>
      </div>
    </Link>
  );
}

export function NoteGrid({ notes }: { notes: Note[] }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{notes.map((n) => <NoteCard key={n.id} note={n} />)}</div>;
}
