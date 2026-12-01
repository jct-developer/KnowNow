-- Know Now – Deutsches Lernkollektiv
-- Grundschema

create extension if not exists pg_trgm;
create extension if not exists unaccent;

-- ───────────────────────── Profile ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  username text unique not null check (char_length(username) between 3 and 24),
  avatar smallint not null default 1 check (avatar between 1 and 8),
  xp integer not null default 0,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  base text := coalesce(nullif(new.raw_user_meta_data->>'username', ''), split_part(new.email, '@', 1));
  candidate text := left(regexp_replace(base, '[^a-zA-Z0-9_.-]', '', 'g'), 20);
begin
  if char_length(candidate) < 3 then candidate := 'lerner'; end if;
  while exists (select 1 from profiles where username = candidate) loop
    candidate := left(candidate, 18) || floor(random() * 900 + 100)::text;
  end loop;
  insert into profiles (id, username, avatar)
  values (new.id, candidate, coalesce((new.raw_user_meta_data->>'avatar')::smallint, 1));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── Fächer & Themen ─────────────────────────
create table public.subjects (
  id smallserial primary key,
  slug text unique not null,
  name text not null,
  emoji text not null,
  color text not null,
  sort smallint not null default 0
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id smallint not null references subjects on delete cascade,
  name text not null,
  status text not null default 'approved' check (status in ('approved', 'pending', 'rejected')),
  created_by uuid references profiles on delete set null,
  created_at timestamptz not null default now(),
  unique (subject_id, name)
);
create index topics_name_trgm on public.topics using gin (lower(name) gin_trgm_ops);

-- Ordnet einen eingegebenen Themennamen einem bestehenden Thema zu
-- oder legt ein neues Thema als Anfrage (pending) an.
create or replace function public.resolve_topic(p_subject smallint, p_name text)
returns table (topic_id uuid, topic_name text, matched boolean, status text)
language plpgsql security definer set search_path = public as $$
declare
  clean text := btrim(regexp_replace(p_name, '\s+', ' ', 'g'));
  best record;
begin
  if char_length(clean) < 2 then raise exception 'Thema zu kurz'; end if;
  select t.id, t.name, t.status, similarity(lower(unaccent(t.name)), lower(unaccent(clean))) as sim
    into best
    from topics t
   where t.subject_id = p_subject and t.status <> 'rejected'
   order by sim desc
   limit 1;
  if best.id is not null and best.sim >= 0.45 then
    return query select best.id, best.name, true, best.status;
    return;
  end if;
  return query
    insert into topics (subject_id, name, status, created_by)
    values (p_subject, clean, case when is_admin() then 'approved' else 'pending' end, auth.uid())
    returning id, name, false, topics.status;
end $$;

-- Nur Vorschau, ohne anzulegen
create or replace function public.suggest_topic(p_subject smallint, p_name text)
returns table (topic_id uuid, topic_name text, sim real)
language sql stable security definer set search_path = public as $$
  select t.id, t.name, similarity(lower(unaccent(t.name)), lower(unaccent(p_name)))
    from topics t
   where t.subject_id = p_subject and t.status = 'approved'
   order by 3 desc
   limit 1;
$$;

-- ───────────────────────── Lernzettel ─────────────────────────
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('community', 'ai')),
  title text not null check (char_length(title) between 3 and 120),
  description text check (char_length(description) <= 500),
  subject_id smallint not null references subjects,
  topic_id uuid references topics on delete set null,
  grade text not null,
  format text not null check (format in ('text', 'pdf', 'image')),
  content_md text,
  files text[] not null default '{}',
  author_id uuid references profiles on delete set null,
  status text not null default 'published' check (status in ('published', 'hidden')),
  rating_avg numeric(3, 2) not null default 0,
  rating_count integer not null default 0,
  downloads integer not null default 0,
  search tsvector generated always as (
    to_tsvector('german', coalesce(title, '') || ' ' || coalesce(description, '') || ' ' || left(coalesce(content_md, ''), 4000))
  ) stored,
  created_at timestamptz not null default now()
);
create index notes_search_idx on public.notes using gin (search);
create index notes_subject_idx on public.notes (subject_id, kind, created_at desc);
create index notes_topic_idx on public.notes (topic_id);

create table public.ratings (
  note_id uuid not null references notes on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  stars smallint not null check (stars between 0 and 5),
  comment text check (char_length(comment) <= 1000),
  created_at timestamptz not null default now(),
  primary key (note_id, user_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references notes on delete cascade,
  user_id uuid references profiles on delete set null,
  reason text not null check (char_length(reason) between 3 and 500),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

-- ───────────────────────── KI-Warteschlange ─────────────────────────
create table public.ai_queue (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles on delete set null,
  subject_id smallint not null references subjects,
  topic_name text not null check (char_length(topic_name) between 2 and 80),
  grade text not null,
  wishes text check (char_length(wishes) <= 500),
  status text not null default 'queued' check (status in ('queued', 'processing', 'done', 'failed')),
  note_id uuid references notes on delete set null,
  error text,
  created_at timestamptz not null default now(),
  processed_at timestamptz
);
create index ai_queue_status_idx on public.ai_queue (status, created_at);

create or replace function public.ai_queue_cooldown() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() and exists (
    select 1 from ai_queue where user_id = new.user_id and created_at > now() - interval '1 hour'
  ) then
    raise exception 'COOLDOWN';
  end if;
  return new;
end $$;
create trigger ai_queue_cooldown before insert on public.ai_queue
  for each row execute function public.ai_queue_cooldown();

-- ───────────────────────── Cloud-Sync ─────────────────────────
create table public.synced_notes (
  user_id uuid not null references profiles on delete cascade,
  note_id uuid not null references notes on delete cascade,
  annotations jsonb not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, note_id)
);

create table public.user_settings (
  user_id uuid primary key references profiles on delete cascade,
  data jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

-- ───────────────────────── XP & Bewertungen ─────────────────────────
create or replace function public.add_xp(p_user uuid, p_amount int) returns void
language sql security definer set search_path = public as $$
  update profiles set xp = greatest(0, xp + p_amount) where id = p_user;
$$;
revoke execute on function public.add_xp(uuid, int) from public, anon, authenticated;

create or replace function public.on_note_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.kind = 'community' and new.author_id is not null then
    perform add_xp(new.author_id, 50);
  end if;
  return new;
end $$;
create trigger notes_xp after insert on public.notes
  for each row execute function public.on_note_insert();

create or replace function public.on_rating_change() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  nid uuid := coalesce(new.note_id, old.note_id);
  author uuid;
begin
  update notes n set
    rating_avg = coalesce((select avg(stars) from ratings where note_id = nid), 0),
    rating_count = (select count(*) from ratings where note_id = nid)
  where n.id = nid
  returning n.author_id into author;

  if tg_op = 'INSERT' then
    perform add_xp(new.user_id, 5);
    if new.stars >= 4 and author is not null and author <> new.user_id then
      perform add_xp(author, 10);
    end if;
  end if;
  return null;
end $$;
create trigger ratings_change after insert or update or delete on public.ratings
  for each row execute function public.on_rating_change();

create or replace function public.count_download(p_note uuid) returns void
language sql security definer set search_path = public as $$
  update notes set downloads = downloads + 1 where id = p_note;
$$;

-- Bewertungsschnitt der Zettel eines Nutzers
create or replace view public.profile_stats with (security_invoker = true) as
  select p.id,
         count(n.id) filter (where n.status = 'published') as notes_count,
         coalesce(round(avg(n.rating_avg) filter (where n.rating_count > 0), 2), 0) as rating_ratio
    from profiles p
    left join notes n on n.author_id = p.id and n.kind = 'community'
   group by p.id;

-- ───────────────────────── RLS ─────────────────────────
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.notes enable row level security;
alter table public.ratings enable row level security;
alter table public.reports enable row level security;
alter table public.ai_queue enable row level security;
alter table public.synced_notes enable row level security;
alter table public.user_settings enable row level security;

create policy "profiles lesen" on public.profiles for select using (true);
create policy "eigenes profil" on public.profiles for update using (auth.uid() = id)
  with check (auth.uid() = id);
-- Rolle und XP dürfen Nutzer nicht selbst ändern
revoke update on public.profiles from authenticated;
grant update (username, avatar) on public.profiles to authenticated;

create policy "fächer lesen" on public.subjects for select using (true);
create policy "fächer admin" on public.subjects for all using (is_admin()) with check (is_admin());

create policy "themen lesen" on public.topics for select using (status = 'approved' or created_by = auth.uid() or is_admin());
create policy "themen admin" on public.topics for update using (is_admin());
create policy "themen admin löschen" on public.topics for delete using (is_admin());

create policy "zettel lesen" on public.notes for select using (status = 'published' or author_id = auth.uid() or is_admin());
create policy "zettel hochladen" on public.notes for insert to authenticated
  with check (author_id = auth.uid() and (kind = 'community' or is_admin()) and status = 'published'
              and rating_avg = 0 and rating_count = 0 and downloads = 0);
create policy "zettel bearbeiten" on public.notes for update using (author_id = auth.uid() or is_admin());
create policy "zettel löschen" on public.notes for delete using (author_id = auth.uid() or is_admin());
revoke update on public.notes from authenticated;
grant update (title, description, topic_id, grade, content_md) on public.notes to authenticated;

create or replace function public.admin_set_note_status(p_note uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'not allowed'; end if;
  update notes set status = p_status where id = p_note;
end $$;

create policy "bewertungen lesen" on public.ratings for select using (true);
create policy "bewerten" on public.ratings for insert to authenticated with check (user_id = auth.uid());
create policy "bewertung ändern" on public.ratings for update using (user_id = auth.uid());
create policy "bewertung löschen" on public.ratings for delete using (user_id = auth.uid() or is_admin());

create policy "melden" on public.reports for insert to authenticated with check (user_id = auth.uid());
create policy "meldungen admin" on public.reports for select using (is_admin());
create policy "meldungen erledigen" on public.reports for update using (is_admin());

create policy "schlange lesen" on public.ai_queue for select using (true);
create policy "in schlange" on public.ai_queue for insert to authenticated
  with check (user_id = auth.uid() and status = 'queued' and note_id is null and processed_at is null);
create policy "schlange admin" on public.ai_queue for update using (is_admin());
create policy "schlange admin löschen" on public.ai_queue for delete using (is_admin() or (user_id = auth.uid() and status = 'queued'));

create policy "sync eigen" on public.synced_notes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "settings eigen" on public.user_settings for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────────────────────── Storage ─────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('notes', 'notes', true, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "zettel dateien lesen" on storage.objects for select using (bucket_id = 'notes');
create policy "zettel dateien hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'notes' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "zettel dateien löschen" on storage.objects for delete
  using (bucket_id = 'notes' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
