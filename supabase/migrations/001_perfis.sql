-- 001 — Perfil de cada usuária (um espaço por pessoa).
-- Rodar uma vez no Supabase: SQL Editor → New query → colar tudo → Run.
--
-- RLS (Row Level Security) = regra do banco que decide quais linhas cada pessoa vê.
-- Aqui: cada usuária só lê e altera o próprio perfil (user_id = auth.uid()).

create table public.perfis (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nome text check (nome is null or char_length(nome) between 1 and 60),
  guia_concluido_em timestamptz,
  criado_em timestamptz not null default now()
);

alter table public.perfis enable row level security;

create policy "ver o próprio perfil" on public.perfis
  for select to authenticated using (user_id = auth.uid());

create policy "criar o próprio perfil" on public.perfis
  for insert to authenticated with check (user_id = auth.uid());

create policy "editar o próprio perfil" on public.perfis
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Cria o perfil sozinho quando alguém se cadastra.
-- "security definer" = roda com permissão do dono da função, porque quem acabou de se
-- cadastrar ainda não está logado. Só insere a linha da própria pessoa (new.id).
create function public.criar_perfil_ao_cadastrar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfis (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger ao_cadastrar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil_ao_cadastrar();

-- GRANT = permissão básica do Postgres para usar uma tabela (a RLS decide as linhas).
-- Lição do cogna-fin: sem isto, toda consulta do app dá "permission denied".
-- Nada é liberado para quem não está logado (papel "anon").
grant usage on schema public to authenticated;
grant select, insert, update on public.perfis to authenticated;

-- Tabelas criadas nas próximas migrations já nascem com a mesma permissão
-- (cada uma continua precisando de RLS própria).
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
