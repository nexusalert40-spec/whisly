alter table public.profiles add column web_public boolean not null default false;
grant update(web_public) on public.profiles to authenticated;
create index profiles_public_username_idx on public.profiles(username) where web_public;
create function public.web_profiles(_handle text default null, _after text default '', _limit int default 12) returns table(handle text, about text, portrait text, story_ids uuid[]) language sql stable security definer set search_path = public,pg_temp as $$
select p.username::text, case when p.show_bio then left(p.bio,300) end,
case when p.avatar_url ~ '^preset:a[1-8]$' or p.avatar_url ~ ('^'||p.id::text||'/avatar-[0-9]+\.[a-zA-Z0-9]+$') then p.avatar_url end,
case when _handle is not null then array(select s.id from public.stories s where s.user_id=p.id and s.is_public order by s.created_at desc limit 60) else '{}'::uuid[] end
from public.profiles p where p.web_public and p.username ~ '^[a-z0-9_.]{3,30}$' and p.username > _after and (_handle is null or p.username=_handle) and not exists(select 1 from public.member_bans b where b.user_id=p.id)
order by p.username limit least(greatest(_limit,1),500);
$$;
revoke execute on function public.web_profiles(text,text,int) from public;
grant execute on function public.web_profiles(text,text,int) to anon,authenticated,service_role;