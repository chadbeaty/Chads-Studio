-- Thrive: optional family accounts so two parents can share one plan.
-- The app works fully without this (everything lives on the phone). When a family signs in, these tables hold a
-- copy of their children, activity history and settings. Data minimisation: first name or nickname, birthday,
-- interests, activity ids and dates. No photos, no location, no free text about the child.
-- Every table is walled off per family by Row Level Security; invites store only a hash of their token.

-- ── Tables ─────────────────────────────────────────────────────────────────────────────────────────

create table public.families (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Our family' check (char_length(name) between 1 and 60),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.family_members (
  family_id uuid not null references public.families (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'parent' check (role in ('owner', 'parent')),
  -- The parent confirmed they are the child's parent or legal guardian (recorded on joining).
  guardian_confirmed_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  primary key (family_id, user_id),
  unique (user_id) -- one family per parent account
);

create table public.children (
  id text primary key check (char_length(id) between 8 and 64),
  family_id uuid not null references public.families (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  dob date not null check (dob >= date '2000-01-01'),
  pencil text not null check (pencil in ('tomato', 'ochre', 'teal', 'berry', 'cobalt', 'moss')),
  interests text[] not null default '{}' check (cardinality(interests) <= 12),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted boolean not null default false,
  unique (id, family_id)
);

create table public.activity_events (
  id text primary key check (char_length(id) between 8 and 64),
  family_id uuid not null references public.families (id) on delete cascade,
  child_id text not null,
  activity_id text not null check (char_length(activity_id) between 1 and 64),
  type text not null check (type in ('done', 'skipped', 'unavailable', 'swapped', 'hidden')),
  date date not null,
  at timestamptz not null,
  feedback jsonb check (feedback is null or (jsonb_typeof(feedback) = 'object' and pg_column_size(feedback) < 200)),
  deleted boolean not null default false,
  -- An event's child must belong to the same family.
  foreign key (child_id, family_id) references public.children (id, family_id) on delete cascade
);
create index activity_events_family_at on public.activity_events (family_id, at);

create table public.family_prefs (
  family_id uuid primary key references public.families (id) on delete cascade,
  minutes int not null default 15 check (minutes in (10, 15, 20, 30)),
  missing text[] not null default '{}' check (cardinality(missing) <= 20),
  updated_at timestamptz not null default now()
);

create table public.family_invites (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  token_hash bytea not null unique,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz,
  used_by uuid references auth.users (id) on delete set null
);

-- ── Helpers ────────────────────────────────────────────────────────────────────────────────────────

create or replace function public.is_family_member(fid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.family_members m where m.family_id = fid and m.user_id = auth.uid());
$$;

-- ── Row Level Security ─────────────────────────────────────────────────────────────────────────────

alter table public.families enable row level security;
alter table public.family_members enable row level security;
alter table public.children enable row level security;
alter table public.activity_events enable row level security;
alter table public.family_prefs enable row level security;
alter table public.family_invites enable row level security;

-- Families and memberships: readable by the family's own parents; changed only through the functions below.
create policy families_read on public.families for select to authenticated using (public.is_family_member(id));
create policy members_read on public.family_members for select to authenticated using (public.is_family_member(family_id));

-- Children, events, settings: the family's parents can read, add and update. No hard deletes from the app
-- (it uses soft deletes so both phones learn about them); account deletion removes rows via cascade.
create policy children_read on public.children for select to authenticated using (public.is_family_member(family_id));
create policy children_add on public.children for insert to authenticated with check (public.is_family_member(family_id));
create policy children_change on public.children for update to authenticated using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));

create policy events_read on public.activity_events for select to authenticated using (public.is_family_member(family_id));
create policy events_add on public.activity_events for insert to authenticated with check (public.is_family_member(family_id));
create policy events_change on public.activity_events for update to authenticated using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));

create policy prefs_read on public.family_prefs for select to authenticated using (public.is_family_member(family_id));
create policy prefs_add on public.family_prefs for insert to authenticated with check (public.is_family_member(family_id));
create policy prefs_change on public.family_prefs for update to authenticated using (public.is_family_member(family_id)) with check (public.is_family_member(family_id));

-- family_invites has no policies at all: only the functions below touch it.

-- Visitors who aren't signed in get nothing.
revoke all on public.families, public.family_members, public.children, public.activity_events, public.family_prefs, public.family_invites from anon;
revoke all on public.family_invites from authenticated;
revoke insert, update, delete on public.families, public.family_members from authenticated;
revoke delete on public.children, public.activity_events, public.family_prefs from authenticated;

-- ── Functions the app calls ────────────────────────────────────────────────────────────────────────

create or replace function public.my_family()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select family_id from public.family_members where user_id = auth.uid();
$$;

create or replace function public.create_family(family_name text default 'Our family')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  fid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select family_id into fid from public.family_members where user_id = auth.uid();
  if fid is not null then return fid; end if;
  insert into public.families (name, created_by) values (coalesce(nullif(trim(family_name), ''), 'Our family'), auth.uid()) returning id into fid;
  insert into public.family_members (family_id, user_id, role) values (fid, auth.uid(), 'owner');
  return fid;
end;
$$;

-- Returns a one-time token for a co-parent. Only its SHA-256 hash is stored. At most 4 parents per family.
create or replace function public.create_invite()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  fid uuid;
  token text;
begin
  select family_id into fid from public.family_members where user_id = auth.uid();
  if fid is null then raise exception 'Not in a family.'; end if;
  if (select count(*) from public.family_members where family_id = fid) >= 4 then raise exception 'This family already has four parents.'; end if;
  if (select count(*) from public.family_invites where family_id = fid and created_at > now() - interval '1 day') >= 10 then
    raise exception 'Too many invites today. Try again tomorrow.';
  end if;
  token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.family_invites (family_id, token_hash, created_by) values (fid, sha256(convert_to(token, 'UTF8')), auth.uid());
  return token;
end;
$$;

-- Joins the family behind an invite. A parent who is alone in a family of their own leaves it (and that solo
-- copy is removed); a parent already sharing a family with someone else can't join a second one.
create or replace function public.accept_invite(invite_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  inv public.family_invites;
  current_fid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select * into inv from public.family_invites
   where token_hash = sha256(convert_to(coalesce(invite_token, ''), 'UTF8'))
   for update;
  if inv.id is null or inv.used_at is not null or inv.expires_at < now() then
    raise exception 'This invite has expired or was already used. Ask for a fresh link.';
  end if;
  select family_id into current_fid from public.family_members where user_id = auth.uid();
  if current_fid = inv.family_id then return inv.family_id; end if;
  if current_fid is not null then
    if (select count(*) from public.family_members where family_id = current_fid) > 1 then
      raise exception 'You already share a family with someone else.';
    end if;
    delete from public.families where id = current_fid;
  end if;
  if (select count(*) from public.family_members where family_id = inv.family_id) >= 4 then raise exception 'This family already has four parents.'; end if;
  insert into public.family_members (family_id, user_id, role) values (inv.family_id, auth.uid(), 'parent');
  update public.family_invites set used_at = now(), used_by = auth.uid() where id = inv.id;
  return inv.family_id;
end;
$$;

create or replace function public.family_member_emails()
returns table (email text, role text)
language sql
stable
security definer
set search_path = public
as $$
  select u.email::text, m.role
    from public.family_members m
    join auth.users u on u.id = m.user_id
   where m.family_id = public.my_family()
   order by m.joined_at;
$$;

-- Deletes the signed-in parent's account. If they were the last parent, the family and its data go too.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  fid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select family_id into fid from public.family_members where user_id = auth.uid();
  delete from public.family_members where user_id = auth.uid();
  if fid is not null and not exists (select 1 from public.family_members where family_id = fid) then
    delete from public.families where id = fid;
  elsif fid is not null and not exists (select 1 from public.family_members where family_id = fid and role = 'owner') then
    update public.family_members set role = 'owner'
     where family_id = fid and user_id = (select user_id from public.family_members where family_id = fid order by joined_at limit 1);
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.my_family(), public.create_family(text), public.create_invite(), public.accept_invite(text),
  public.family_member_emails(), public.delete_my_account(), public.is_family_member(uuid) from public, anon;
grant execute on function public.my_family(), public.create_family(text), public.create_invite(), public.accept_invite(text),
  public.family_member_emails(), public.delete_my_account(), public.is_family_member(uuid) to authenticated;
