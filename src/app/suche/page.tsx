import { listNotes } from "@/lib/data";
import { SearchBar } from "@/components/SearchBar";
import { NoteGrid } from "@/components/NoteCard";
import { Empty } from "@/components/Empty";

export const metadata = { title: "Suche" };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const notes = q ? await listNotes({ q, sort: "top" }) : [];
  return (
    <div className="space-y-6">
      <SearchBar initial={q} />
      {q && <p className="font-bold text-muted">{notes.length} Ergebnisse für „{q}“</p>}
      {notes.length ? (
        <NoteGrid notes={notes} />
      ) : (
        q && <Empty img="lookingforanswers" title="Nichts gefunden" text="Probier ein anderes Wort oder wünsch dir einen Zettel von der KI." />
      )}
    </div>
  );
}
