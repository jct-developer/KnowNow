import Link from "next/link";
import { Plus } from "lucide-react";
import { getSubjects, listNotes } from "@/lib/data";
import { PageHeader } from "@/components/AppShell";
import { Filters } from "@/components/Filters";
import { NoteGrid } from "@/components/NoteCard";
import { Empty } from "@/components/Empty";

export const metadata = { title: "Community" };

export default async function CommunityPage({ searchParams }: { searchParams: Promise<{ fach?: string; stufe?: string; sort?: string }> }) {
  const sp = await searchParams;
  const subjects = await getSubjects();
  const subject = subjects.find((s) => s.slug === sp.fach);
  const notes = await listNotes({ kind: "community", subject: subject?.id, grade: sp.stufe, sort: sp.sort === "top" ? "top" : "new" });

  return (
    <div>
      <PageHeader
        title="Community"
        subtitle="Lernzettel von Schülern für Schüler"
        action={
          <Link href="/hochladen" className="btn btn-primary btn-sm md:hidden" aria-label="Hochladen">
            <Plus className="h-5 w-5" strokeWidth={3} />
          </Link>
        }
      />
      <Filters subjects={subjects} />
      {notes.length ? (
        <NoteGrid notes={notes} />
      ) : (
        <Empty img="post-photo" title="Noch keine Zettel" text="Teile deinen ersten Lernzettel und sammle 50 XP.">
          <Link href="/hochladen" className="btn btn-primary">Zettel hochladen</Link>
        </Empty>
      )}
    </div>
  );
}
