-- 006 — Agenda assinável (.ics) para o Google Agenda e o iCloud.
-- Rodar DEPOIS do 005_revisoes.sql: SQL Editor → New query → colar tudo → Run.
--
-- O Google e o iCloud abrem o link SEM login. Por isso cada pessoa tem um código
-- secreto, e uma função devolve só o que vai para a agenda de quem tem aquele código.

create table public.agendas (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- 64 letras e números sorteados: impossível de adivinhar na prática.
  codigo text not null unique
    default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
    check (codigo ~ '^[0-9a-f]{64}$'),
  criado_em timestamptz not null default now()
);

alter table public.agendas enable row level security;

create policy "agendas: só a minha" on public.agendas
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Pela tela só dá para ler, criar e apagar. O código é sempre sorteado pelo banco:
-- "gerar novo link" apaga a linha e cria outra.
revoke all on public.agendas from anon, authenticated;
grant select, delete on public.agendas to authenticated;
grant insert (user_id) on public.agendas to authenticated;

-- SECURITY DEFINER = a função roda com a permissão de quem a criou, não de quem chama.
-- É o que permite ler sem login; por isso ela só aceita o código e filtra tudo pelo dono dele.
-- Devolve null quando o código não existe (ou foi desativado).
create function public.agenda_por_codigo(p_codigo text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'blocos', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', b.id,
        'plano', p.nome,
        'dia_semana', b.dia_semana,
        'inicio', to_char(b.inicio, 'HH24:MI'),
        'minutos', b.minutos,
        'nota', b.nota,
        'desde', (b.criado_em at time zone 'America/Sao_Paulo')::date
      ) order by b.dia_semana, b.inicio, b.id)
      from public.blocos_estudo b
      join public.planos p on p.id = b.plano_id and p.user_id = a.user_id
      where b.user_id = a.user_id and b.inicio is not null and p.situacao = 'ativo'
    ), '[]'::jsonb),
    'revisoes', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id,
        'plano', p.nome,
        'titulo', coalesce(au.titulo, r.assunto),
        'degrau', r.degrau,
        'data', r.data_prevista
      ) order by r.data_prevista, r.id)
      from public.revisoes r
      join public.planos p on p.id = r.plano_id and p.user_id = a.user_id
      left join public.aulas au on au.id = r.aula_id and au.user_id = a.user_id
      where r.user_id = a.user_id and r.feita_em is null
    ), '[]'::jsonb)
  )
  from public.agendas a
  where a.codigo = p_codigo;
$$;

-- Só a chamada sem login (anon), feita pela função Python, usa esta função.
revoke all on function public.agenda_por_codigo(text) from public, authenticated;
grant usage on schema public to anon;
grant execute on function public.agenda_por_codigo(text) to anon;
