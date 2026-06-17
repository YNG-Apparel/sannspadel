-- Supabase SQL schema for Sanns Padel Club application

create extension if not exists pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'skill_level') THEN
    CREATE TYPE skill_level AS ENUM ('Beginner', 'Intermediate', 'Advanced', 'Pro');
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'session_category') THEN
    CREATE TYPE session_category AS ENUM ('Beginner', 'Intermediate', 'Advanced', 'Pro');
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_status') THEN
    CREATE TYPE payment_status AS ENUM ('unpaid', 'partial', 'paid');
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'attendance_status') THEN
    CREATE TYPE attendance_status AS ENUM ('pending', 'present', 'absent', 'cancelled');
  END IF;
END$$;

create table if not exists profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  is_admin boolean default false,
  created_at timestamptz default now()
);

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,
  skill_level skill_level not null default 'Beginner',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  session_date date not null,
  start_time time not null,
  end_time time not null,
  court text not null,
  category session_category not null default 'Beginner',
  max_players int not null default 6,
  price numeric(8,2) not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references sessions(id) on delete cascade,
  player_id uuid references players(id) on delete cascade,
  payment_status payment_status not null default 'unpaid',
  attendance_status attendance_status not null default 'pending',
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  constraint unique_booking unique (session_id, player_id)
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  amount numeric(8,2) not null,
  status payment_status not null,
  paid_at timestamptz default now(),
  note text,
  created_at timestamptz default now()
);

-- Seed data
insert into players (full_name, phone, skill_level, notes) values
('Lina Martinez', '+34699123456', 'Advanced', 'Prefers evening courts'),
('Jonas Silva', '+447712345678', 'Intermediate', 'New member, needs coaching advice'),
('Maya Thompson', '+4915123456789', 'Pro', 'Competitive player');

insert into sessions (title, session_date, start_time, end_time, court, category, max_players, price) values
('Tuesday Beginners', '2026-05-20', '18:00', '19:30', 'Court 1', 'Beginner', 8, 25.00),
('Friday Evening Match', '2026-05-23', '20:00', '21:30', 'Court 3', 'Advanced', 6, 35.00),
('Saturday Pro Clinic', '2026-05-24', '10:00', '11:30', 'Court 2', 'Pro', 4, 50.00);

insert into bookings (session_id, player_id, payment_status, attendance_status) values
((select id from sessions where title='Tuesday Beginners'), (select id from players where full_name='Lina Martinez'), 'paid', 'present'),
((select id from sessions where title='Friday Evening Match'), (select id from players where full_name='Jonas Silva'), 'partial', 'pending');

insert into payments (booking_id, amount, status, note) values
((select id from bookings where payment_status='paid'), 25.00, 'paid', 'Paid in full'),
((select id from bookings where payment_status='partial'), 15.00, 'partial', 'First installment');
