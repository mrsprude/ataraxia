# Plano do Ataraxia

| # | Etapa | Status |
|---|-------|--------|
| 1 | Base: Next.js, função Python, estilo branco e violeta, menu lateral, páginas vazias | concluída |
| 2a | Acesso no código: entrar, criar conta, esqueci a senha, sair, guia de primeiro acesso, migration 001 | concluída (aguardando validação com o Supabase) |
| 2b | Contas: Supabase (migration + URLs), GitHub público `mrsprude/ataraxia`, Vercel | em andamento |
| 3 | Planos de estudo (Faculdade, Inglês, Pythonando…) com módulos/aulas | planejada |
| 4 | Planejamento semanal: tempo e planos por dia da semana | planejada |
| 5 | Registro de estudo ("estudei X por Y minutos") | planejada |
| 6 | Home: resumo do dia, calendário do mês, frequência e melhor frequência (gráficos validados para daltonismo) | planejada |
| 7 | Revisões espaçadas geradas a partir do que foi estudado | planejada |
| 8 | App instalável (PWA) no navegador e no celular | planejada |
| 9 | Agendas: link `.ics` para Google Agenda e iCloud | planejada |

## Observações

- `npm audit` aponta falhas no PostCSS usado internamente pelo Next.js 15 (só no build, não no site).
  A correção exige Next.js 16, fora da stack decidida; reavaliar quando houver atualização do 15.
