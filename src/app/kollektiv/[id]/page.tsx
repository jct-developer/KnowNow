"use client";
import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Cloud, Eraser, Hand, Highlighter, Pen, Undo2 } from "lucide-react";
import { clsx } from "clsx";
import { getSaved, putSaved, type SavedNote, type Stroke } from "@/lib/local";
import { pushNote } from "@/lib/sync";
import { supabaseBrowser } from "@/lib/supabase/client";
import { NotePages, type DrawState, type Tool } from "@/components/NotePages";
import { Empty } from "@/components/Empty";

const PEN_COLORS = ["#16233d", "#2f7bf5", "#e5484d", "#22b07d"];
const MARKER_COLORS = ["#ffd400", "#7ee081", "#7cc4ff", "#ff9ecb"];

export default function AnnotatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [item, setItem] = useState<SavedNote | null | undefined>(undefined);
  const [draw, setDraw] = useState<DrawState>({ enabled: false, tool: "pen", color: PEN_COLORS[0] });
  const history = useRef<SavedNote["annotations"][]>([]);
  const syncTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    (async () => {
      const saved = await getSaved(id);
      setItem(saved);
      // Inhalt (Text) bei Bedarf nachladen
      if (saved && saved.note.format === "text" && !saved.note.content_md) {
        const { data } = await supabaseBrowser().from("notes").select("content_md").eq("id", id).maybeSingle();
        if (data) {
          const next = { ...saved, note: { ...saved.note, content_md: data.content_md } };
          setItem(next);
          putSaved(next);
        }
      }
    })();
  }, [id]);

  if (item === undefined) return null;
  if (item === null)
    return (
      <Empty img="lookingforanswers" title="Nicht in deinem Kollektiv" text="Speichere den Zettel zuerst, um darauf zu schreiben.">
        <Link href={`/zettel/${id}`} className="btn btn-primary">Zum Zettel</Link>
      </Empty>
    );

  const commit = (annotations: SavedNote["annotations"]) => {
    const next = { ...item, annotations, updatedAt: new Date().toISOString() };
    setItem(next);
    putSaved(next);
    if (next.sync) {
      clearTimeout(syncTimer.current);
      syncTimer.current = setTimeout(() => pushNote(next), 1500);
    }
  };

  const onChange = (page: string, strokes: Stroke[]) => {
    history.current.push(item.annotations);
    commit({ ...item.annotations, [page]: strokes });
  };

  const undo = () => {
    const prev = history.current.pop();
    if (prev) commit(prev);
  };

  const setTool = (tool: Tool) =>
    setDraw((d) => ({
      enabled: true,
      tool,
      color: tool === "marker" ? (MARKER_COLORS.includes(d.color) ? d.color : MARKER_COLORS[0]) : tool === "pen" ? (PEN_COLORS.includes(d.color) ? d.color : PEN_COLORS[0]) : d.color,
    }));

  const colors = draw.tool === "marker" ? MARKER_COLORS : PEN_COLORS;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/kollektiv" className="inline-flex items-center gap-1.5 text-sm font-extrabold text-muted">
          <ArrowLeft className="h-4 w-4" strokeWidth={3} /> Kollektiv
        </Link>
        {item.sync && (
          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-brand-600">
            <Cloud className="h-4 w-4" /> synchronisiert
          </span>
        )}
      </div>
      <h1 className="mb-4 text-2xl font-black leading-tight">{item.note.title}</h1>

      {/* Werkzeugleiste */}
      <div className="glass sticky top-[max(0.5rem,env(safe-area-inset-top))] z-30 mb-4 flex flex-wrap items-center gap-1.5 rounded-2xl border-2 border-line p-1.5">
        {(
          [
            ["hand", Hand, "Scrollen"],
            ["pen", Pen, "Stift"],
            ["marker", Highlighter, "Textmarker"],
            ["eraser", Eraser, "Radierer"],
          ] as const
        ).map(([t, I, l]) => {
          const active = t === "hand" ? !draw.enabled : draw.enabled && draw.tool === t;
          return (
            <button
              key={t}
              title={l}
              aria-label={l}
              onClick={() => (t === "hand" ? setDraw((d) => ({ ...d, enabled: false })) : setTool(t))}
              className={clsx("rounded-xl p-2.5 transition", active ? "bg-brand-500 text-white" : "text-muted hover:bg-white")}
            >
              <I className="h-5 w-5" />
            </button>
          );
        })}
        {draw.enabled && draw.tool !== "eraser" && (
          <div className="ml-1 flex items-center gap-1.5 border-l-2 border-line pl-2.5">
            {colors.map((c) => (
              <button
                key={c}
                aria-label={`Farbe ${c}`}
                onClick={() => setDraw((d) => ({ ...d, color: c }))}
                className={clsx("h-7 w-7 rounded-full border-2 transition", draw.color === c ? "scale-110 border-ink" : "border-white")}
                style={{ background: c }}
              />
            ))}
          </div>
        )}
        <button onClick={undo} className="ml-auto rounded-xl p-2.5 text-muted hover:bg-white" aria-label="Rückgängig" title="Rückgängig">
          <Undo2 className="h-5 w-5" />
        </button>
      </div>

      <NotePages note={item.note} annotations={item.annotations} onChange={onChange} draw={draw} />
    </div>
  );
}
