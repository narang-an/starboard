-- Groups (Milestone 3): friends join a group with an invite code and can see
-- each other's scores. All membership changes go through the functions below.

-------------------------------------------------------------------------------
-- Tables
-------------------------------------------------------------------------------
create table public.groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(trim(name)) between 1 and 50),
  invite_code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  created_by  uuid not null references public.profiles on delete cascade,
  created_at  timestamptz not null default now()
);

create table public.group_members (
  group_id  uuid not null references public.groups on delete cascade,
  user_id   uuid not null references public.profiles on delete cascade,
  role      text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

create index group_members_user_idx on public.group_members (user_id);

alter table public.groups enable row level security;
alter table public.group_members enable row level security;

-------------------------------------------------------------------------------
-- Membership helpers. SECURITY DEFINER so policies on group_members can use
-- them without recursing into group_members' own policies.
-------------------------------------------------------------------------------
create function public.is_group_member(p_group_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = auth.uid()
  );
$$;

create function public.shares_group_with(p_user_id uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.group_members mine
    join public.group_members theirs on theirs.group_id = mine.group_id
    where mine.user_id = auth.uid() and theirs.user_id = p_user_id
  );
$$;

-------------------------------------------------------------------------------
-- Policies (read-only; writes go through the functions below)
-------------------------------------------------------------------------------
create policy "Members can read their groups"
  on public.groups for select
  to authenticated
  using (public.is_group_member(id));

create policy "Members can read their groups' members"
  on public.group_members for select
  to authenticated
  using (public.is_group_member(group_id));

drop policy "Users can read their own scores" on public.scores;

create policy "Users can read their own and group members' scores"
  on public.scores for select
  to authenticated
  using ((select auth.uid()) = user_id or public.shares_group_with(user_id));

-------------------------------------------------------------------------------
-- Functions called from the app
-------------------------------------------------------------------------------

-- Create a group and make the caller its owner. Returns the new group's id.
create function public.create_group(p_name text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  insert into public.groups (name, created_by)
  values (trim(p_name), auth.uid())
  returning id into v_id;
  insert into public.group_members (group_id, user_id, role)
  values (v_id, auth.uid(), 'owner');
  return v_id;
end;
$$;

-- Look up a group by invite code so the join page can show its name first.
create function public.get_group_preview(p_code text)
returns table (id uuid, name text, member_count bigint)
language sql stable security definer set search_path = ''
as $$
  select g.id, g.name, (select count(*) from public.group_members m where m.group_id = g.id)
  from public.groups g
  where g.invite_code = p_code;
$$;

-- Join a group by invite code. Joining twice is a no-op. Returns the group's id.
create function public.join_group(p_code text)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  select id into v_id from public.groups where invite_code = p_code;
  if v_id is null then
    raise exception 'Invalid invite code';
  end if;
  insert into public.group_members (group_id, user_id)
  values (v_id, auth.uid())
  on conflict do nothing;
  return v_id;
end;
$$;

-- Leave a group. If the owner leaves, the longest-standing member becomes owner;
-- if nobody is left, the group is deleted.
create function public.leave_group(p_group_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_role text;
begin
  delete from public.group_members
  where group_id = p_group_id and user_id = auth.uid()
  returning role into v_role;

  if not exists (select 1 from public.group_members where group_id = p_group_id) then
    delete from public.groups where id = p_group_id;
  elsif v_role = 'owner' then
    update public.group_members set role = 'owner'
    where (group_id, user_id) = (
      select group_id, user_id from public.group_members
      where group_id = p_group_id
      order by joined_at
      limit 1
    );
  end if;
end;
$$;

-------------------------------------------------------------------------------
-- Only signed-in users may call these functions.
-------------------------------------------------------------------------------
revoke execute on function public.is_group_member(uuid) from public, anon;
revoke execute on function public.shares_group_with(uuid) from public, anon;
revoke execute on function public.create_group(text) from public, anon;
revoke execute on function public.get_group_preview(text) from public, anon;
revoke execute on function public.join_group(text) from public, anon;
revoke execute on function public.leave_group(uuid) from public, anon;

grant execute on function public.is_group_member(uuid) to authenticated;
grant execute on function public.shares_group_with(uuid) to authenticated;
grant execute on function public.create_group(text) to authenticated;
grant execute on function public.get_group_preview(text) to authenticated;
grant execute on function public.join_group(text) to authenticated;
grant execute on function public.leave_group(uuid) to authenticated;
