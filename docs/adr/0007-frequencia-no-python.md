# 0007 — Frequência calculada na função Python, com "folga não quebra"

- **Status:** aceita
- **Data:** 2026-12-16

## Decisão

- A frequência é calculada em `api/frequencia.py` (handler fino) → `backend/application/gerar_frequencia.py`
  → `backend/domain/frequencia.py`, só com a biblioteca padrão. O front chama `GET /api/frequencia?mes=AAAA-MM`
  com o token da pessoa; a função repassa o token ao Supabase (PostgREST), então a RLS continua valendo.
- **Regra escolhida pela usuária: folga não quebra.**
  - dia com estudo soma 1;
  - dia sem estudo e sem nada planejado na semana-modelo é folga (não soma nem quebra);
  - dia sem estudo com algo planejado quebra;
  - hoje não quebra enquanto o dia não acabou;
  - semana-modelo vazia → todo dia sem estudo quebra (senão a sequência nunca zeraria).
- Limitação aceita: a regra usa a semana-modelo **atual** para todo o passado (não há histórico
  das versões da semana). Mudar a semana pode mudar o recorde calculado.
- "Hoje" no Python é UTC-3 fixo (Brasília não tem horário de verão desde 2019), para não depender
  do banco de fusos do servidor.
- Calendário: escala de **um só tom** (violeta) com 4 níveis fixos (1–29 min, 30–59, 1h–1h59, 2h+).
  Os minutos vão escritos em cada dia; tom monótono conferido com o validador (claro e escuro);
  texto dentro de cada tom com contraste ≥ 4,7:1. O tom mais fraco fica perto do fundo (aceito em
  escala de intensidade: o número escrito e a borda resolvem).
- Gráfico semanal: uma série (estudado) em colunas + traço tracejado do planejado, com tabela
  "Ver em tabela" e dica ao passar o mouse.
- Se a função Python falhar, só o card de ritmo mostra o erro; o resto do Início funciona.

## Consequências

- No computador, os dois servidores precisam rodar (`npm run dev` e `python3 dev_api.py`).
- `dev_api.py` agora "transforma" o roteador no handler da função (para os métodos auxiliares dela funcionarem).
