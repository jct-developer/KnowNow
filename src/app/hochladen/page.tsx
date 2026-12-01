"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clsx } from "clsx";
import { FileText, Image as ImageIcon, Loader2, Type, Upload, X } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { GRADES, MAX_FILE_MB, gradeLabel } from "@/lib/constants";
import type { Subject } from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { PageHeader } from "@/components/AppShell";
import { Empty } from "@/components/Empty";
import { Markdown } from "@/components/Markdown";

type Format = "text" | "pdf" | "image";

async function compressImage(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b ?? file), "image/jpeg", 0.85));
}

export default function UploadPage() {
  const { user, profile, loading, refresh } = useAuth();
  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [format, setFormat] = useState<Format>("pdf");
  const [kind, setKind] = useState<"community" | "ai">("community");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState<number | "">("");
  const [topic, setTopic] = useState("");
  const [topicHint, setTopicHint] = useState<string | null>(null);
  const [grade, setGrade] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState("");
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabaseBrowser().from("subjects").select("*").order("sort").then(({ data }: { data: Subject[] | null }) => setSubjects(data ?? []));
  }, []);

  const checkTopic = async () => {
    if (!subject || topic.trim().length < 2) return setTopicHint(null);
    const { data } = await supabaseBrowser().rpc("suggest_topic", { p_subject: subject, p_name: topic.trim() });
    const best = data?.[0] as { topic_name: string; sim: number } | undefined;
    if (best && best.sim >= 0.45 && best.topic_name.toLowerCase() !== topic.trim().toLowerCase()) {
      setTopic(best.topic_name);
      setTopicHint(`Wir haben dein Thema zu „${best.topic_name}“ zugeordnet.`);
    } else if (best && best.sim >= 0.45) setTopicHint(null);
    else setTopicHint("Neues Thema: wird als Vorschlag eingereicht. Dein Zettel ist trotzdem sofort online.");
  };

  if (loading) return null;
  if (!user)
    return (
      <Empty img="addimage" title="Teile dein Wissen" text="Melde dich an, um Lernzettel hochzuladen und XP zu sammeln.">
        <Link href="/login" className="btn btn-primary">Anmelden</Link>
      </Empty>
    );

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const ok = Array.from(list).filter((f) => {
      if (f.size > MAX_FILE_MB * 1024 * 1024 && format === "pdf") {
        setError(`„${f.name}“ ist größer als ${MAX_FILE_MB} MB.`);
        return false;
      }
      return format === "pdf" ? f.type === "application/pdf" : f.type.startsWith("image/");
    });
    setFiles((prev) => [...prev, ...ok].slice(0, 20));
  };

  const valid =
    title.trim().length >= 3 && subject && topic.trim().length >= 2 && grade && (format === "text" ? text.trim().length >= 50 : files.length > 0);

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const sb = supabaseBrowser();
      const id = crypto.randomUUID();
      const paths: string[] = [];
      for (const [i, f] of files.entries()) {
        const body = format === "image" ? await compressImage(f) : f;
        const ext = format === "image" ? "jpg" : "pdf";
        const path = `${user.id}/${id}/${i + 1}.${ext}`;
        const { error: upErr } = await sb.storage.from("notes").upload(path, body, { contentType: format === "image" ? "image/jpeg" : "application/pdf" });
        if (upErr) throw upErr;
        paths.push(path);
      }
      const { data: t, error: tErr } = await sb.rpc("resolve_topic", { p_subject: subject, p_name: topic.trim() }).single();
      if (tErr) throw tErr;
      const { error: nErr } = await sb.from("notes").insert({
        id,
        kind: profile?.role === "admin" ? kind : "community",
        title: title.trim(),
        description: description.trim() || null,
        subject_id: subject,
        topic_id: (t as { topic_id: string }).topic_id,
        grade,
        format,
        content_md: format === "text" ? text : null,
        files: paths,
        author_id: user.id,
      });
      if (nErr) throw nErr;
      await refresh();
      router.push(`/zettel/${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload fehlgeschlagen.");
      setBusy(false);
    }
  };

  const insert = (before: string, after = "") => setText((t) => `${t}${t && !t.endsWith("\n") ? "\n" : ""}${before}${after}`);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Zettel hochladen" subtitle="+50 XP für jeden geteilten Lernzettel" />

      <div className="space-y-5">
        {profile?.role === "admin" && (
          <div className="flex gap-2">
            {(["community", "ai"] as const).map((k) => (
              <button key={k} onClick={() => setKind(k)} className={clsx("chip", kind === k && "chip-active")}>
                {k === "ai" ? "✨ KI-Zettel (Admin)" : "Community"}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              ["pdf", "PDF", FileText],
              ["image", "Fotos", ImageIcon],
              ["text", "Text", Type],
            ] as const
          ).map(([f, l, I]) => (
            <button
              key={f}
              onClick={() => {
                setFormat(f);
                setFiles([]);
              }}
              className={clsx("card flex flex-col items-center gap-1.5 py-4 font-extrabold transition", format === f ? "border-brand-500 bg-brand-50 text-brand-600" : "text-muted")}
            >
              <I className="h-6 w-6" /> {l}
            </button>
          ))}
        </div>

        <div>
          <label className="label" htmlFor="title">Titel</label>
          <input id="title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="z. B. Ableitungsregeln kompakt" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="subject">Fach</label>
            <select id="subject" className="input" value={subject} onChange={(e) => { setSubject(Number(e.target.value) || ""); setTopicHint(null); }}>
              <option value="">Fach wählen</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="grade">Klassenstufe</label>
            <select id="grade" className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>
              <option value="">Stufe wählen</option>
              {GRADES.map((g) => (
                <option key={g} value={g}>{gradeLabel(g)}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="topic">Thema</label>
          <input id="topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)} onBlur={checkTopic} maxLength={80} placeholder="z. B. Ableitungen" disabled={!subject} />
          {topicHint && <p className="mt-1.5 text-sm font-bold text-brand-600">{topicHint}</p>}
        </div>

        <div>
          <label className="label" htmlFor="desc">Beschreibung <span className="font-semibold text-muted">(optional)</span></label>
          <textarea id="desc" className="input min-h-20" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} />
        </div>

        {format === "text" ? (
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="label mb-0">Inhalt</span>
              <button className="text-sm font-extrabold text-brand-600" onClick={() => setPreview(!preview)}>
                {preview ? "Bearbeiten" : "Vorschau"}
              </button>
            </div>
            {preview ? (
              <div className="card min-h-60 p-5"><Markdown>{text || "_Noch leer_"}</Markdown></div>
            ) : (
              <>
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {[
                    ["Überschrift", "## "],
                    ["Fett", "**", "**"],
                    ["Liste", "- "],
                    ["Formel", "$", "$"],
                    ["Merke", "> **Merke:** "],
                  ].map(([l, b, a]) => (
                    <button key={l} type="button" className="chip py-1 text-xs" onClick={() => insert(b, a)}>{l}</button>
                  ))}
                </div>
                <textarea className="input min-h-72 font-mono text-sm" value={text} onChange={(e) => setText(e.target.value)} placeholder={"## Überschrift\n- Stichpunkt\n**wichtig**\nFormel: $a^2 + b^2 = c^2$"} />
              </>
            )}
          </div>
        ) : (
          <div>
            <span className="label">{format === "pdf" ? "PDF-Dateien" : "Fotos (mehrere Seiten möglich)"}</span>
            <label className="card flex cursor-pointer flex-col items-center gap-2 border-dashed py-8 text-center font-bold text-muted hover:border-brand-300">
              <Upload className="h-7 w-7 text-brand-500" />
              Dateien auswählen
              <span className="text-xs font-semibold">max. {MAX_FILE_MB} MB pro PDF · Fotos werden automatisch verkleinert</span>
              <input type="file" className="hidden" multiple accept={format === "pdf" ? "application/pdf" : "image/*"} onChange={(e) => addFiles(e.target.files)} />
            </label>
            {files.length > 0 && (
              <ul className="mt-3 space-y-2">
                {files.map((f, i) => (
                  <li key={i} className="card flex items-center gap-3 px-3 py-2 text-sm font-bold">
                    <span className="text-muted">{i + 1}.</span>
                    <span className="min-w-0 flex-1 truncate">{f.name}</span>
                    <button onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label="Entfernen"><X className="h-4 w-4" /></button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-600">{error}</p>}

        <p className="text-xs font-semibold text-muted">
          Mit dem Hochladen bestätigst du, dass du die Rechte an den Inhalten hast (keine Scans aus Schulbüchern) und akzeptierst die{" "}
          <Link href="/nutzungsbedingungen" className="underline">Nutzungsbedingungen</Link>.
        </p>

        <button className="btn btn-primary w-full" disabled={!valid || busy} onClick={submit}>
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : "Veröffentlichen"}
        </button>
      </div>
    </div>
  );
}
