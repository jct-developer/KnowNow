import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { clsx } from "clsx";
import { getSubjects, getTopics, listNotes } from "@/lib/data";
import { Filters } from "@/components/Filters";
import { NoteGrid } from "@/components/NoteCard";
import { Empty } from "@/components/Empty";

type SP = { thema?: string; stufe?: string; sort?: string; art?: string };

export default async function SubjectPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<SP> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const subjects = await getSubjects();
  const subject = subjects.find((s) => s.slug === slug);
  if (!subject) notFound();

  const kind = sp.art === "ki" ? "ai" : sp.art === "community" ? "community" : undefined;
  const [topics, notes] = await Promise.all([
    getTopics(subject.id),
    listNotes({ subject: subject.id, topic: sp.thema, grade: sp.stufe, sort: sp.sort === "top" ? "top" : "new", kind }),
  ]);

  const link = (patch: Partial<SP>) => {
    const p = new URLSearchParams(Object.entries({ ...sp, ...patch }).filter(([, v]) => v) as [string, string][]);
    return `/fach/${slug}?${p.toString()}`;
  };

  return (
    <div>
      <Link href="/" className="mb-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-muted">
        <ArrowLeft className="h-4 w-4" strokeWidth={3} /> Fächer
      </Link>
      <header className="mb-6 flex items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-3xl text-4xl" style={{ background: `${subject.color}1a` }}>
          {subject.emoji}
        </span>
        <div>
          <h1 className="text-3xl font-black tracking-tight">{subject.name}</h1>
          <p className="font-semibold text-muted">{topics.length} Themen</p>
        </div>
      </header>

      <div className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0">
        <Link href={link({ thema: undefined })} className={clsx("chip", !sp.thema && "chip-active")}>
          Alle Themen
        </Link>
        {topics.map((t) => (
          <Link key={t.id} href={link({ thema: t.id })} className={clsx("chip", sp.thema === t.id && "chip-active")}>
            {t.name}
          </Link>
        ))}
      </div>

      <div className="mb-2 flex gap-2">
        {[
          [undefined, "Alle"],
          ["community", "Community"],
          ["ki", "KI"],
        ].map(([v, l]) => (
          <Link key={l} href={link({ art: v })} className={clsx("text-sm font-extrabold", sp.art === v ? "text-brand-600 underline underline-offset-4" : "text-muted")}>
            {l}
          </Link>
        ))}
      </div>
      <Filters subjects={subjects} showSubject={false} />

      {notes.length ? (
        <NoteGrid notes={notes} />
      ) : (
        <Empty img="bookworm" title="Hier ist noch nichts" text="Sei die erste Person, die hier einen Lernzettel teilt.">
          <Link href="/hochladen" className="btn btn-primary">Zettel hochladen</Link>
        </Empty>
      )}
    </div>
  );
}
