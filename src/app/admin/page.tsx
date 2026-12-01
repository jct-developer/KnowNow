"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, EyeOff, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";
import { PageHeader } from "@/components/AppShell";

type PendingTopic = { id: string; name: string; subjects: { name: string; emoji: string } | null };
type Report = { id: string; reason: string; created_at: string; note_id: string; notes: { title: string; status: string } | null };
type Job = { id: string; topic_name: string; status: string; error: string | null; created_at: string };

export default function AdminPage() {
  const { profile, loading } = useAuth();
  const [topics, setTopics] = useState<PendingTopic[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);

  const load = useCallback(async () => {
    const sb = supabaseBrowser();
    const [t, r, j] = await Promise.all([
      sb.from("topics").select("id, name, subjects(name, emoji)").eq("status", "pending").order("created_at"),
      sb.from("reports").select("id, reason, created_at, note_id, notes(title, status)").eq("resolved", false).order("created_at"),
      sb.from("ai_queue").select("id, topic_name, status, error, created_at").in("status", ["failed", "queued", "processing"]).order("created_at"),
    ]);
    setTopics((t.data ?? []) as unknown as PendingTopic[]);
    setReports((r.data ?? []) as unknown as Report[]);
    setJobs((j.data ?? []) as Job[]);
  }, []);

  useEffect(() => {
    if (profile?.role === "admin") load();
  }, [profile, load]);

  if (loading) return null;
  if (profile?.role !== "admin") return <p className="py-20 text-center font-bold text-muted">Kein Zugriff.</p>;

  const sb = supabaseBrowser();
  const act = async (p: PromiseLike<unknown>) => {
    await p;
    load();
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin"
        subtitle="Themen, Meldungen und KI-Schlange"
        action={
          <Link href="/hochladen" className="btn btn-primary btn-sm">
            <Plus className="h-4 w-4" /> KI-Zettel
          </Link>
        }
      />

      <Section title="Themen-Anfragen" count={topics.length}>
        {topics.map((t) => (
          <Row key={t.id} title={`${t.subjects?.emoji ?? ""} ${t.name}`} sub={t.subjects?.name}>
            <IconBtn label="Annehmen" onClick={() => act(sb.from("topics").update({ status: "approved" }).eq("id", t.id))}><Check className="h-4 w-4" /></IconBtn>
            <IconBtn label="Ablehnen" onClick={() => act(sb.from("topics").update({ status: "rejected" }).eq("id", t.id))}><X className="h-4 w-4" /></IconBtn>
          </Row>
        ))}
      </Section>

      <Section title="Meldungen" count={reports.length}>
        {reports.map((r) => (
          <Row key={r.id} title={r.notes?.title ?? "Gelöschter Zettel"} sub={r.reason} href={`/zettel/${r.note_id}`}>
            {r.notes?.status === "published" && (
              <IconBtn label="Verbergen" onClick={() => act(sb.rpc("admin_set_note_status", { p_note: r.note_id, p_status: "hidden" }))}><EyeOff className="h-4 w-4" /></IconBtn>
            )}
            <IconBtn label="Erledigt" onClick={() => act(sb.from("reports").update({ resolved: true }).eq("id", r.id))}><Check className="h-4 w-4" /></IconBtn>
          </Row>
        ))}
      </Section>

      <Section title="KI-Schlange" count={jobs.length}>
        {jobs.map((j) => (
          <Row key={j.id} title={j.topic_name} sub={j.status === "failed" ? `Fehler: ${j.error}` : j.status}>
            {j.status === "failed" && (
              <IconBtn label="Erneut" onClick={() => act(sb.from("ai_queue").update({ status: "queued", error: null }).eq("id", j.id))}><RotateCcw className="h-4 w-4" /></IconBtn>
            )}
            <IconBtn label="Löschen" onClick={() => act(sb.from("ai_queue").delete().eq("id", j.id))}><Trash2 className="h-4 w-4" /></IconBtn>
          </Row>
        ))}
      </Section>
    </div>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-black">
        {title} <span className="text-muted">({count})</span>
      </h2>
      <div className="card divide-y-2 divide-line">{count ? children : <p className="p-4 font-semibold text-muted">Alles erledigt.</p>}</div>
    </section>
  );
}

function Row({ title, sub, href, children }: { title: string; sub?: string; href?: string; children: React.ReactNode }) {
  const body = (
    <div className="min-w-0">
      <div className="truncate font-extrabold">{title}</div>
      {sub && <div className="truncate text-sm font-semibold text-muted">{sub}</div>}
    </div>
  );
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">{href ? <Link href={href}>{body}</Link> : body}</div>
      <div className="flex gap-1.5">{children}</div>
    </div>
  );
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} title={label} aria-label={label} className="rounded-xl border-2 border-line p-2 text-muted hover:border-brand-300 hover:text-brand-600">
      {children}
    </button>
  );
}
