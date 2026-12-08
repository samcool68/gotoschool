
-- Event type enum
create type public.event_type as enum ('open_house', 'exam', 'tour');
create type public.event_booking_status as enum ('pending', 'confirmed', 'cancelled');

-- EVENTS ----------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools(id) on delete cascade,
  title text not null,
  type public.event_type not null,
  description text,
  event_date date not null,
  city text,
  base_price numeric not null default 0,
  cover_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.events to anon;
grant select, insert, update, delete on public.events to authenticated;
grant all on public.events to service_role;
alter table public.events enable row level security;
create policy "events public read" on public.events for select to anon, authenticated using (true);
create policy "events admin write" on public.events for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger events_updated_at before update on public.events for each row execute function public.update_updated_at_column();

-- SLOTS -----------------------------------------------------
create table public.slots (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  start_time timestamptz not null,
  total_capacity int not null,
  layout jsonb not null default '{"rows":6,"cols":8}'::jsonb,
  booked_seats text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.slots to anon;
grant select, insert, update, delete on public.slots to authenticated;
grant all on public.slots to service_role;
alter table public.slots enable row level security;
create policy "slots public read" on public.slots for select to anon, authenticated using (true);
create policy "slots admin write" on public.slots for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger slots_updated_at before update on public.slots for each row execute function public.update_updated_at_column();

-- EVENT BOOKINGS -------------------------------------------
create table public.event_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slot_id uuid not null references public.slots(id) on delete restrict,
  selected_seats text[] not null,
  total_amount numeric not null,
  add_ons jsonb not null default '{}'::jsonb,
  status public.event_booking_status not null default 'confirmed',
  qr_payload text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert on public.event_bookings to authenticated;
grant all on public.event_bookings to service_role;
alter table public.event_bookings enable row level security;
create policy "bookings owner select" on public.event_bookings for select to authenticated using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));
create policy "bookings owner insert" on public.event_bookings for insert to authenticated with check (auth.uid() = user_id);
create trigger event_bookings_updated_at before update on public.event_bookings for each row execute function public.update_updated_at_column();

-- ATOMIC RESERVE ------------------------------------------
create or replace function public.reserve_seats(
  _slot_id uuid,
  _seats text[],
  _amount numeric,
  _add_ons jsonb
) returns table(booking_id uuid, qr_payload text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_slot public.slots;
  v_conflict text;
  v_user uuid := auth.uid();
  v_booking_id uuid := gen_random_uuid();
  v_qr text := 'bkg_' || replace(v_booking_id::text, '-', '');
begin
  if v_user is null then raise exception 'Not authenticated'; end if;
  if array_length(_seats, 1) is null then raise exception 'No seats selected'; end if;

  select * into v_slot from public.slots where id = _slot_id for update;
  if not found then raise exception 'Slot not found'; end if;

  if coalesce(array_length(v_slot.booked_seats,1),0) + array_length(_seats,1) > v_slot.total_capacity then
    raise exception 'Capacity exceeded';
  end if;

  select s into v_conflict from unnest(_seats) s where s = any(v_slot.booked_seats) limit 1;
  if v_conflict is not null then
    raise exception 'Seat % already booked', v_conflict;
  end if;

  update public.slots
    set booked_seats = booked_seats || _seats
    where id = _slot_id;

  insert into public.event_bookings(id, user_id, slot_id, selected_seats, total_amount, add_ons, status, qr_payload)
  values (v_booking_id, v_user, _slot_id, _seats, _amount, coalesce(_add_ons,'{}'::jsonb), 'confirmed', v_qr);

  booking_id := v_booking_id;
  qr_payload := v_qr;
  return next;
end;
$$;
grant execute on function public.reserve_seats(uuid, text[], numeric, jsonb) to authenticated;

-- Realtime
alter publication supabase_realtime add table public.slots;
alter publication supabase_realtime add table public.event_bookings;

-- SEED ----------------------------------------------------
do $$
declare
  s1 uuid; s2 uuid; s3 uuid;
  e1 uuid := gen_random_uuid();
  e2 uuid := gen_random_uuid();
  e3 uuid := gen_random_uuid();
  e4 uuid := gen_random_uuid();
begin
  select id into s1 from public.schools where name='The Gaudium School' limit 1;
  select id into s2 from public.schools where name='CHIREC International School' limit 1;
  select id into s3 from public.schools where name='Glendale Academy' limit 1;
  if s1 is null then return; end if;

  insert into public.events(id, school_id, title, type, description, event_date, city, base_price, cover_url) values
    (e1, s1, 'Grand Campus Open House', 'open_house', 'Tour the campus, meet faculty, and see student showcases.', current_date + 7, 'Hyderabad', 499, 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200'),
    (e2, coalesce(s2,s1), 'Admission Entrance Exam — Grade 6', 'exam', 'Written assessment for Grade 6 admissions 2026-27.', current_date + 14, 'Hyderabad', 1500, 'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?w=1200'),
    (e3, coalesce(s3,s1), 'Weekend Physical Campus Tour', 'tour', 'Guided 60-minute walking tour of the campus.', current_date + 3, 'Hyderabad', 0, 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=1200'),
    (e4, s1, 'STEM Lab Open House', 'open_house', 'Hands-on demonstrations in our robotics and biology labs.', current_date + 10, 'Hyderabad', 299, 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200');

  insert into public.slots(event_id, start_time, total_capacity, layout) values
    (e1, (current_date + 7 + time '09:00'), 48, '{"rows":6,"cols":8}'::jsonb),
    (e1, (current_date + 7 + time '14:00'), 48, '{"rows":6,"cols":8}'::jsonb),
    (e2, (current_date + 14 + time '09:30'), 40, '{"rows":5,"cols":8}'::jsonb),
    (e2, (current_date + 14 + time '13:30'), 40, '{"rows":5,"cols":8}'::jsonb),
    (e3, (current_date + 3 + time '10:00'), 20, '{"rows":4,"cols":5}'::jsonb),
    (e3, (current_date + 3 + time '16:00'), 20, '{"rows":4,"cols":5}'::jsonb),
    (e4, (current_date + 10 + time '11:00'), 30, '{"rows":5,"cols":6}'::jsonb);
end $$;
