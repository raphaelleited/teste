-- O LIMIAR: perfis personalizaveis, amizades e fotos (Storage).
-- NAO apaga nada. Pode rodar mais de uma vez. Rode depois do supabase.sql (e do supabase-gestao.sql).
-- SQL Editor > New query > cole tudo > Run.

-- 1) Dados extras do perfil (a tabela "perfis" continua so com id e nome)
create table if not exists public.perfis_ext (
  id uuid primary key references public.perfis(id) on delete cascade,
  bio text not null default '' check (char_length(bio) <= 600),
  avatar_url text,
  banner_url text,
  sistema_fav text,
  pronomes text check (pronomes is null or char_length(pronomes) <= 30),
  cor text check (cor is null or cor ~ '^#[0-9a-fA-F]{6}$'),
  links jsonb not null default '[]'::jsonb,
  destaque jsonb,                                   -- {nome, avatar, sistema, classe}
  visibilidade text not null default 'campanhas' check (visibilidade in ('campanhas','publico','privado')),
  updated_at timestamptz default now()
);

-- 2) Amizades
create table if not exists public.amizades (
  de uuid not null default auth.uid() references public.perfis(id) on delete cascade,
  para uuid not null references public.perfis(id) on delete cascade,
  status text not null default 'pendente' check (status in ('pendente','aceita')),
  created_at timestamptz default now(),
  primary key (de, para),
  check (de <> para)
);
create unique index if not exists amizades_par on public.amizades (least(de, para), greatest(de, para));

-- 3) Funcoes auxiliares (security definer evita recursao nas regras)
create or replace function public.divide_mesa(outro uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from mesas m
    where (m.owner = auth.uid() or exists (select 1 from membros x where x.mesa_id = m.id and x.user_id = auth.uid()))
      and (m.owner = outro or exists (select 1 from membros y where y.mesa_id = m.id and y.user_id = outro)))
$$;

create or replace function public.sao_amigos(outro uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from amizades
    where status = 'aceita' and ((de = auth.uid() and para = outro) or (de = outro and para = auth.uid())))
$$;

create or replace function public.perfil_visivel(alvo uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select alvo = auth.uid() or case coalesce((select visibilidade from perfis_ext where id = alvo), 'campanhas')
    when 'publico' then true
    when 'campanhas' then public.divide_mesa(alvo) or public.sao_amigos(alvo)
    else false end
$$;

-- Estatisticas do perfil (so se o perfil for visivel para quem pergunta)
create or replace function public.perfil_stats(alvo uuid) returns jsonb
language plpgsql security definer stable set search_path = public as $$
begin
  if not public.perfil_visivel(alvo) then return null; end if;
  return jsonb_build_object(
    'fichas', (select count(*) from personagens where owner = alvo),
    'jogo', (select count(*) from membros where user_id = alvo),
    'mestre', (select count(*) from mesas where owner = alvo),
    'sistemas', (select coalesce(jsonb_object_agg(sistema, n), '{}'::jsonb) from (select sistema, count(*) n from personagens where owner = alvo group by 1) t),
    'desde', (select created_at from auth.users where id = alvo));
end $$;

-- Campanhas que eu e outra pessoa temos em comum (so se o perfil dela for visivel para mim)
create or replace function public.mesas_comuns(alvo uuid) returns jsonb
language sql security definer stable set search_path = public as $$
  select case when alvo = auth.uid() or not public.perfil_visivel(alvo) then '[]'::jsonb else coalesce((
    select jsonb_agg(jsonb_build_object('id', m.id, 'nome', m.nome, 'mestre', m.owner = alvo))
    from mesas m
    where (m.owner = auth.uid() or exists (select 1 from membros x where x.mesa_id = m.id and x.user_id = auth.uid()))
      and (m.owner = alvo or exists (select 1 from membros y where y.mesa_id = m.id and y.user_id = alvo))), '[]'::jsonb) end
$$;

-- 4) Regras de acesso (RLS)
alter table public.perfis_ext enable row level security;
alter table public.amizades enable row level security;

drop policy if exists pext_ler on public.perfis_ext;
create policy pext_ler on public.perfis_ext for select to authenticated using (public.perfil_visivel(id));
drop policy if exists pext_criar on public.perfis_ext;
create policy pext_criar on public.perfis_ext for insert to authenticated with check (id = auth.uid());
drop policy if exists pext_mudar on public.perfis_ext;
create policy pext_mudar on public.perfis_ext for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists pext_apagar on public.perfis_ext;
create policy pext_apagar on public.perfis_ext for delete to authenticated using (id = auth.uid());

drop policy if exists amz_ler on public.amizades;
create policy amz_ler on public.amizades for select to authenticated using (de = auth.uid() or para = auth.uid());
drop policy if exists amz_criar on public.amizades;
create policy amz_criar on public.amizades for insert to authenticated with check (de = auth.uid() and status = 'pendente');
drop policy if exists amz_aceitar on public.amizades;
create policy amz_aceitar on public.amizades for update to authenticated using (para = auth.uid()) with check (para = auth.uid() and status = 'aceita');
drop policy if exists amz_apagar on public.amizades;
create policy amz_apagar on public.amizades for delete to authenticated using (de = auth.uid() or para = auth.uid());

revoke all on public.perfis_ext, public.amizades from anon;
grant select, insert, update, delete on public.perfis_ext, public.amizades to authenticated;
grant execute on function public.perfil_stats(uuid), public.mesas_comuns(uuid) to authenticated;

-- 5) Fotos: bucket "avatares" (leitura publica pelo link; so o dono grava na propria pasta)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatares', 'avatares', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists avatares_ler on storage.objects;
create policy avatares_ler on storage.objects for select to authenticated using (bucket_id = 'avatares');
drop policy if exists avatares_criar on storage.objects;
create policy avatares_criar on storage.objects for insert to authenticated
  with check (bucket_id = 'avatares' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists avatares_mudar on storage.objects;
create policy avatares_mudar on storage.objects for update to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists avatares_apagar on storage.objects;
create policy avatares_apagar on storage.objects for delete to authenticated
  using (bucket_id = 'avatares' and (storage.foldername(name))[1] = auth.uid()::text);
