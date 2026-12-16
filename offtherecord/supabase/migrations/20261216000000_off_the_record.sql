-- OFF THE RECORD: optional online layer. The game runs fully on the phone without any of this.
-- When a Supabase project is connected, these tables hold player accounts, server-checked runs, votes,
-- player-written scenarios with a review queue, reports, admin content overrides and anonymous analytics.
--
-- Security model:
--   * Row Level Security is on for every table. Players may read only their own private rows and public content.
--   * Every write that matters (runs, votes, submissions, reports, events, content) goes through the app's server
--     routes, which check input, replay the game to verify scores, rate-limit, and then write with the service
--     role. Browsers can't write any of these tables directly.
--   * Aggregates for the community screens come from security-definer functions that only the server can call.

-- ── Players ────────────────────────────────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text check (handle is null or char_length(handle) between 3 and 24),
  role text not null default 'player' check (role in ('player', 'moderator', 'admin')),
  suspended boolean not null default false,
  suspended_reason text,
  created_at timestamptz not null default now()
);
create unique index profiles_handle_unique on public.profiles (lower(handle)) where handle is not null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ── Content the admin can change without a code release ───────────────────────────────────────────

-- A scenario row either overrides a built-in (same id), hides it (status 'hidden'), or adds a new one
-- (admin-written or an approved player scenario). `data` must pass the game's validator; the server checks it.
create table public.scenarios (
  id text primary key check (id ~ '^[a-z0-9-]{3,64}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 400000),
  status text not null default 'draft' check (status in ('draft', 'published', 'hidden')),
  source text not null default 'admin' check (source in ('admin', 'player')),
  author uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.characters (
  id text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 20000),
  status text not null default 'published' check (status in ('draft', 'published')),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Admin override of the automatic Daily Crisis rotation.
create table public.daily_crises (
  day date primary key,
  scenario text not null check (char_length(scenario) between 3 and 64),
  character text check (character is null or char_length(character) between 2 and 40),
  headline text check (headline is null or char_length(headline) <= 120),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ── Play ───────────────────────────────────────────────────────────────────────────────────────────

create table public.runs (
  id uuid primary key,
  user_id uuid references auth.users (id) on delete cascade,
  anon text not null check (char_length(anon) between 8 and 64),
  scenario text not null,
  mode text not null check (mode in ('whatif', 'conspiracy', 'chaos')),
  character text,
  seed bigint not null default 0,
  picks jsonb,
  actions jsonb,
  accusation jsonb,
  ending text not null,
  tone text not null,
  splash text not null check (char_length(splash) <= 200),
  score int not null check (score between 0 and 100000),
  day date,
  tags text[] not null default '{}',
  predictions jsonb,
  created_at timestamptz not null default now()
);
create index runs_scenario on public.runs (scenario, created_at);
create index runs_day on public.runs (day) where day is not null;
create index runs_user on public.runs (user_id, created_at);
-- One Daily Crisis result per device and per account.
create unique index runs_daily_anon on public.runs (day, anon) where day is not null;
create unique index runs_daily_user on public.runs (day, user_id) where day is not null and user_id is not null;

create table public.votes (
  run_id uuid not null references public.runs (id) on delete cascade,
  voter text not null check (char_length(voter) between 8 and 64),
  verdict text not null check (verdict in ('genius', 'lucky', 'reckless', 'villain')),
  created_at timestamptz not null default now(),
  primary key (run_id, voter)
);

-- ── Player scenarios, reports and moderation ───────────────────────────────────────────────────────

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 80),
  draft jsonb not null check (pg_column_size(draft) < 60000),
  scenario jsonb not null check (pg_column_size(scenario) < 120000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'removed')),
  review_note text check (review_note is null or char_length(review_note) <= 500),
  reviewed_by uuid references auth.users (id) on delete set null,
  published_id text references public.scenarios (id) on delete set null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index submissions_status on public.submissions (status, created_at);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter text not null check (char_length(reporter) between 8 and 64),
  target_type text not null check (target_type in ('scenario', 'run', 'profile')),
  target_id text not null check (char_length(target_id) between 1 and 80),
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  handled_by uuid references auth.users (id) on delete set null,
  handled_at timestamptz
);
create unique index reports_once on public.reports (reporter, target_type, target_id);

-- Audit trail of everything a moderator or admin did.
create table public.moderation_actions (
  id bigint generated always as identity primary key,
  actor uuid references auth.users (id) on delete set null,
  action text not null check (char_length(action) between 2 and 40),
  target_type text not null,
  target_id text not null,
  note text check (note is null or char_length(note) <= 500),
  created_at timestamptz not null default now()
);

-- ── Analytics and rate limiting ────────────────────────────────────────────────────────────────────

create table public.events (
  id bigint generated always as identity primary key,
  name text not null check (name in ('visit', 'game_start', 'game_complete', 'replay', 'share', 'signup', 'daily_play', 'create_submit', 'vote', 'predict')),
  anon text not null check (char_length(anon) between 8 and 64),
  user_id uuid references auth.users (id) on delete set null,
  props jsonb not null default '{}'::jsonb check (jsonb_typeof(props) = 'object' and pg_column_size(props) < 1000),
  created_at timestamptz not null default now()
);
create index events_name_at on public.events (name, created_at);
create index events_anon_at on public.events (anon, created_at);

create table public.rate_hits (
  key text not null,
  bucket timestamptz not null,
  hits int not null default 0,
  primary key (key, bucket)
);

-- ── Row Level Security ─────────────────────────────────────────────────────────────────────────────

alter table public.profiles enable row level security;
alter table public.scenarios enable row level security;
alter table public.characters enable row level security;
alter table public.daily_crises enable row level security;
alter table public.runs enable row level security;
alter table public.votes enable row level security;
alter table public.submissions enable row level security;
alter table public.reports enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.events enable row level security;
alter table public.rate_hits enable row level security;

-- Players read their own profile (handle, role). Changes go through the server.
create policy "read own profile" on public.profiles for select to authenticated using (id = auth.uid());

-- Published content is public.
create policy "read published scenarios" on public.scenarios for select to anon, authenticated using (status = 'published');
create policy "read published characters" on public.characters for select to anon, authenticated using (status = 'published');
create policy "read daily crises" on public.daily_crises for select to anon, authenticated using (true);

-- Players read their own runs and submissions.
create policy "read own runs" on public.runs for select to authenticated using (user_id = auth.uid());
create policy "read own submissions" on public.submissions for select to authenticated using (author = auth.uid());

-- No policies on votes, reports, moderation_actions, events or rate_hits: the server only.
-- Belt and braces: browsers get no write privileges at all on any table.
revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;
revoke all on public.events, public.rate_hits, public.moderation_actions, public.reports, public.votes from anon, authenticated;

-- ── Server functions ───────────────────────────────────────────────────────────────────────────────

-- Fixed-window rate limit. Returns true when the call is allowed.
create or replace function public.rate_check(p_key text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  b timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n int;
begin
  insert into rate_hits (key, bucket, hits) values (p_key, b, 1)
  on conflict (key, bucket) do update set hits = rate_hits.hits + 1
  returning hits into n;
  if random() < 0.01 then delete from rate_hits where bucket < now() - interval '2 days'; end if;
  return n <= p_limit;
end;
$$;

-- Prediction points for one player: 10 for every Daily Crisis decision where they predicted what most players
-- picked. Only finished days count, so the majority can't move after scoring.
create or replace function public.prediction_points(p_user uuid, p_anon text)
returns int
language sql
stable
security definer
set search_path = public
as $$
  with mine as (
    select r.day, (p ->> 'round')::int as round, p ->> 'guess' as guess
    from runs r, jsonb_array_elements(coalesce(r.predictions, '[]'::jsonb)) p
    where r.day is not null and r.day < (now() at time zone 'utc')::date
      and ((p_user is not null and r.user_id = p_user) or r.anon = p_anon)
  ),
  picks as (
    select r.day, (o.ordinality - 1)::int as round, o.value ->> 'choice' as choice, count(*) as n
    from runs r, jsonb_array_elements(coalesce(r.picks, '[]'::jsonb)) with ordinality o
    where r.day in (select day from mine)
    group by 1, 2, 3
  ),
  majority as (
    select distinct on (day, round) day, round, choice from picks order by day, round, n desc, choice
  )
  select coalesce(count(*) * 10, 0)::int from mine m join majority j using (day, round) where m.guess = j.choice;
$$;

-- What the results screen shows: how many finished this scenario, the share with the same ending, verdicts.
create or replace function public.community_run(p_scenario text, p_run uuid, p_day date, p_voter text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with pool as (
    select ending from runs where scenario = p_scenario and (p_day is null or day = p_day)
  ), me as (select ending from runs where id = p_run)
  select jsonb_build_object(
    'total', (select count(*) from pool),
    'sameEnding', coalesce((select round(100.0 * count(*) filter (where ending = (select ending from me)) / nullif(count(*), 0)) from pool), 0),
    'verdicts', coalesce((select jsonb_object_agg(verdict, n) from (select verdict, count(*) n from votes where run_id = p_run group by verdict) v), '{}'::jsonb),
    'mine', (select verdict from votes where run_id = p_run and voter = p_voter)
  );
$$;

-- Today's board: player count, top ten (named players only), ending shares.
create or replace function public.daily_board(p_day date)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with d as (select * from runs where day = p_day)
  select jsonb_build_object(
    'players', (select count(*) from d),
    'top', coalesce((
      select jsonb_agg(jsonb_build_object('handle', coalesce(p.handle, 'Guest reporter'), 'score', d.score) order by d.score desc, d.created_at)
      from (select * from d order by score desc, created_at limit 10) d left join profiles p on p.id = d.user_id and not p.suspended
    ), '[]'::jsonb),
    'endings', coalesce((
      select jsonb_agg(jsonb_build_object('id', ending, 'title', splash, 'share', share) order by share desc)
      from (select ending, min(splash) splash, round(100.0 * count(*) / (select count(*) from d)) share from d group by ending) e
    ), '[]'::jsonb)
  );
$$;

-- The Community screen.
create or replace function public.rankings()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with week as (select * from runs where created_at > now() - interval '7 days')
  select jsonb_build_object(
    'week', coalesce((
      select jsonb_agg(jsonb_build_object('handle', p.handle, 'points', w.points) order by w.points desc)
      from (select user_id, sum(score) points from week where user_id is not null group by user_id order by 2 desc limit 10) w
      join profiles p on p.id = w.user_id and p.handle is not null and not p.suspended
    ), '[]'::jsonb),
    'predictors', coalesce((
      select jsonb_agg(x order by (x ->> 'points')::int desc) from (
        select jsonb_build_object('handle', p.handle, 'points', public.prediction_points(p.id, '')) x
        from profiles p where p.handle is not null and not p.suspended
          and exists (select 1 from runs r where r.user_id = p.id and r.predictions is not null)
        limit 200
      ) s where (x ->> 'points')::int > 0
    ), '[]'::jsonb),
    'popular', coalesce((
      select jsonb_agg(jsonb_build_object('scenario', scenario, 'plays', n) order by n desc)
      from (select scenario, count(*) n from week group by scenario order by 2 desc limit 8) s
    ), '[]'::jsonb),
    'verdicts', coalesce((
      select jsonb_agg(jsonb_build_object('scenario', r.scenario, 'splash', r.splash, 'verdict', v.verdict, 'votes', v.n) order by v.n desc)
      from (
        select distinct on (run_id) run_id, verdict, count(*) over (partition by run_id, verdict) n
        from votes where created_at > now() - interval '7 days' order by run_id, n desc
      ) v join runs r on r.id = v.run_id
      where v.n >= 2
      limit 10
    ), '[]'::jsonb),
    'community', coalesce((
      select jsonb_agg(jsonb_build_object('id', s.id, 'title', s.data ->> 'title', 'tagline', s.data ->> 'tagline', 'author', coalesce(p.handle, 'a player'), 'plays', (select count(*) from runs r where r.scenario = s.id)))
      from scenarios s left join profiles p on p.id = s.author
      where s.status = 'published' and s.source = 'player'
    ), '[]'::jsonb)
  );
$$;

-- Admin analytics: the player journey and day-1/7/30 return rates, from anonymous events.
create or replace function public.admin_analytics()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with firsts as (select anon, min(created_at)::date d0 from events group by anon),
  days as (select distinct anon, created_at::date d from events),
  ret as (
    select f.anon, f.d0,
      bool_or(d.d = f.d0 + 1) r1, bool_or(d.d = f.d0 + 7) r7, bool_or(d.d = f.d0 + 30) r30
    from firsts f join days d using (anon) group by f.anon, f.d0
  ),
  starts as (select anon, count(*) n from events where name = 'game_start' group by anon),
  completes as (select anon, count(*) n from events where name = 'game_complete' group by anon)
  select jsonb_build_object(
    'visitors', (select count(*) from firsts),
    'firstGameStarted', (select count(*) from starts),
    'firstGameCompleted', (select count(*) from completes),
    'secondGame', (select count(*) from completes where n >= 2),
    'daily', (select count(distinct anon) from events where name = 'daily_play'),
    'replays', (select count(*) from events where name = 'replay'),
    'shares', (select count(*) from events where name = 'share'),
    'signups', (select count(*) from events where name = 'signup'),
    'creations', (select count(*) from events where name = 'create_submit'),
    'd1', jsonb_build_object('cohort', (select count(*) from ret where d0 <= current_date - 1), 'returned', (select count(*) from ret where d0 <= current_date - 1 and r1)),
    'd7', jsonb_build_object('cohort', (select count(*) from ret where d0 <= current_date - 7), 'returned', (select count(*) from ret where d0 <= current_date - 7 and r7)),
    'd30', jsonb_build_object('cohort', (select count(*) from ret where d0 <= current_date - 30), 'returned', (select count(*) from ret where d0 <= current_date - 30 and r30)),
    'last7', coalesce((select jsonb_object_agg(name, n) from (select name, count(*) n from events where created_at > now() - interval '7 days' group by name) e), '{}'::jsonb),
    'runs', (select count(*) from runs),
    'players', (select count(*) from profiles)
  );
$$;

revoke execute on function public.rate_check(text, int, int), public.prediction_points(uuid, text), public.community_run(text, uuid, date, text),
  public.daily_board(date), public.rankings(), public.admin_analytics(), public.handle_new_user() from public, anon, authenticated;
grant execute on function public.rate_check(text, int, int), public.prediction_points(uuid, text), public.community_run(text, uuid, date, text),
  public.daily_board(date), public.rankings(), public.admin_analytics() to service_role;
