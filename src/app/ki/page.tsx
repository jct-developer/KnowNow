import { getSubjects, listNotes } from "@/lib/data";
import { PageHeader } from "@/components/AppShell";
import { Filters } from "@/components/Filters";
import { NoteGrid } from "@/components/NoteCard";
import { Empty } from "@/components/Empty";
import { AiQueue } from "@/components/AiQueue";

export const metadata = { title: "KI-Lernzettel" };

export default async function AiPage({ searchParams }: { searchParams: Promise<{ fach?: string; stufe?: string; sort?: string }> }) {
  const sp = await searchParams;
  const subjects = await getSubjects();
  const subject = subjects.find((s) => s.slug === sp.fach);
  const notes = await listNotes({ kind: "ai", subject: subject?.id, grade: sp.stufe, sort: sp.sort === "top" ? "top" : "new" });

  return (
    <div>
      <PageHeader title="KI-Lernzettel" subtitle="Kompakt, klar, auf deine Stufe zugeschnitten" />
      <AiQueue subjects={subjects} />
      <h2 className="mb-4 mt-10 text-xl font-black">Alle KI-Zettel</h2>
      <Filters subjects={subjects} />
      {notes.length ? <NoteGrid notes={notes} /> : <Empty img="kidaten" title="Noch keine KI-Zettel" text="Wünsch dir oben den ersten!" />}
    </div>
  );
}
