-- NEXUS community: authenticated-only contributions, replies and private feedback.
create table if not exists public.nexus_community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  post_type text not null check (post_type in ('curiosity','research','question','reply','feedback')),
  parent_post_id uuid references public.nexus_community_posts(id) on delete cascade,
  title text,
  body text not null check (char_length(body) between 2 and 12000),
  source_url text,
  status text not null default 'published' check (status in ('published','hidden')),
  created_at timestamptz not null default now(),
  constraint nexus_community_source_https check (source_url is null or source_url ~* '^https://'),
  constraint nexus_community_title_valid check (
    (post_type in ('curiosity','research','question') and title is not null and char_length(trim(title)) between 3 and 140)
    or (post_type in ('feedback','reply') and title is null)
  ),
  constraint nexus_community_reply_parent check (
    (post_type = 'reply' and parent_post_id is not null and title is null)
    or (post_type <> 'reply' and parent_post_id is null)
  )
);


-- Validate reply targets without recursive RLS policy evaluation.
create or replace function nexus_private.validate_community_parent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.post_type = 'reply' then
    if not exists (
      select 1 from public.nexus_community_posts p
      where p.id = new.parent_post_id
        and p.status = 'published'
        and p.post_type in ('curiosity','research','question')
        and p.parent_post_id is null
    ) then
      raise exception 'Replies must target a published community post';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function nexus_private.validate_community_parent() from public, anon, authenticated;
drop trigger if exists nexus_validate_community_parent on public.nexus_community_posts;
create trigger nexus_validate_community_parent
before insert or update of post_type, parent_post_id on public.nexus_community_posts
for each row execute function nexus_private.validate_community_parent();

create index if not exists nexus_community_posts_feed_idx
  on public.nexus_community_posts (created_at desc)
  where status = 'published' and post_type <> 'feedback';
create index if not exists nexus_community_posts_parent_idx
  on public.nexus_community_posts (parent_post_id, created_at asc)
  where post_type = 'reply';

alter table public.nexus_community_posts enable row level security;
revoke all on public.nexus_community_posts from anon, public;
grant select, insert, update, delete on public.nexus_community_posts to authenticated;

drop policy if exists "NEXUS community read published or own feedback" on public.nexus_community_posts;
create policy "NEXUS community read published or own feedback"
on public.nexus_community_posts for select to authenticated
using (
  (post_type <> 'feedback' and status = 'published')
  or user_id = (select auth.uid())
  or (select nexus_private.is_admin())
);

drop policy if exists "NEXUS community authenticated contributions" on public.nexus_community_posts;
create policy "NEXUS community authenticated contributions"
on public.nexus_community_posts for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'published'
  and (
    (post_type in ('curiosity','research','question','feedback') and parent_post_id is null)
    or (post_type = 'reply' and parent_post_id is not null)
  )
);

drop policy if exists "NEXUS community delete own or admin" on public.nexus_community_posts;
create policy "NEXUS community delete own or admin"
on public.nexus_community_posts for delete to authenticated
using (user_id = (select auth.uid()) or (select nexus_private.is_admin()));

drop policy if exists "NEXUS community admin moderation" on public.nexus_community_posts;
create policy "NEXUS community admin moderation"
on public.nexus_community_posts for update to authenticated
using ((select nexus_private.is_admin()))
with check ((select nexus_private.is_admin()));
