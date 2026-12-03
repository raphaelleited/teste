-- O LIMIAR: atualizacao "Combate e Missoes".
-- NAO apaga nada. Pode rodar mesmo com campanhas e fichas ja criadas.
-- Rode tudo de uma vez em SQL Editor > New query > Run (no MESMO projeto do config.js).

-- 1) Missoes da campanha (so o mestre ve e edita)
create table if not exists public.missoes (
  id uuid primary key default gen_random_uuid(),
  mesa_id uuid not null references public.mesas(id) on delete cascade,
  nome text not null,
  dados jsonb not null default '{}'::jsonb,   -- cenas, pontos de interesse, acoes
  mapa text,                                   -- imagem do mapa (URL ou imagem comprimida)
  origem text,                                 -- id da missao pronta usada como base
  created_at timestamptz default now()
);
create index if not exists missoes_mesa on public.missoes (mesa_id);

-- 2) Combates da campanha (so o mestre ve e edita)
create table if not exists public.combates (
  id uuid primary key default gen_random_uuid(),
  mesa_id uuid not null references public.mesas(id) on delete cascade,
  nome text not null,
  dados jsonb not null default '{}'::jsonb,   -- rodada, turno atual, participantes
  created_at timestamptz default now()
);
create index if not exists combates_mesa on public.combates (mesa_id);

alter table public.missoes enable row level security;
alter table public.combates enable row level security;

drop policy if exists missoes_mestre on public.missoes;
create policy missoes_mestre on public.missoes for all to authenticated
  using (public.sou_mestre(mesa_id)) with check (public.sou_mestre(mesa_id));

drop policy if exists combates_mestre on public.combates;
create policy combates_mestre on public.combates for all to authenticated
  using (public.sou_mestre(mesa_id)) with check (public.sou_mestre(mesa_id));

-- 3) Aba "Jogadores": todo participante pode ver quem mais esta na campanha
drop policy if exists membros_ler on public.membros;
create policy membros_ler on public.membros for select to authenticated
  using (user_id = auth.uid() or public.sou_mestre(mesa_id) or public.sou_membro(mesa_id));

-- 4) Permissoes
revoke all on public.missoes, public.combates from anon;
grant select, insert, update, delete on public.missoes, public.combates to authenticated;

-- 5) Mapas da missao (varios por missao; a cena escolhe qual mostrar)
create table if not exists public.missao_mapas (
  id uuid primary key default gen_random_uuid(),
  missao_id uuid not null references public.missoes(id) on delete cascade,
  nome text not null default 'Mapa',
  src text not null,                           -- URL (missao pronta) ou imagem comprimida
  ar numeric,                                  -- proporcao largura/altura
  created_at timestamptz default now()
);
create index if not exists missao_mapas_missao on public.missao_mapas (missao_id);
alter table public.missao_mapas enable row level security;
drop policy if exists missao_mapas_mestre on public.missao_mapas;
create policy missao_mapas_mestre on public.missao_mapas for all to authenticated
  using (exists (select 1 from public.missoes m where m.id = missao_id and public.sou_mestre(m.mesa_id)))
  with check (exists (select 1 from public.missoes m where m.id = missao_id and public.sou_mestre(m.mesa_id)));
revoke all on public.missao_mapas from anon;
grant select, insert, update, delete on public.missao_mapas to authenticated;
