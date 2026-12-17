-- The Good Vibe Choir app: database and storage setup.
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- It is safe to run more than once.

-- ---------------------------------------------------------------------------
-- Songs
-- ---------------------------------------------------------------------------
create table if not exists public.songs (
  id text primary key,                 -- short id, e.g. 'dancing-queen'
  title text not null,
  artist text,
  key text,                            -- e.g. 'G major'
  sheet_music_path text,               -- file path in the "music" bucket, e.g. 'dancing-queen/sheet.pdf'
  created_at timestamptz default now()
);

-- One row per practice track (full mix, high, middle, low...)
create table if not exists public.song_parts (
  id bigint generated always as identity primary key,
  song_id text not null references public.songs (id) on delete cascade,
  name text not null,                  -- e.g. 'Full mix', 'High (sopranos)'
  audio_path text not null,            -- file path in the "music" bucket, e.g. 'dancing-queen/high.mp3'
  sort_order int not null default 0
);

-- Which songs each location is learning. location_id is one of:
-- brighton, lewes, shoreham, worthing, littlehampton, bexhill
create table if not exists public.location_songs (
  location_id text not null,
  song_id text not null references public.songs (id) on delete cascade,
  primary key (location_id, song_id)
);

-- ---------------------------------------------------------------------------
-- Only signed-in members can read anything. Nobody can change data from the app.
-- (You edit songs in the Supabase dashboard, which bypasses these rules.)
-- ---------------------------------------------------------------------------
alter table public.songs enable row level security;
alter table public.song_parts enable row level security;
alter table public.location_songs enable row level security;

drop policy if exists "members can read songs" on public.songs;
create policy "members can read songs" on public.songs
  for select to authenticated using (true);

drop policy if exists "members can read song parts" on public.song_parts;
create policy "members can read song parts" on public.song_parts
  for select to authenticated using (true);

drop policy if exists "members can read location songs" on public.location_songs;
create policy "members can read location songs" on public.location_songs
  for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- Private file storage for sheet music and recordings
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('music', 'music', false)
on conflict (id) do update set public = false;

drop policy if exists "members can read music files" on storage.objects;
create policy "members can read music files" on storage.objects
  for select to authenticated using (bucket_id = 'music');
