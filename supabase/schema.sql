-- A Tavola: what the owner edits (menu, week, offers, truck details) as one document.
-- Anyone can read it; only the "owner" function (with the owner passcode) can write it.
create table public.content (
  id int primary key default 1 check (id = 1),
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.content enable row level security;
create policy "anyone can read the menu" on public.content for select using (true);

-- Owner passcode (hashed) and lockout after 5 wrong tries. No policies: only the function can see it.
create table public.owner_secret (
  id int primary key check (id = 1),
  pin_hash text not null,
  fails int not null default 0,
  locked_until timestamptz
);
alter table public.owner_secret enable row level security;

-- Dish photos: public to read, written only by the function.
insert into storage.buckets (id, name, public) values ('photos', 'photos', true);

-- Orders: placed and followed through the "api" function, run by staff with the staff passcode.
-- Customers are known only by a hash of a random key kept on their phone. No policies on any of these:
-- only the functions (service role) read or write them.
create table public.customers (
  device_hash text primary key,
  name text,
  points int not null default 0,
  stamps int not null default 0,
  collected int not null default 0,
  promo_used boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  day date not null default (now() at time zone 'Europe/Luxembourg')::date,
  code text not null,
  device_hash text not null references public.customers(device_hash),
  name text not null,
  contact text,
  notify text,
  slot text not null,
  lines jsonb not null,
  subtotal numeric(8,2) not null,
  discount numeric(8,2) not null default 0,
  tip numeric(8,2) not null default 0,
  total numeric(8,2) not null,
  promo text,
  pay text not null,
  paid boolean not null default false,
  status smallint not null default 0 check (status between 0 and 4), -- 0 new, 1 preparing, 2 ready, 3 collected, 4 cancelled
  group_code text,
  status_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (day, code)
);
create index orders_day_status on public.orders (day, status);
create index orders_device on public.orders (device_hash, created_at desc);
create table public.votes (
  device_hash text not null,
  week text not null,
  choice smallint not null check (choice between 0 and 2),
  primary key (device_hash, week)
);
create table public.requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('office','pass','gift','rescue','rating','week')),
  device_hash text,
  payload jsonb not null,
  created_at timestamptz not null default now()
);
create table public.staff_secret (
  id int primary key check (id = 1),
  pin_hash text not null,
  fails int not null default 0,
  locked_until timestamptz
);
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.votes enable row level security;
alter table public.requests enable row level security;
alter table public.staff_secret enable row level security;
