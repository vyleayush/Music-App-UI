-- MusicStream Apple Liquid Glass Edition — Initial Schema & RLS

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Listener',
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.artists (
  id text primary key,
  name text not null,
  image_url text,
  genres text[] not null default '{}',
  origin text,
  bio text,
  created_at timestamptz not null default now()
);

create table if not exists public.albums (
  id text primary key,
  title text not null,
  artist_id text not null references public.artists(id) on delete cascade,
  cover_url text,
  release_year integer,
  genre text,
  created_at timestamptz not null default now()
);

create table if not exists public.tracks (
  id text primary key,
  title text not null,
  artist_id text references public.artists(id) on delete set null,
  album_id text references public.albums(id) on delete set null,
  owner_id uuid references auth.users(id) on delete cascade,
  audio_url text not null,
  cover_url text,
  duration_seconds integer not null default 0,
  genre text,
  explicit boolean not null default false,
  source_kind text not null check (source_kind in ('local-catalog', 'user-import', 'supabase-storage')),
  created_at timestamptz not null default now()
);

create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  cover_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.playlist_tracks (
  id uuid primary key default gen_random_uuid(),
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  track_id text not null,
  position integer not null default 0,
  added_at timestamptz not null default now()
);

create table if not exists public.liked_tracks (
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null,
  liked_at timestamptz not null default now(),
  primary key (user_id, track_id)
);

create table if not exists public.followed_artists (
  user_id uuid not null references auth.users(id) on delete cascade,
  artist_id text not null,
  followed_at timestamptz not null default now(),
  primary key (user_id, artist_id)
);

create table if not exists public.play_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  track_id text not null,
  played_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  theme text not null default 'dark' check (theme in ('dark', 'light', 'system')),
  audio_quality text not null default 'high',
  crossfade_seconds integer not null default 2,
  autoplay boolean not null default true,
  allow_explicit boolean not null default true,
  animation_intensity text not null default 'full',
  last_track_id text,
  last_position_seconds integer not null default 0,
  updated_at timestamptz not null default now()
);

create index if not exists idx_playlist_tracks_playlist_pos on public.playlist_tracks(playlist_id, position);
create index if not exists idx_play_history_user_time on public.play_history(user_id, played_at desc);

alter table public.profiles enable row level security;
alter table public.artists enable row level security;
alter table public.albums enable row level security;
alter table public.tracks enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_tracks enable row level security;
alter table public.liked_tracks enable row level security;
alter table public.followed_artists enable row level security;
alter table public.play_history enable row level security;
alter table public.user_preferences enable row level security;

-- Public catalog read policies
create policy "Artists readable by all" on public.artists for select using (true);
create policy "Albums readable by all" on public.albums for select using (true);
create policy "Catalog and own tracks readable" on public.tracks for select using (owner_id is null or auth.uid() = owner_id);
create policy "Own tracks writable" on public.tracks for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

-- User-owned tables
create policy "Users manage own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Users manage own playlists" on public.playlists for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
create policy "Users manage own playlist tracks" on public.playlist_tracks for all
  using (exists (select 1 from public.playlists p where p.id = playlist_id and p.owner_id = auth.uid()))
  with check (exists (select 1 from public.playlists p where p.id = playlist_id and p.owner_id = auth.uid()));
create policy "Users manage own likes" on public.liked_tracks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own follows" on public.followed_artists for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own play history" on public.play_history for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own preferences" on public.user_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Profile trigger on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1), 'Listener'))
  on conflict (id) do nothing;
  insert into public.user_preferences (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Private storage bucket for user audio uploads
insert into storage.buckets (id, name, public)
values ('user-audio', 'user-audio', false)
on conflict (id) do nothing;

create policy "Users access own uploaded audio" on storage.objects
  for all using (bucket_id = 'user-audio' and auth.uid()::text = (storage.foldername(name))[1])
  with check (bucket_id = 'user-audio' and auth.uid()::text = (storage.foldername(name))[1]);
