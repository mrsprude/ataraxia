-- 005 — Revisões espaçadas (1, 7 e 30 dias).
-- Rodar DEPOIS do 004_sessoes.sql: SQL Editor → New query → colar tudo → Run.
--
-- Cada linha é UMA revisão marcada para um dia. Ao fazer uma, o app cria a próxima.

create table public.revisoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  plano_id uuid not null references public.planos (id) on delete cascade,
  aula_id uuid references public.aulas (id) on delete cascade, -- aula apagada: as revisões dela também
  assunto text check (assunto is null or char_length(assunto) between 1 and 200), -- quando não há aula
  sessao_id uuid references public.sessoes_estudo (id) on delete set null, -- estudo que originou
  degrau smallint not null default 1 check (degrau between 1 and 3), -- 1ª, 2ª ou 3ª revisão
  data_prevista date not null,
  feita_em timestamptz,
  resultado text check (resultado is null or resultado in ('revisei', 'dificil')),
  criado_em timestamptz not null default now(),
  constraint revisao_tem_o_que_revisar check (aula_id is not null or assunto is not null),
  constraint revisao_feita_tem_resultado check ((feita_em is null) = (resultado is null))
);

create index revisoes_pendentes_idx on public.revisoes (user_id, data_prevista) where feita_em is null;
create index revisoes_feitas_idx on public.revisoes (user_id, feita_em desc) where feita_em is not null;

alter table public.revisoes enable row level security;

-- Revisão só aponta para plano, aula e sessão da própria pessoa; a aula precisa ser desse plano.
create policy "revisoes: só as minhas" on public.revisoes
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.planos p where p.id = plano_id and p.user_id = auth.uid())
    and (
      aula_id is null
      or exists (select 1 from public.aulas a where a.id = aula_id and a.plano_id = revisoes.plano_id and a.user_id = auth.uid())
    )
    and (
      sessao_id is null
      or exists (select 1 from public.sessoes_estudo s where s.id = sessao_id and s.user_id = auth.uid())
    )
  );

grant select, insert, update, delete on public.revisoes to authenticated;
