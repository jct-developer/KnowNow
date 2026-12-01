"use client";
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { fileUrl } from "@/lib/supabase/client";
import type { Annotations, Stroke } from "@/lib/local";
import type { Note } from "@/lib/types";
import { Markdown } from "./Markdown";

export type Tool = "pen" | "marker" | "eraser";
export type DrawState = { enabled: boolean; tool: Tool; color: string };

type Props = {
  note: Pick<Note, "format" | "files" | "content_md">;
  annotations?: Annotations;
  onChange?: (page: string, strokes: Stroke[]) => void;
  draw?: DrawState;
};

export function NotePages({ note, annotations = {}, onChange, draw }: Props) {
  const layer = (key: string) =>
    draw ? <DrawLayer strokes={annotations[key] ?? []} onChange={(s) => onChange?.(key, s)} draw={draw} /> : null;

  if (note.format === "text") {
    return (
      <div className="print-area card relative overflow-hidden px-5 py-6 md:px-10 md:py-8">
        <Markdown>{note.content_md ?? ""}</Markdown>
        {layer("text")}
      </div>
    );
  }

  if (note.format === "image") {
    return (
      <div className="space-y-4">
        {note.files.map((f, i) => (
          <div key={f} className="print-area card relative overflow-hidden">
            <img src={fileUrl(f)} alt={`Seite ${i + 1}`} className="block w-full select-none" draggable={false} />
            {layer(`${i}-0`)}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {note.files.map((f, i) => (
        <PdfFile key={f} url={fileUrl(f)} fileIndex={i} layer={layer} />
      ))}
    </div>
  );
}

function PdfFile({ url, fileIndex, layer }: { url: string; fileIndex: number; layer: (k: string) => React.ReactNode }) {
  const [pages, setPages] = useState<number>(0);
  const [doc, setDoc] = useState<import("pdfjs-dist").PDFDocumentProxy | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const d = await pdfjs.getDocument(url).promise;
        if (!cancelled) {
          setDoc(d);
          setPages(d.numPages);
        }
      } catch {
        if (!cancelled) setError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (error) return <div className="card p-6 text-center font-bold text-muted">PDF konnte nicht geladen werden.</div>;
  if (!doc)
    return (
      <div className="card grid h-64 place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-brand-500" />
      </div>
    );
  return (
    <>
      {Array.from({ length: pages }, (_, p) => (
        <div key={p} className="print-area card relative overflow-hidden">
          <PdfPage doc={doc} pageNumber={p + 1} />
          {layer(`${fileIndex}-${p}`)}
        </div>
      ))}
    </>
  );
}

function PdfPage({ doc, pageNumber }: { doc: import("pdfjs-dist").PDFDocumentProxy; pageNumber: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ratio, setRatio] = useState(1.414);
  useEffect(() => {
    let task: { cancel: () => void } | null = null;
    (async () => {
      const page = await doc.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      setRatio(base.height / base.width);
      const canvas = ref.current;
      if (!canvas) return;
      const width = Math.min(canvas.parentElement?.clientWidth ?? 800, 1100);
      const scale = (width / base.width) * Math.min(window.devicePixelRatio || 1, 2);
      const vp = page.getViewport({ scale });
      canvas.width = vp.width;
      canvas.height = vp.height;
      const r = page.render({ canvasContext: canvas.getContext("2d")!, viewport: vp });
      task = r;
      await r.promise.catch(() => {});
    })();
    return () => task?.cancel();
  }, [doc, pageNumber]);
  return <canvas ref={ref} className="block w-full" style={{ aspectRatio: `1 / ${ratio}` }} />;
}

/* ───────────── Zeichenebene ───────────── */

function DrawLayer({ strokes, onChange, draw }: { strokes: Stroke[]; onChange: (s: Stroke[]) => void; draw: DrawState }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef<Stroke | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = canvas.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const paint = useCallback(() => {
    const c = canvas.current;
    if (!c || !size.w) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = size.w * dpr;
    c.height = size.h * dpr;
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr);
    const all = current.current ? [...strokes, current.current] : strokes;
    for (const s of all) {
      if (s.points.length < 1) continue;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = s.color;
      ctx.lineWidth = (s.width * size.w) / 1000;
      if (s.tool === "marker") {
        ctx.globalAlpha = 0.35;
        ctx.globalCompositeOperation = "multiply";
        ctx.lineCap = "square";
      }
      ctx.beginPath();
      s.points.forEach(([x, y], i) => (i ? ctx.lineTo(x * size.w, y * size.h) : ctx.moveTo(x * size.w, y * size.h)));
      if (s.points.length === 1) ctx.lineTo(s.points[0][0] * size.w + 0.1, s.points[0][1] * size.h);
      ctx.stroke();
      ctx.restore();
    }
  }, [strokes, size]);

  useEffect(paint, [paint]);

  const pos = (e: React.PointerEvent): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return [+((e.clientX - r.left) / r.width).toFixed(4), +((e.clientY - r.top) / r.height).toFixed(4)];
  };

  const erase = (p: [number, number]) => {
    const tol = 0.015;
    const next = strokes.filter((s) => !s.points.some(([x, y]) => Math.abs(x - p[0]) < tol && Math.abs((y - p[1]) * (size.h / size.w)) < tol));
    if (next.length !== strokes.length) onChange(next);
  };

  return (
    <canvas
      ref={canvas}
      className="absolute inset-0 h-full w-full"
      style={{ pointerEvents: draw.enabled ? "auto" : "none", touchAction: draw.enabled ? "none" : "auto", cursor: draw.enabled ? "crosshair" : "default" }}
      onPointerDown={(e) => {
        if (!draw.enabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        if (draw.tool === "eraser") return erase(pos(e));
        current.current = {
          tool: draw.tool,
          color: draw.color,
          width: draw.tool === "marker" ? 22 : 3.5,
          points: [pos(e)],
        };
        paint();
      }}
      onPointerMove={(e) => {
        if (!draw.enabled || e.buttons === 0) return;
        if (draw.tool === "eraser") return erase(pos(e));
        if (!current.current) return;
        current.current.points.push(pos(e));
        paint();
      }}
      onPointerUp={() => {
        if (current.current) {
          const s = current.current;
          current.current = null;
          onChange([...strokes, s]);
        }
      }}
      onPointerCancel={() => {
        current.current = null;
        paint();
      }}
    />
  );
}
