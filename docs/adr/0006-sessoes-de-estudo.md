# 0006 — Sessões de estudo

- **Status:** aceita
- **Data:** 2026-12-16

## Decisão

- Cada estudo vira uma **sessão**: plano + data + minutos (1 a 720) + aula opcional + nota.
  É a base da frequência e do calendário (etapa 6) e das revisões (etapa 7).
- A data é o **dia no horário de Brasília** (`date`, sem hora). Não pode ser futura nem ter
  mais de um ano. "Hoje" é sempre calculado no fuso `America/Sao_Paulo`, também nos testes.
- Ao registrar com uma aula ainda não concluída, a opção "marcar como concluída" vem ligada.
  Apagar a sessão **não** desmarca a aula (são coisas diferentes: ter estudado e ter concluído).
- Aula apagada: a sessão continua, só perde o vínculo (`on delete set null`). Plano excluído:
  as sessões dele saem junto (`on delete cascade`).
- "Feito" nos blocos de hoje: os minutos estudados de cada plano "pagam" os blocos dele, na
  ordem do dia; um bloco está feito quando foi pago por inteiro. Assim não precisa ligar a
  sessão ao bloco (o bloco é da semana-modelo, a sessão é de um dia real).

## Consequências

- Migration `004_sessoes.sql` (tabela `sessoes_estudo`, RLS; a aula precisa ser do mesmo plano).
