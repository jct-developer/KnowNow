import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSubjects, listNotes } from "@/lib/data";
import { SearchBar } from "@/components/SearchBar";
import { NoteGrid } from "@/components/NoteCard";
import { Greeting } from "@/components/Greeting";
import { Empty } from "@/components/Empty";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [subjects, top, fresh] = await Promise.all([
    getSubjects(),
    listNotes({ sort: "top", limit: 6 }),
    listNotes({ sort: "new", limit: 6 }),
  ]);

  return (
    <div className="space-y-10">
      <section className="space-y-5">
        <Greeting />
        <SearchBar />
      </section>

      <section>
        <h2 className="mb-4 text-xl font-black">Fächer</h2>
        {subjects.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {subjects.map((s) => (
              <Link
                key={s.id}
                href={`/fach/${s.slug}`}
                className="card flex items-center gap-3 p-3.5 transition hover:-translate-y-0.5 hover:border-brand-200"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-2xl" style={{ background: `${s.color}1a` }}>
                  {s.emoji}
                </span>
                <span className="text-[15px] font-extrabold leading-tight">{s.name}</span>
              </Link>
            ))}
          </div>
        ) : (
          <Empty img="lookingforanswers" title="Noch keine Fächer" text="Sobald die Datenbank verbunden ist, erscheinen hier alle Fächer." />
        )}
      </section>

      {top.some((n) => n.rating_count > 0) && (
        <section>
          <SectionTitle title="Am besten bewertet" href="/community?sort=top" />
          <NoteGrid notes={top.filter((n) => n.rating_count > 0)} />
        </section>
      )}

      {fresh.length > 0 && (
        <section>
          <SectionTitle title="Neu im Kollektiv" href="/community" />
          <NoteGrid notes={fresh} />
        </section>
      )}
    </div>
  );
}

function SectionTitle({ title, href }: { title: string; href: string }) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-xl font-black">{title}</h2>
      <Link href={href} className="inline-flex items-center gap-1 text-sm font-extrabold text-brand-500">
        Alle <ArrowRight className="h-4 w-4" strokeWidth={3} />
      </Link>
    </div>
  );
}
