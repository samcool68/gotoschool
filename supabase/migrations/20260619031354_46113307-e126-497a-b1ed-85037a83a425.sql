
-- =========================
-- ROLES
-- =========================
create type public.app_role as enum ('admin', 'parent');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create policy "Users view own roles" on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

-- =========================
-- PROFILES
-- =========================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;

alter table public.profiles enable row level security;

create policy "Users can view own profile" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.has_role(auth.uid(), 'admin'));

create policy "Users can insert own profile" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

create policy "Users can update own profile" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();

-- =========================
-- AUTO-PROVISION on signup
-- =========================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;

  if lower(new.email) = lower('Sandeep.ie19@gmail.com') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict do nothing;
  else
    insert into public.user_roles (user_id, role) values (new.id, 'parent')
    on conflict do nothing;
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================
-- SCHOOLS extensions
-- =========================
alter table public.schools
  add column if not exists description text,
  add column if not exists hero_image_url text,
  add column if not exists video_url text,
  add column if not exists updated_at timestamptz not null default now();

create trigger schools_updated_at
  before update on public.schools
  for each row execute function public.update_updated_at_column();

grant insert, update, delete on public.schools to authenticated;

create policy "Admins can insert schools" on public.schools
  for insert to authenticated
  with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can update schools" on public.schools
  for update to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create policy "Admins can delete schools" on public.schools
  for delete to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- =========================
-- SCHOOL MEDIA
-- =========================
create table public.school_media (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  url text not null,
  media_type text not null check (media_type in ('image','video')),
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

grant select on public.school_media to anon;
grant select, insert, update, delete on public.school_media to authenticated;
grant all on public.school_media to service_role;

alter table public.school_media enable row level security;

create policy "Anyone can view school media" on public.school_media
  for select to public using (true);

create policy "Admins manage school media" on public.school_media
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- =========================
-- PAYMENTS
-- =========================
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  school_id uuid references public.schools(id) on delete set null,
  school_name text not null,
  branch_location text,
  grade text not null,
  plan_months int not null default 1,
  amount numeric not null,
  breakdown jsonb,
  payment_method text,
  status text not null default 'paid',
  created_at timestamptz not null default now()
);

grant select, insert on public.payments to authenticated;
grant all on public.payments to service_role;

alter table public.payments enable row level security;

create policy "Users view own payments" on public.payments
  for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));

create policy "Users insert own payments" on public.payments
  for insert to authenticated
  with check (user_id = auth.uid());

-- =========================
-- Storage bucket for school media (created via tool, but ensure RLS policies)
-- =========================
