"use client";
import { get, set, del, keys } from "idb-keyval";
import type { Note } from "./types";

export type Stroke = { tool: "pen" | "marker"; color: string; width: number; points: [number, number][] };
export type Annotations = Record<string, Stroke[]>; // Seitenindex → Striche

export type SavedNote = {
  note: Note & { content_md?: string | null };
  savedAt: string;
  updatedAt: string;
  sync: boolean;
  annotations: Annotations;
};

const k = (id: string) => `kollektiv:${id}`;

export async function getSaved(id: string) {
  return (await get<SavedNote>(k(id))) ?? null;
}

export async function listSaved(): Promise<SavedNote[]> {
  const all = (await keys()).filter((x) => String(x).startsWith("kollektiv:"));
  const items = await Promise.all(all.map((x) => get<SavedNote>(x)));
  return (items.filter(Boolean) as SavedNote[]).sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}

export async function putSaved(item: SavedNote) {
  await set(k(item.note.id), item);
  window.dispatchEvent(new Event("kollektiv-change"));
}

export async function removeSaved(id: string) {
  await del(k(id));
  window.dispatchEvent(new Event("kollektiv-change"));
}
