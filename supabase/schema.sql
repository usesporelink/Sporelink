-- Sporelink network on usesporelink.com: the database.
-- Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- Running it again is safe: it only creates what is missing and resets the rules.
-- Owners who may moderate the network are added with owners.sql, after this file.
--
-- One table holds small JSON documents, addressed by path, the same shape the network uses
-- inside Claude:
--   creators/<user>              a creator's handle, bio, Grove and published agents (public)
--   runs/<user>                  the agents a person ran, one entry per agent per day (public)
--   groves/<user>                a Grove its founder started (public)
--   data/users/<user>/agents/<id> an agent saved to a person's account (only that person)
-- <user> is the Supabase user id of a wallet that signed in. People can read the public
-- documents without signing in, and can write only their own.

create table if not exists public.docs (
  path text primary key,
  col text generated always as (regexp_replace(path, '/[^/]+$', '')) stored,
  owner uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  constraint docs_path_ok check (length(path) <= 200 and path ~ '^[A-Za-z0-9_.-]+(/[A-Za-z0-9_.-]+)+$'),
  constraint docs_data_ok check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 65536)
);
comment on table public.docs is 'Sporelink network documents. See supabase/schema.sql in the Sporelink repository.';

create index if not exists docs_col_idx on public.docs (col);
create index if not exists docs_owner_idx on public.docs (owner);
-- one creator per handle, one Grove per name (case does not matter)
create unique index if not exists docs_handle_unique on public.docs (lower(data ->> 'handle'))
  where col = 'creators' and coalesce(data ->> 'handle', '') <> '';
create unique index if not exists docs_grove_unique on public.docs (lower(data ->> 'name'))
  where col = 'groves' and coalesce(data ->> 'name', '') <> '';

-- The paths a signed-in person may write: their own, and nothing else.
create or replace function public.sl_writable(p text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select auth.uid() is not null and (
    p in ('creators/' || auth.uid()::text, 'runs/' || auth.uid()::text, 'groves/' || auth.uid()::text)
    or p ~ ('^data/users/' || auth.uid()::text || '/agents/[A-Za-z0-9_-]{1,64}$')
  );
$$;

-- Stamps the owner and time, keeps the owner on changes, and caps saved agents at 100 a person.
create or replace function public.sl_docs_stamp()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then
    new.owner := auth.uid();
    if new.path like 'data/users/%' and (
      select count(*) from public.docs d
      where d.owner = new.owner and d.path like 'data/users/' || new.owner::text || '/agents/%'
    ) >= 100 then
      raise exception 'You can save up to 100 agents. Delete one first.' using errcode = 'P0001';
    end if;
  else
    new.owner := old.owner;
  end if;
  return new;
end;
$$;

drop trigger if exists docs_stamp on public.docs;
create trigger docs_stamp before insert or update on public.docs
  for each row execute function public.sl_docs_stamp();

-- Row level security: the rules every request is checked against.
alter table public.docs enable row level security;

drop policy if exists "Anyone reads the network; you read your own" on public.docs;
create policy "Anyone reads the network; you read your own" on public.docs
  for select to anon, authenticated
  using (col in ('creators', 'runs', 'groves') or owner = (select auth.uid()));

drop policy if exists "You add your own documents" on public.docs;
create policy "You add your own documents" on public.docs
  for insert to authenticated
  with check (owner = (select auth.uid()) and public.sl_writable(path));

drop policy if exists "You change your own documents" on public.docs;
create policy "You change your own documents" on public.docs
  for update to authenticated
  using (owner = (select auth.uid()))
  with check (owner = (select auth.uid()) and public.sl_writable(path));

drop policy if exists "You delete your own documents" on public.docs;
create policy "You delete your own documents" on public.docs
  for delete to authenticated
  using (owner = (select auth.uid()));

-- What the website's key may do at all (the rules above still apply to every row).
revoke all on public.docs from anon, authenticated;
grant select on public.docs to anon, authenticated;
grant insert (path, data), update (path, data), delete on public.docs to authenticated;
revoke all on function public.sl_writable(text) from public, anon;
grant execute on function public.sl_writable(text) to authenticated;

-- Live updates: the site listens for changes to this table.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'docs'
  ) then
    alter publication supabase_realtime add table public.docs;
  end if;
end;
$$;
