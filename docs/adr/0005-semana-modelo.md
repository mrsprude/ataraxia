# 0005 — Planejamento como semana-modelo

- **Status:** aceita
- **Data:** 2026-12-16

## Decisão

- O planejamento é uma **semana-modelo** que se repete: blocos por dia da semana (0 = segunda …
  6 = domingo), sem datas. Exceções para uma semana específica ficam para depois, se fizerem falta.
- Bloco = plano + duração (5 a 720 min) + horário de início **opcional** + nota opcional
  ("o que estudar"). Sem horário, o bloco conta nas metas mas não vai para a agenda (etapa 9).
- Horários que se cruzam no mesmo dia geram só um **aviso** (o bloco salva assim mesmo).
- "Copiar dia" repete os blocos de um dia em outros, apagando antes os blocos dos destinos
  (padrão) ou só acrescentando. São duas chamadas ao banco, não uma transação: se a segunda
  falhar, o destino fica vazio e a pessoa copia de novo.
- Só planos **ativos** aparecem para blocos novos; blocos de planos pausados continuam na
  semana, com aviso. Excluir um plano apaga os blocos dele (`on delete cascade`).
- "Hoje" é calculado no fuso `America/Sao_Paulo`.
- Primeiro gráfico do app: barras horizontais em SVG próprio (`presentation/graficos`), com
  nome e valor escritos em texto em cada barra (a cor nunca identifica sozinha).

## Consequências

- Migration `003_planejamento.sql` (tabela `blocos_estudo`, RLS por `user_id`, bloco só aponta
  para plano da própria pessoa).
