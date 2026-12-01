"use client";
import { supabaseBrowser } from "./supabase/client";
import { getSaved, listSaved, putSaved, type SavedNote } from "./local";
import { NOTE_SELECT, type Note } from "./types";

export async function pushNote(item: SavedNote) {
  const sb = supabaseBrowser();
  const { data } = await sb.auth.getUser();
  if (!data.user) return false;
  const { error } = await sb.from("synced_notes").upsert({
    user_id: data.user.id,
    note_id: item.note.id,
    annotations: item.annotations,
    updated_at: item.updatedAt,
  });
  return !error;
}

export async function unsyncNote(noteId: string) {
  const sb = supabaseBrowser();
  const { data } = await sb.auth.getUser();
  if (!data.user) return;
  await sb.from("synced_notes").delete().eq("user_id", data.user.id).eq("note_id", noteId);
}

/** Holt synchronisierte Zettel aus der Cloud und führt sie mit den lokalen zusammen */
export async function pullAll() {
  const sb = supabaseBrowser();
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return;
  const { data } = await sb
    .from("synced_notes")
    .select(`annotations, updated_at, notes(${NOTE_SELECT}, content_md)`)
    .eq("user_id", u.user.id);
  const rows = (data ?? []) as unknown as { annotations: SavedNote["annotations"]; updated_at: string; notes: Note | null }[];
  for (const row of rows) {
    if (!row.notes) continue;
    const local = await getSaved(row.notes.id);
    if (local && local.updatedAt >= row.updated_at) {
      if (!local.sync) await putSaved({ ...local, sync: true });
      continue;
    }
    await putSaved({
      note: row.notes,
      savedAt: local?.savedAt ?? row.updated_at,
      updatedAt: row.updated_at,
      sync: true,
      annotations: row.annotations ?? {},
    });
  }
  // Lokal als synchron markierte Zettel, die in der Cloud fehlen, hochladen
  for (const item of await listSaved()) {
    if (item.sync && !rows.some((r) => r.notes?.id === item.note.id)) await pushNote(item);
  }
}
