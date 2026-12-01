import { supabaseServer, supabaseConfigured } from "./supabase/server";
import { NOTE_SELECT, type Note, type Subject, type Topic } from "./types";

export async function getSubjects(): Promise<Subject[]> {
  if (!supabaseConfigured) return [];
  const sb = await supabaseServer();
  const { data } = await sb.from("subjects").select("*").order("sort");
  return (data ?? []) as Subject[];
}

export async function getTopics(subjectId: number): Promise<Topic[]> {
  if (!supabaseConfigured) return [];
  const sb = await supabaseServer();
  const { data } = await sb.from("topics").select("id, subject_id, name, status").eq("subject_id", subjectId).eq("status", "approved").order("name");
  return (data ?? []) as Topic[];
}

export type NoteQuery = {
  kind?: "community" | "ai";
  subject?: number;
  topic?: string;
  grade?: string;
  q?: string;
  sort?: "top" | "new";
  limit?: number;
};

export async function listNotes(opts: NoteQuery = {}): Promise<Note[]> {
  if (!supabaseConfigured) return [];
  const sb = await supabaseServer();
  let query = sb.from("notes").select(NOTE_SELECT).eq("status", "published");
  if (opts.kind) query = query.eq("kind", opts.kind);
  if (opts.subject) query = query.eq("subject_id", opts.subject);
  if (opts.topic) query = query.eq("topic_id", opts.topic);
  if (opts.grade) query = query.eq("grade", opts.grade);
  if (opts.q) query = query.textSearch("search", opts.q, { type: "websearch", config: "german" });
  query =
    opts.sort === "top"
      ? query.order("rating_avg", { ascending: false }).order("rating_count", { ascending: false })
      : query.order("created_at", { ascending: false });
  const { data } = await query.limit(opts.limit ?? 60);
  return (data ?? []) as unknown as Note[];
}
