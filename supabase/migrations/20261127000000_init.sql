-- Iron Crusader: tables behind the site's three forms.
--
-- Visitors are anonymous. They may only INSERT, only into the listed columns,
-- and can never read anything back. Organisers read and manage the rows in the
-- Supabase dashboard (Table editor), which bypasses row level security.

-- ---------------------------------------------------------------------------
-- Join requests and questions (the "Join" page)
-- ---------------------------------------------------------------------------
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null default 'join' check (kind in ('join', 'question')),
  name text not null check (char_length(name) between 1 and 80),
  contact text not null check (char_length(contact) between 2 and 120),
  interests text[] not null default '{}' check (cardinality(interests) <= 8),
  message text check (char_length(message) <= 2000),
  lang text check (lang in ('ru', 'ro', 'uk')),
  -- Organisers move a request along by hand: new -> invited / answered / declined.
  status text not null default 'new' check (status in ('new', 'invited', 'answered', 'declined')),
  note text
);

alter table public.requests enable row level security;

create policy "Visitors can submit a request"
  on public.requests for insert
  to anon, authenticated
  with check (status = 'new' and note is null);

revoke all on public.requests from anon, authenticated;
grant insert (kind, name, contact, interests, message, lang) on public.requests to anon, authenticated;

-- ---------------------------------------------------------------------------
-- E-mail subscribers for event announcements
-- ---------------------------------------------------------------------------
create table public.subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null check (char_length(email) between 5 and 160 and email like '%_@_%._%'),
  lang text check (lang in ('ru', 'ro', 'uk')),
  unsubscribed_at timestamptz
);

-- One row per address, whatever the letter case. A repeat sign-up returns 409,
-- which the site shows as success.
create unique index subscribers_email_key on public.subscribers (lower(email));

alter table public.subscribers enable row level security;

create policy "Visitors can subscribe"
  on public.subscribers for insert
  to anon, authenticated
  with check (unsubscribed_at is null);

revoke all on public.subscribers from anon, authenticated;
grant insert (email, lang) on public.subscribers to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Event sign-ups (event_slug matches the file name in src/content/events)
-- ---------------------------------------------------------------------------
create table public.event_signups (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_slug text not null check (event_slug ~ '^[a-z0-9][a-z0-9-]{0,80}$'),
  name text not null check (char_length(name) between 1 and 80),
  contact text not null check (char_length(contact) between 2 and 120),
  comment text check (char_length(comment) <= 300),
  lang text check (lang in ('ru', 'ro', 'uk')),
  confirmed boolean not null default false
);

-- The same contact cannot sign up for one event twice.
create unique index event_signups_once on public.event_signups (event_slug, lower(contact));

alter table public.event_signups enable row level security;

create policy "Visitors can sign up for an event"
  on public.event_signups for insert
  to anon, authenticated
  with check (confirmed = false);

revoke all on public.event_signups from anon, authenticated;
grant insert (event_slug, name, contact, comment, lang) on public.event_signups to anon, authenticated;

-- Public head-count per event, so pages can show "6 of 16 seats left" without
-- exposing who signed up. Seat limits live in the event files, so they are not
-- enforced here: organisers confirm each sign-up.
create function public.event_signup_counts()
returns table (event_slug text, signups bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select s.event_slug, count(*)
  from public.event_signups s
  group by s.event_slug
$$;

revoke all on function public.event_signup_counts() from public;
grant execute on function public.event_signup_counts() to anon, authenticated;
