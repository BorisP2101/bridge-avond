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
