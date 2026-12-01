// Verarbeitet den ältesten Eintrag der KI-Warteschlange.
// Wird alle 10 Minuten per pg_cron aufgerufen (siehe supabase/cron.sql).
import { createClient } from "jsr:@supabase/supabase-js@2";

const GROQ_MODEL = Deno.env.get("GROQ_MODEL") ?? "llama-3.3-70b-versatile";

const SYSTEM_PROMPT = `Du bist ein erfahrener Lehrer an einer deutschen Schule und erstellst Lernzettel.
Regeln:
- Schreibe auf Deutsch (bei Fremdsprachen: Beispiele in der Zielsprache).
- Nur das Wichtigste, klar gegliedert, ohne Füllsätze. Passend zur angegebenen Klassenstufe.
- Format: Markdown. Beginne mit "# Titel". Nutze ## Abschnitte, Listen, **Fettungen** für Schlüsselbegriffe,
  Tabellen wo sinnvoll und LaTeX-Formeln mit $...$ oder $$...$$.
- Ende mit "## Merke" (3–5 Kernaussagen) und "## Typische Fehler".
- Erfinde keine Fakten. Maximal ca. 700 Wörter.`;

Deno.serve(async (req) => {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const db = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);

  // Nur der Cron-Job (Secret aus dem Vault) oder der Service-Key dürfen auslösen
  if (!token) return new Response("unauthorized", { status: 401 });
  if (token !== serviceKey) {
    const { data: ok } = await db.rpc("check_cron_secret", { p_secret: token });
    if (ok !== true) return new Response("unauthorized", { status: 401 });
  }

  // Hängengebliebene Einträge (> 15 Min. in Bearbeitung) zurücksetzen
  await db
    .from("ai_queue")
    .update({ status: "queued" })
    .eq("status", "processing")
    .lt("processed_at", new Date(Date.now() - 15 * 60_000).toISOString());

  const { data: job } = await db
    .from("ai_queue")
    .select("*, subjects(name)")
    .eq("status", "queued")
    .order("created_at")
    .limit(1)
    .maybeSingle();

  if (!job) return Response.json({ ok: true, processed: 0 });

  const { data: claimed } = await db
    .from("ai_queue")
    .update({ status: "processing", processed_at: new Date().toISOString() })
    .eq("id", job.id)
    .eq("status", "queued")
    .select()
    .maybeSingle();
  if (!claimed) return Response.json({ ok: true, processed: 0 });

  try {
    const subjectName = job.subjects?.name ?? "";
    const userPrompt = `Fach: ${subjectName}\nThema: ${job.topic_name}\nKlassenstufe: ${job.grade}` +
      (job.wishes ? `\nWünsche des Schülers: ${job.wishes}` : "");

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("GROQ_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        temperature: 0.4,
        max_tokens: 2500,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Groq ${res.status}: ${await res.text()}`);
    const out = await res.json();
    const md: string = out.choices?.[0]?.message?.content?.trim() ?? "";
    if (md.length < 100) throw new Error("Antwort zu kurz");

    const title = (md.match(/^#\s+(.+)$/m)?.[1] ?? job.topic_name).slice(0, 120);
    const body = md.replace(/^#\s+.+\n?/m, "").trim();

    const { data: topic } = await db.rpc("resolve_topic", {
      p_subject: job.subject_id,
      p_name: job.topic_name,
    }).maybeSingle();

    const { data: note, error } = await db
      .from("notes")
      .insert({
        kind: "ai",
        title,
        description: `KI-Lernzettel zu ${job.topic_name} (${job.grade})`,
        subject_id: job.subject_id,
        topic_id: (topic as { topic_id?: string } | null)?.topic_id ?? null,
        grade: job.grade,
        format: "text",
        content_md: body,
        author_id: null,
      })
      .select("id")
      .single();
    if (error) throw error;

    await db.from("ai_queue").update({ status: "done", note_id: note.id }).eq("id", job.id);
    return Response.json({ ok: true, processed: 1, note: note.id });
  } catch (e) {
    await db.from("ai_queue").update({ status: "failed", error: String(e).slice(0, 500) }).eq("id", job.id);
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
});
