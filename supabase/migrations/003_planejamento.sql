-- 003 — Planejamento semanal (semana-modelo que se repete toda semana).
-- Rodar DEPOIS do 002_planos.sql: SQL Editor → New query → colar tudo → Run.
--
-- Cada bloco = um plano estudado num dia da semana, por X minutos, com horário opcional.

create table public.blocos_estudo (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plano_id uuid not null references public.planos (id) on delete cascade,
  dia_semana smallint not null check (dia_semana between 0 and 6), -- 0 = segunda … 6 = domingo
  minutos smallint not null check (minutos between 5 and 720),
  inicio time, -- opcional; sem horário o bloco conta nas metas, mas não vai para a agenda
  nota text check (nota is null or char_length(nota) between 1 and 120),
  criado_em timestamptz not null default now()
);

create index blocos_estudo_user_dia_idx on public.blocos_estudo (user_id, dia_semana);

alter table public.blocos_estudo enable row level security;

-- Bloco só pode apontar para um plano que também é da pessoa.
create policy "blocos: só os meus" on public.blocos_estudo
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.planos p where p.id = plano_id and p.user_id = auth.uid())
  );

grant select, insert, update, delete on public.blocos_estudo to authenticated;
