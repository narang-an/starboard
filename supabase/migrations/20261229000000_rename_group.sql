-- Let a group's owner rename it. The length rule is the check on groups.name.
create function public.rename_group(p_group_id uuid, p_name text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.group_members
    where group_id = p_group_id and user_id = auth.uid() and role = 'owner'
  ) then
    raise exception 'Only the group owner can rename it';
  end if;
  update public.groups set name = trim(p_name) where id = p_group_id;
end;
$$;

revoke execute on function public.rename_group(uuid, text) from public, anon;
grant execute on function public.rename_group(uuid, text) to authenticated;
