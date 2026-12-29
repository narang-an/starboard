-- Profiles and scores (Milestone 2).
-- Groups, and letting group members see each other's scores, come in Milestone 3.

-------------------------------------------------------------------------------
-- profiles: one row per auth user, created automatically on sign-up
-------------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  avatar_url   text,
  timezone     text not null default 'America/New_York',
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are readable by signed-in users"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Create profiles for anyone who signed up before this migration ran.
insert into public.profiles (id, display_name)
select
  id,
  coalesce(nullif(trim(raw_user_meta_data ->> 'display_name'), ''), split_part(email, '@', 1))
from auth.users
on conflict (id) do nothing;

-------------------------------------------------------------------------------
-- scores: one row per user, game and puzzle
-------------------------------------------------------------------------------
create table public.scores (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null default auth.uid() references public.profiles on delete cascade,
  game_id          text not null,
  puzzle_key       text not null,
  puzzle_date      date not null,
  raw_text         text not null check (char_length(raw_text) <= 2000),
  raw_score        numeric not null,
  normalized_score numeric not null check (normalized_score between 0 and 100),
  solved           boolean not null,
  details          jsonb not null default '{}'::jsonb,
  submitted_at     timestamptz not null default now(),
  unique (user_id, game_id, puzzle_key)
);

create index scores_user_date_idx on public.scores (user_id, puzzle_date desc);
create index scores_game_date_idx on public.scores (game_id, puzzle_date);

alter table public.scores enable row level security;

create policy "Users can read their own scores"
  on public.scores for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- For now the browser inserts parsed scores directly. A server-side function that
-- re-parses raw_text before inserting is planned as hardening (see PLAN.md).
create policy "Users can insert their own scores"
  on public.scores for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own scores"
  on public.scores for delete
  to authenticated
  using ((select auth.uid()) = user_id);
