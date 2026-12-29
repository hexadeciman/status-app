-- Keepalive table for the Supabase free-plan pausing workaround.
-- Run this once in the Supabase SQL editor (or via `supabase db push`).
--
-- The scheduled GitHub Actions workflow reads one row from this table through
-- the Data API every day. That is a real user query against Postgres, which is
-- what resets the 7-day inactivity timer for a Free plan project.

create table if not exists public.keepalive (
  id integer primary key,
  touched_at timestamptz not null default now()
);

insert into public.keepalive (id)
values (1)
on conflict (id) do nothing;

alter table public.keepalive enable row level security;

grant select on public.keepalive to anon, authenticated;

drop policy if exists "keepalive is readable" on public.keepalive;
create policy "keepalive is readable"
  on public.keepalive
  for select
  to anon, authenticated
  using (true);
