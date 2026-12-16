# 0003 — Login por email e guia de primeiro acesso

- **Status:** aceita
- **Data:** 2026-12-16

## Decisão

- Login do Supabase com email e senha (mínimo 8 caracteres), confirmação por email e
  "Esqueci a senha" com link para `/nova-senha`. Os links do email voltam por `/auth/callback`.
- Um perfil por usuária (`perfis`, migration 001), criado por gatilho no cadastro. RLS:
  cada pessoa só lê e altera a própria linha. Sem espaço compartilhado nem convites.
- O guia de primeiro acesso (`/boas-vindas`, 3 telas) aparece enquanto `guia_concluido_em` for
  nulo; concluir ou pular grava a data, e o guia não volta.
- O middleware renova a sessão e manda quem não está logada para `/entrar?next=...`.
  O `next` só aceita caminhos do próprio site.
- Sem Supabase configurado, só `/entrar` abre, com um aviso, em vez de quebrar.
- Erros do Supabase são traduzidos para português; textos técnicos não aparecem na tela.
- Lição do cogna-fin: a migration já dá `GRANT` ao papel `authenticated`.

## Consequências

- Dependências novas: `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `vitest`.
- O Supabase precisa conhecer as URLs do site (Authentication → URL Configuration), na etapa 2b.
