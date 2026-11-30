create table mesas (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  nome text not null,
  sistema jsonb not null,
  gm_key text not null,
  created_at timestamptz default now()
);
create table personagens (
  id uuid primary key default gen_random_uuid(),
  mesa_id uuid references mesas(id) on delete cascade,
  owner text not null,
  nome text not null,
  data jsonb not null,
  created_at timestamptz default now()
);
alter table mesas enable row level security;
alter table personagens enable row level security;
create policy "acesso mesas" on mesas for all using (true) with check (true);
create policy "acesso personagens" on personagens for all using (true) with check (true);

-- Permissões para a chave publishable (papel "anon")
grant usage on schema public to anon;
grant select, insert, update, delete on public.mesas to anon;
grant select, insert, update, delete on public.personagens to anon;
