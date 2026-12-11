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
