-- O LIMIAR: banco de dados com contas.
-- ATENCAO: este script APAGA as tabelas antigas (mesas e personagens de testes anteriores).
-- Rode tudo de uma vez em SQL Editor > New query > Run.

drop table if exists public.personagens cascade;
drop table if exists public.membros cascade;
drop table if exists public.mesas cascade;
drop table if exists public.perfis cascade;

create table public.perfis (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null
);
create table public.mesas (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  nome text not null,
  sistema jsonb not null,
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
create table public.membros (
  mesa_id uuid not null references public.mesas(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  primary key (mesa_id, user_id)
);
create table public.personagens (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  mesa_id uuid references public.mesas(id) on delete set null,
  sistema text not null,
  nome text not null,
  data jsonb not null,
  created_at timestamptz default now()
);
create index on public.personagens (mesa_id);
create index on public.personagens (owner);

-- Funcoes auxiliares (evitam recursao nas regras de acesso)
create or replace function public.sou_mestre(m uuid) returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from mesas where id = m and owner = auth.uid()) $$;

create or replace function public.sou_membro(m uuid) returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from membros where mesa_id = m and user_id = auth.uid()) $$;

-- Entrar numa campanha pelo codigo
create or replace function public.entrar_mesa(codigo text) returns public.mesas
language plpgsql security definer set search_path = public as $$
declare m public.mesas;
begin
  select * into m from mesas where code = upper(trim(codigo));
  if not found then raise exception 'Mesa não encontrada'; end if;
  if m.owner <> auth.uid() then
    insert into membros (mesa_id, user_id) values (m.id, auth.uid()) on conflict do nothing;
  end if;
  return m;
end $$;

-- Ao excluir a campanha, apaga so as fichas de sistema personalizado (as demais voltam para a conta)
create or replace function public.limpa_custom() returns trigger
language plpgsql security definer set search_path = public as
$$ begin delete from personagens where mesa_id = old.id and sistema = 'custom'; return old; end $$;
create trigger t_limpa before delete on public.mesas for each row execute function public.limpa_custom();

-- Protege campos que so o dono pode mudar
create or replace function public.trava_personagem() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.owner := old.owner;
  new.sistema := old.sistema;
  if old.sistema = 'custom' then new.mesa_id := old.mesa_id; end if;
  if auth.uid() <> old.owner then
    new.mesa_id := old.mesa_id;
    if not (old.mesa_id is not null and sou_mestre(old.mesa_id)) then
      new.data := jsonb_set(new.data, '{vis}', coalesce(old.data -> 'vis', '"oculta"'::jsonb));
    end if;
  end if;
  return new;
end $$;
create trigger t_trava before update on public.personagens for each row execute function public.trava_personagem();

-- Regras de acesso (RLS)
alter table public.perfis enable row level security;
alter table public.mesas enable row level security;
alter table public.membros enable row level security;
alter table public.personagens enable row level security;

create policy perfis_ler on public.perfis for select to authenticated using (true);
create policy perfis_criar on public.perfis for insert to authenticated with check (id = auth.uid());
create policy perfis_mudar on public.perfis for update to authenticated using (id = auth.uid());

create policy mesas_ler on public.mesas for select to authenticated using (owner = auth.uid() or public.sou_membro(id));
create policy mesas_criar on public.mesas for insert to authenticated with check (owner = auth.uid());
create policy mesas_mudar on public.mesas for update to authenticated using (owner = auth.uid());
create policy mesas_apagar on public.mesas for delete to authenticated using (owner = auth.uid());

create policy membros_ler on public.membros for select to authenticated using (user_id = auth.uid() or public.sou_mestre(mesa_id));
create policy membros_sair on public.membros for delete to authenticated using (user_id = auth.uid() or public.sou_mestre(mesa_id));

create policy pers_ler on public.personagens for select to authenticated using (
  owner = auth.uid()
  or (mesa_id is not null and (public.sou_mestre(mesa_id)
      or (public.sou_membro(mesa_id) and coalesce(data ->> 'vis', 'oculta') <> 'oculta'))));
create policy pers_criar on public.personagens for insert to authenticated with check (
  owner = auth.uid() and (mesa_id is null or public.sou_mestre(mesa_id) or public.sou_membro(mesa_id)));
create policy pers_mudar on public.personagens for update to authenticated using (
  owner = auth.uid()
  or (mesa_id is not null and (public.sou_mestre(mesa_id)
      or (public.sou_membro(mesa_id) and data ->> 'vis' = 'editavel'))))
with check (
  (owner = auth.uid() and (mesa_id is null or public.sou_mestre(mesa_id) or public.sou_membro(mesa_id)))
  or (mesa_id is not null and (public.sou_mestre(mesa_id)
      or (public.sou_membro(mesa_id) and coalesce(data ->> 'vis', 'oculta') = 'editavel'))));
create policy pers_apagar on public.personagens for delete to authenticated using (
  owner = auth.uid() or (mesa_id is not null and public.sou_mestre(mesa_id)));

-- Permissoes: so usuarios logados
revoke all on all tables in schema public from anon;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.perfis, public.mesas, public.membros, public.personagens to authenticated;
grant execute on function public.entrar_mesa(text) to authenticated;
