-- 002 — Planos de estudo e suas aulas.
-- Rodar DEPOIS do 001_perfis.sql: SQL Editor → New query → colar tudo → Run.
--
-- Cada linha tem user_id e RLS: cada pessoa só vê e altera os próprios planos e aulas.

create table public.planos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 80),
  tipo text not null check (tipo in ('faculdade', 'idioma', 'curso_online', 'outro')),
  cor smallint not null default 1 check (cor between 1 and 6), -- índice da paleta --serie-N
  link text check (link is null or (char_length(link) <= 500 and link ~* '^https?://')),
  descricao text check (descricao is null or char_length(descricao) <= 500),
  situacao text not null default 'ativo' check (situacao in ('ativo', 'pausado', 'concluido')),
  criado_em timestamptz not null default now()
);

create index planos_user_id_idx on public.planos (user_id);

create table public.aulas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plano_id uuid not null references public.planos (id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 200),
  modulo text check (modulo is null or char_length(modulo) between 1 and 120),
  ordem integer not null default 0,
  concluida_em timestamptz,
  criado_em timestamptz not null default now()
);

create index aulas_plano_id_idx on public.aulas (plano_id, ordem);

alter table public.planos enable row level security;
alter table public.aulas enable row level security;

create policy "planos: só os meus" on public.planos
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Aula só pode ser criada dentro de um plano que também é da pessoa.
create policy "aulas: só as minhas" on public.aulas
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.planos p where p.id = plano_id and p.user_id = auth.uid())
  );

-- O 001 já deixou as tabelas novas com permissão para "authenticated"; repetimos aqui
-- para o caso de este arquivo ser rodado num banco montado de outro jeito.
grant select, insert, update, delete on public.planos, public.aulas to authenticated;
