# 0001 — Stack: Next.js + funções Python + Supabase na Vercel

- **Status:** aceita
- **Data:** 2026-12-16

## Contexto

A usuária quer um app web para acompanhar os estudos, instalável no celular, com login por email.
Já conhece essa combinação pelo cogna-fin.

## Decisão

- Next.js 15 + React 19 + TypeScript `strict` no front.
- Funções Python (só biblioteca padrão) em `api/` para cálculos (frequência, revisões, `.ics`).
- Supabase para banco Postgres e login; RLS por `user_id` (um espaço por usuário, sem convites).
- Vercel para hospedar.

## Consequências

- Nada de chave secreta no projeto: a função Python usa o token de quem está logado.
- Sincronização com agendas começa por um link `.ics` (só ida). Ida e volta exigiria OAuth com o
  Google e guardar uma chave secreta; fica para depois, se fizer falta.
