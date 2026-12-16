# 0008 — Revisões espaçadas (1, 7 e 30 dias)

- **Status:** aceita
- **Data:** 2026-12-16

## Decisão

- Cada linha da tabela `revisoes` é **uma revisão marcada para um dia** (degrau 1, 2 ou 3).
  Responder uma revisão marca a linha como feita e cria a próxima:
  - **Revisei:** sobe um degrau. Espera antes de cada degrau: 1ª = 1 dia após o estudo,
    2ª = 7 dias após a 1ª, 3ª = 30 dias após a 2ª. A 3ª feita encerra a série.
  - **Difícil:** volta para o degrau 1, amanhã.
  - **Adiar:** muda a data para amanhã (sem mexer no degrau).
  - As datas contam a partir do dia em que a revisão foi **feita** (não da data prevista).
- Origem: ao registrar um estudo, "Agendar revisões" vem ligado quando há aula. Sem aula, a
  pessoa pode ligar e escrever o assunto (se deixar em branco, usa a nota do estudo).
- Sem duplicar: uma aula que já tem revisão pendente não ganha outra série.
- Estudo registrado com atraso: a 1ª revisão vai para hoje, nunca para o passado.
- Revisão avulsa: plano + aula ou assunto + data (hoje ou depois).
- Estudos registrados antes desta etapa **não** ganham revisões sozinhos.
- Responder = duas gravações (marcar + criar a próxima), não uma transação. Se a segunda falhar,
  a pessoa cria uma revisão avulsa.

## Consequências

- Migration `005_revisoes.sql` (RLS; aula precisa ser do mesmo plano; `aula_id` ou `assunto`
  obrigatório; feita ⇔ tem resultado). Aula ou plano apagado leva as revisões junto.
