create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  subscription_status text not null default 'inactive'
    check (subscription_status in ('inactive', 'active', 'past_due', 'canceled', 'trialing')),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  subscription_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('cv', 'letter')),
  content jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists documents_user_created_idx
  on public.documents (user_id, created_at desc);
create index if not exists profiles_subscription_status_idx
  on public.profiles (subscription_status);

create table if not exists public.generation_events (
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists generation_events_user_created_idx
  on public.generation_events (user_id, created_at desc);
alter table public.generation_events enable row level security;

create or replace function public.allow_document_generation()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  recent_count integer;
begin
  if current_user_id is null then
    return false;
  end if;
  perform pg_advisory_xact_lock(hashtextextended(current_user_id::text, 0));
  delete from public.generation_events
    where user_id = current_user_id and created_at < now() - interval '1 hour';
  select count(*) into recent_count
    from public.generation_events
    where user_id = current_user_id and created_at >= now() - interval '1 hour';
  if recent_count >= 10 then
    return false;
  end if;
  insert into public.generation_events (user_id) values (current_user_id);
  return true;
end;
$$;
revoke all on function public.allow_document_generation() from public;
grant execute on function public.allow_document_generation() to authenticated;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do update
    set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of email on auth.users
  for each row execute procedure public.handle_new_user();

insert into public.profiles (id, full_name, email)
select
  id,
  coalesce(raw_user_meta_data ->> 'full_name', ''),
  coalesce(email, '')
from auth.users
on conflict (id) do nothing;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute procedure public.set_updated_at();
drop trigger if exists documents_updated_at on public.documents;
create trigger documents_updated_at before update on public.documents
  for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.documents enable row level security;

drop policy if exists "Users can read their profile" on public.profiles;
create policy "Users can read their profile" on public.profiles
  for select to authenticated using (auth.uid() = id);
drop policy if exists "Users can update their profile name" on public.profiles;
create policy "Users can update their profile name" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users can read their documents" on public.documents;
create policy "Users can read their documents" on public.documents
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users can create their documents" on public.documents;
create policy "Users can create their documents" on public.documents
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can update their documents" on public.documents;
create policy "Users can update their documents" on public.documents
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users can delete their documents" on public.documents;
create policy "Users can delete their documents" on public.documents
  for delete to authenticated using (auth.uid() = user_id);

grant select on public.profiles to authenticated;
revoke update on public.profiles from authenticated;
grant update (full_name) on public.profiles to authenticated;
grant select, insert, update, delete on public.documents to authenticated;

-- Grant admin access by setting app_metadata.role = 'admin' using Supabase's
-- Auth Admin API; never expose or accept role changes from a browser client.
