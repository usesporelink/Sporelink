-- Sporelink owners on usesporelink.com: the wallets that may remove published agents, creator
-- profiles, Groves and run records that break the rules (from usesporelink.com/admin.html).
-- Run it in Supabase > SQL Editor > New query, after schema.sql. Running it again is safe.
--
-- Owners can only change or remove the public network (creators, runs, groves). Nobody, owners
-- included, can read another person's private agents through the site. Owners are added only
-- here, in the SQL editor: the website's key cannot add one.

create table if not exists public.sl_owners (
  uid uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
comment on table public.sl_owners is 'Accounts allowed to moderate the Sporelink network. Add rows only from the SQL editor.';
alter table public.sl_owners enable row level security;
revoke all on public.sl_owners from anon, authenticated;

-- Is the signed-in account an owner? (The admin page asks this; the rules below use it.)
create or replace function public.sl_is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (select 1 from public.sl_owners o where o.uid = auth.uid());
$$;
revoke all on function public.sl_is_owner() from public, anon;
grant execute on function public.sl_is_owner() to authenticated;

drop policy if exists "Owners remove network records" on public.docs;
create policy "Owners remove network records" on public.docs
  for delete to authenticated
  using (col in ('creators', 'runs', 'groves') and public.sl_is_owner());

drop policy if exists "Owners edit network records" on public.docs;
create policy "Owners edit network records" on public.docs
  for update to authenticated
  using (col in ('creators', 'runs', 'groves') and public.sl_is_owner())
  with check (col in ('creators', 'runs', 'groves') and public.sl_is_owner());

-- Add an owner: the account ID of a wallet that signed in on usesporelink.com.
-- usesporelink.com/admin.html shows this whole file with your own account ID filled in.
insert into public.sl_owners (uid) values ('ACCOUNT-ID') on conflict do nothing;
