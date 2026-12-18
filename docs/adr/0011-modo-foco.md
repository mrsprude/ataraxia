# 0011 — Modo foco no navegador

- **Status:** aceita
- **Data:** 2026-12-18

## Decisão

- Dois modos: **livre** (conta até terminar) e **Pomodoro** (25/5, pausa longa de 15 a cada 4 focos;
  tempos ajustáveis).
- O tempo é calculado pelo **horário de início**, não somando segundos: continua certo com a página
  fechada ou o aparelho bloqueado.
- No Pomodoro a contagem **para no fim de cada fase** e espera a pessoa. Um foco esquecido nunca vira
  horas de estudo. O modo livre vai até 720 minutos, o limite de uma sessão.
- Terminar **não grava sozinho**: abre "Registrar estudo" preenchido. Cancelar mantém o tempo parado,
  para continuar ou descartar. O registro vale para o dia em que o foco começou.
- O andamento fica no `localStorage` (memória do navegador), separado por conta, só com o id do plano e
  os horários. Não há tabela nova.
- Som gerado pelo navegador (Web Audio) e tela acesa com a Wake Lock API, quando existirem.

## Consequências

- O foco em andamento não passa de um aparelho para outro.
- Com o celular bloqueado, o som pode não tocar.
- Limpar os dados do navegador apaga o foco em andamento (os estudos registrados ficam no banco).
