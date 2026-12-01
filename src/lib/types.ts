export type Subject = { id: number; slug: string; name: string; emoji: string; color: string; sort: number };
export type Topic = { id: string; subject_id: number; name: string; status: "approved" | "pending" | "rejected" };
export type Profile = { id: string; username: string; avatar: number; xp: number; role: "user" | "admin"; created_at: string };

export type Note = {
  id: string;
  kind: "community" | "ai";
  title: string;
  description: string | null;
  subject_id: number;
  topic_id: string | null;
  grade: string;
  format: "text" | "pdf" | "image";
  content_md: string | null;
  files: string[];
  author_id: string | null;
  status: "published" | "hidden";
  rating_avg: number;
  rating_count: number;
  downloads: number;
  created_at: string;
  subjects?: Pick<Subject, "name" | "slug" | "emoji" | "color"> | null;
  topics?: Pick<Topic, "name"> | null;
  profiles?: Pick<Profile, "username" | "avatar"> | null;
};

export type Rating = {
  note_id: string;
  user_id: string;
  stars: number;
  comment: string | null;
  created_at: string;
  profiles?: Pick<Profile, "username" | "avatar"> | null;
};

export type QueueEntry = {
  id: string;
  user_id: string | null;
  subject_id: number;
  topic_name: string;
  grade: string;
  status: "queued" | "processing" | "done" | "failed";
  note_id: string | null;
  created_at: string;
  subjects?: Pick<Subject, "name" | "emoji"> | null;
  profiles?: Pick<Profile, "username" | "avatar"> | null;
};

export const NOTE_SELECT =
  "id, kind, title, description, subject_id, topic_id, grade, format, files, author_id, status, rating_avg, rating_count, downloads, created_at, subjects(name, slug, emoji, color), topics(name), profiles(username, avatar)";
