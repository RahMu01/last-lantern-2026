-- Last Lantern secret story — private Supabase schema (NO real data in repo).
-- Run this in a NEW, separate Supabase project (never the GreenDate one).
-- Then set in Vercel (server-side only, never in client code):
--   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
--   optional: SUPABASE_SECRET_BUCKET (default 'secret-memories')

create extension if not exists pgcrypto;

create table if not exists public.secret_friends (
  id uuid primary key default gen_random_uuid(),
  -- sha256 hex of the trimmed, lowercased secret nickname. The plain
  -- nickname itself is never stored anywhere.
  nickname_hash text not null unique,
  display_name text not null default '',
  letter_lines jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.secret_steps (
  id uuid primary key default gen_random_uuid(),
  friend_id uuid not null references public.secret_friends (id) on delete cascade,
  sort int not null default 0,
  month text not null default '',
  title text not null default '',
  body text not null default '',
  -- Path inside the private bucket, e.g. 'friend1/01-january.jpg'.
  -- Use unguessable folder names; strip EXIF/location before upload.
  storage_path text,
  media_type text not null default 'image' check (media_type in ('image', 'video')),
  created_at timestamptz not null default now()
);

create index if not exists secret_steps_friend_sort
  on public.secret_steps (friend_id, sort);

-- Lock both tables down: RLS on, no policies. Only the service role key
-- (used by api/secret.js on the server) can read them.
alter table public.secret_friends enable row level security;
alter table public.secret_steps enable row level security;

-- Private storage bucket for secret photos/videos (not public).
insert into storage.buckets (id, name, public)
values ('secret-memories', 'secret-memories', false)
on conflict (id) do update set public = false;

-- Adding a friend (run manually in the SQL editor, never commit real values):
--
-- insert into public.secret_friends (nickname_hash, display_name, letter_lines)
-- values (
--   encode(digest(lower(trim('THE-SECRET-NICKNAME')), 'sha256'), 'hex'),
--   'Friend Name',
--   '["Hey...", "First of all, I am sorry..."]'::jsonb
-- )
-- returning id;
--
-- insert into public.secret_steps (friend_id, sort, month, title, body, storage_path, media_type)
-- values ('<friend-id-from-above>', 1, 'January 2026', 'Where our year began',
--         'Story text...', 'friend1/01-january.jpg', 'image');

-- Per-step slow zoom + optional letter background photos (e.g. selfies
-- shown behind the final letter instead of the 3D character).
alter table public.secret_steps add column if not exists zoom_scale numeric;
alter table public.secret_steps add column if not exists zoom_origin text;
alter table public.secret_friends
  add column if not exists letter_bg_paths jsonb not null default '[]'::jsonb;

-- The serverless API reads with the service role; RLS has no policies, so
-- explicit grants are required or PostgREST returns errors.
grant usage on schema public to service_role;
grant select, insert, update, delete
  on public.secret_friends, public.secret_steps to service_role;
