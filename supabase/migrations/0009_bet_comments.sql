-- Comments on bets: trash talk, receipts, "you'll regret this". Works on 1-on-1 bets and group bets.
-- Anyone in the crew can comment on any bet in that crew. The author or the crew admin can delete one.
-- Comments go when their bet is deleted.

create table public.bet_comments (
  id uuid primary key default gen_random_uuid(),
  crew_id uuid not null references public.crews (id) on delete cascade,
  bet_id uuid references public.bets (id) on delete cascade,
  group_bet_id uuid references public.group_bets (id) on delete cascade,
  author uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now(),
  constraint bet_comments_one_source check ((bet_id is null) <> (group_bet_id is null))
);
create index bet_comments_crew_idx on public.bet_comments (crew_id, created_at);
create index bet_comments_bet_idx on public.bet_comments (bet_id);
create index bet_comments_group_idx on public.bet_comments (group_bet_id);

alter table public.bet_comments enable row level security;
create policy "bet_comments: members read" on public.bet_comments
  for select to authenticated using (public.is_crew_member(crew_id));
grant select on public.bet_comments to authenticated;

-- Pass p_bet for a 1-on-1 bet or p_group for a group bet (exactly one).
create function public.add_bet_comment(p_bet uuid, p_group uuid, p_body text) returns uuid
language plpgsql security definer set search_path = public as $$
declare v_crew uuid; v_body text := trim(coalesce(p_body, '')); v_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if (p_bet is null) = (p_group is null) then raise exception 'Pick one bet to comment on'; end if;
  if v_body = '' then raise exception 'Write something first'; end if;
  if char_length(v_body) > 500 then raise exception 'Keep comments under 500 characters'; end if;

  if p_bet is not null then
    select crew_id into v_crew from public.bets where id = p_bet;
  else
    select crew_id into v_crew from public.group_bets where id = p_group;
  end if;
  if v_crew is null or not public.is_crew_member(v_crew) then raise exception 'Bet not found'; end if;

  -- Light spam brake: 20 comments a minute per person.
  if (select count(*) from public.bet_comments
       where author = auth.uid() and created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Easy there. Give it a minute.';
  end if;

  insert into public.bet_comments (crew_id, bet_id, group_bet_id, author, body)
  values (v_crew, p_bet, p_group, auth.uid(), v_body)
  returning id into v_id;
  return v_id;
end $$;

create function public.delete_bet_comment(p_comment uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c public.bet_comments;
begin
  select * into c from public.bet_comments where id = p_comment;
  if c.id is null or not public.is_crew_member(c.crew_id) then raise exception 'Comment not found'; end if;
  if c.author <> auth.uid() and not public.is_crew_admin(c.crew_id) then
    raise exception 'Only the person who wrote it (or the admin) can delete a comment';
  end if;
  delete from public.bet_comments where id = p_comment;
end $$;

revoke execute on function public.add_bet_comment(uuid, uuid, text), public.delete_bet_comment(uuid) from public, anon;
grant execute on function public.add_bet_comment(uuid, uuid, text), public.delete_bet_comment(uuid) to authenticated;

-- Deletes need the old row's crew_id for the realtime filter to match.
alter table public.bet_comments replica identity full;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.bet_comments;
  end if;
end $$;
