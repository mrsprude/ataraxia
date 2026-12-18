# Plano do Ataraxia

| # | Etapa | Status |
|---|-------|--------|
| 1 | Base: Next.js, função Python, estilo branco e violeta, menu lateral, páginas vazias | concluída |
| 2a | Acesso no código: entrar, criar conta, esqueci a senha, sair, guia de primeiro acesso, migration 001 | concluída |
| 2b | Contas: Supabase (migration 001 + URLs), GitHub público `mrsprude/ataraxia`, Vercel (variáveis + deploy) | concluída |
| 3 | Planos de estudo (Faculdade, Inglês, Pythonando…) com aulas, módulos, progresso e cores validadas | concluída |
| 4 | Planejamento semanal: semana-modelo com blocos por dia, copiar dia, totais e gráfico por plano | concluída |
| 5 | Registro de estudo: sessões com aula opcional, "Feito" nos blocos de hoje, estudos recentes | concluída |
| 6 | Home: calendário do mês, frequência (folga não quebra) e recorde, calculados na função Python; gráfico das 8 semanas | concluída |
| 7 | Revisões espaçadas (1, 7, 30 dias) agendadas ao registrar estudo; Revisei, Difícil, Adiar; avulsas | concluída |
| 8 | App instalável (PWA): ícones, manifesto, service worker, botão "Instalar app", ajustes de celular | concluída (aguardando validação no celular) |
| 9 | Agendas: link `.ics` secreto para Google Agenda e iCloud (blocos com horário e revisões); ativar, trocar e desativar | concluída (aguardando assinatura no Google ou iCloud) |
| 10 | Modo foco: cronômetro livre e Pomodoro; ao terminar abre o registro preenchido; botão "Focar" no Início | concluída (aguardando validação) |

## Observações

- `npm audit` aponta falhas no PostCSS usado internamente pelo Next.js 15 (só no build, não no site).
  A correção exige Next.js 16, fora da stack decidida; reavaliar quando houver atualização do 15.
- Na Vercel só existem `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Ao criar ou mudar
  uma variável `NEXT_PUBLIC_*`, é preciso **Redeploy** (ela entra no site na hora do build).
- O `.env.example` vai para o GitHub público: deve ficar sempre em branco.
