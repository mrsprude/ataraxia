-- 004 — Sessões de estudo (o que foi estudado, em que dia e por quanto tempo).
-- Rodar DEPOIS do 003_planejamento.sql: SQL Editor → New query → colar tudo → Run.
--
-- É a base da frequência, do calendário (Início) e das revisões.

create table public.sessoes_estudo (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plano_id uuid not null references public.planos (id) on delete cascade,
  aula_id uuid references public.aulas (id) on delete set null, -- aula apagada: a sessão fica, sem a aula
  data date not null, -- dia do estudo no horário de Brasília
  minutos smallint not null check (minutos between 1 and 720),
  nota text check (nota is null or char_length(nota) between 1 and 200),
  criado_em timestamptz not null default now()
);

create index sessoes_estudo_user_data_idx on public.sessoes_estudo (user_id, data desc);

alter table public.sessoes_estudo enable row level security;

-- Sessão só aponta para plano (e aula) da própria pessoa; a aula precisa ser desse plano.
create policy "sessoes: só as minhas" on public.sessoes_estudo
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.planos p where p.id = plano_id and p.user_id = auth.uid())
    and (
      aula_id is null
      or exists (select 1 from public.aulas a where a.id = aula_id and a.plano_id = sessoes_estudo.plano_id and a.user_id = auth.uid())
    )
  );

grant select, insert, update, delete on public.sessoes_estudo to authenticated;
