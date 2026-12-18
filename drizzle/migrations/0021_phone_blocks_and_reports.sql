create table public.user_blocks (
  blocker_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint user_blocks_not_self check (blocker_id <> blocked_id)
);
create index user_blocks_blocked_id_idx on public.user_blocks (blocked_id);
alter table public.user_blocks enable row level security;
revoke all on public.user_blocks from anon, authenticated;
grant select, insert, delete on public.user_blocks to authenticated;
create policy "read own blocks" on public.user_blocks for select to authenticated using (blocker_id = (select auth.uid()));
create policy "add own blocks" on public.user_blocks for insert to authenticated with check (blocker_id = (select auth.uid()));
create policy "remove own blocks" on public.user_blocks for delete to authenticated using (blocker_id = (select auth.uid()));

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid(),
  kind text not null,
  target_user_id uuid,
  details text not null,
  created_at timestamptz not null default now(),
  constraint reports_kind_check check (kind in ('user', 'problem')),
  constraint reports_details_length check (char_length(details) between 1 and 1000),
  constraint reports_target_check check ((kind = 'user') = (target_user_id is not null))
);
create index reports_reporter_idx on public.reports (reporter_id, created_at desc);
alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;
grant select, insert on public.reports to authenticated;
create policy "file own report" on public.reports for insert to authenticated with check (reporter_id = (select auth.uid()));
create policy "read own or admin reports" on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin'::public.app_role)));

create function public.messages_reject_blocked() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (
    select 1 from public.user_blocks b
    where (b.blocker_id = new.recipient_id and b.blocked_id = new.sender_id)
       or (b.blocker_id = new.sender_id and b.blocked_id = new.recipient_id)
  ) then
    raise exception 'You can''t message this person' using errcode = '42501';
  end if;
  return new;
end $$;
revoke execute on function public.messages_reject_blocked() from public, anon, authenticated;
create trigger messages_reject_blocked before insert on public.messages
  for each row execute function public.messages_reject_blocked();