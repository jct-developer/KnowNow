"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Cloud, CloudOff, Trash2 } from "lucide-react";
import { clsx } from "clsx";
import { listSaved, putSaved, removeSaved, type SavedNote } from "@/lib/local";
import { pullAll, pushNote, unsyncNote } from "@/lib/sync";
import { gradeLabel } from "@/lib/constants";
import { useAuth } from "@/components/AuthProvider";
import { PageHeader } from "@/components/AppShell";
import { Empty } from "@/components/Empty";

export default function KollektivPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<SavedNote[] | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    const load = () => listSaved().then(setItems);
    load();
    window.addEventListener("kollektiv-change", load);
    return () => window.removeEventListener("kollektiv-change", load);
  }, []);

  useEffect(() => {
    if (!user) return;
    setSyncing(true);
    pullAll().finally(() => setSyncing(false));
  }, [user]);

  const toggleSync = async (item: SavedNote) => {
    if (!user) return;
    const next = { ...item, sync: !item.sync };
    await putSaved(next);
    if (next.sync) await pushNote(next);
    else await unsyncNote(item.note.id);
  };

  const remove = async (item: SavedNote) => {
    if (!confirm(`„${item.note.title}“ aus deinem Kollektiv entfernen? Deine Markierungen gehen dabei verloren.`)) return;
    if (item.sync) await unsyncNote(item.note.id);
    await removeSaved(item.note.id);
  };

  if (!items) return null;

  return (
    <div>
      <PageHeader
        title="Mein Kollektiv"
        subtitle={user ? (syncing ? "Synchronisiere…" : "Tippe auf die Wolke, um einen Zettel auf allen Geräten zu haben.") : "Gespeichert auf diesem Gerät"}
      />
      {!user && items.length > 0 && (
        <div className="card mb-5 flex items-center justify-between gap-3 p-4 text-sm font-bold">
          <span className="text-muted">Melde dich an, um Zettel mit anderen Geräten zu synchronisieren.</span>
          <Link href="/login" className="btn btn-primary btn-sm shrink-0">Anmelden</Link>
        </div>
      )}
      {items.length === 0 ? (
        <Empty img="markkeypoints" title="Noch nichts gespeichert" text="Speichere Lernzettel, um sie hier wiederzufinden und darauf zu schreiben.">
          <Link href="/" className="btn btn-primary">Zettel entdecken</Link>
        </Empty>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((it) => {
            const marks = Object.values(it.annotations).reduce((a, s) => a + s.length, 0);
            return (
              <li key={it.note.id} className="card flex items-center gap-3 p-3.5">
                <Link href={`/kollektiv/${it.note.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl" style={{ background: `${it.note.subjects?.color ?? "#2f7bf5"}1a` }}>
                    {it.note.subjects?.emoji ?? "📄"}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-extrabold">{it.note.title}</div>
                    <div className="truncate text-xs font-bold text-muted">
                      {it.note.subjects?.name} · {gradeLabel(it.note.grade)}
                      {marks > 0 && ` · ${marks} Markierungen`}
                    </div>
                  </div>
                </Link>
                <button
                  onClick={() => toggleSync(it)}
                  disabled={!user}
                  title={it.sync ? "Wird synchronisiert" : "Nur auf diesem Gerät"}
                  className={clsx("rounded-xl p-2 transition", it.sync ? "bg-brand-500 text-white" : "bg-canvas text-muted", !user && "opacity-40")}
                  aria-label="Cloud-Sync umschalten"
                >
                  {it.sync ? <Cloud className="h-5 w-5" /> : <CloudOff className="h-5 w-5" />}
                </button>
                <button onClick={() => remove(it)} className="rounded-xl p-2 text-muted hover:bg-red-50 hover:text-red-500" aria-label="Entfernen">
                  <Trash2 className="h-5 w-5" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
