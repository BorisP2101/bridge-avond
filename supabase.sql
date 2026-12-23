-- Tabel voor de uitslagen van het dagtoernooi. Plak dit in Supabase: SQL Editor > New query > Run.
create table if not exists public.results (
  id bigint generated always as identity primary key,
  day date not null,
  board smallint not null check (board between 1 and 12),
  name text not null check (char_length(name) between 1 and 30),
  con text not null check (char_length(con) <= 5),
  decl text check (decl in ('N','E','S','W','')),
  tricks smallint check (tricks between 0 and 13),
  score int check (score between -8000 and 8000),
  auction text check (char_length(auction) <= 200),
  created_at timestamptz not null default now(),
  unique (day, board, name)
);
alter table public.results enable row level security;
-- iedereen mag lezen en een uitslag toevoegen; wijzigen of verwijderen kan niet
create policy "lezen" on public.results for select using (true);
create policy "toevoegen" on public.results for insert with check (day between current_date - 31 and current_date + 1);
-- Rechten voor de publieke sleutel: alleen lezen en toevoegen
grant usage on schema public to anon;
grant select, insert on table public.results to anon;

-- Bridge-avond, stap 2: spellen terugkijken en live samen bieden

-- 1. Het kaartspel bij elke uitslag, voor 'Bekijk' in het dagtoernooi
alter table public.results add column if not exists play text check (char_length(play) <= 200);

-- 2. Tafels voor live samen bieden en spelen
create table if not exists public.tafels (
  code text primary key check (char_length(code) between 1 and 40),
  state jsonb not null check (pg_column_size(state) < 8000),
  v int not null default 1,
  updated_at timestamptz not null default now()
);
alter table public.tafels enable row level security;
create policy "tafels lezen" on public.tafels for select using (true);
create policy "tafels maken" on public.tafels for insert with check (true);
create policy "tafels bijwerken" on public.tafels for update using (true) with check (true);
grant select, insert, update on table public.tafels to anon;

-- Bridge-avond, stap 3: clubcode bij de uitslagen
alter table public.results add column if not exists club text check (char_length(club) <= 30);
