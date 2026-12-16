# 0004 — Planos de estudo com aulas e cores validadas para daltonismo

- **Status:** aceita
- **Data:** 2026-12-16

## Decisão

- Dois níveis: **plano → aulas**. O módulo é um campo de texto opcional da aula (não uma tabela),
  porque só serve para agrupar na tela. As aulas seguidas do mesmo módulo formam um grupo.
- Cadastro de aulas por **texto colado**: cada linha vira uma aula; uma linha terminada em ":" vira
  o módulo das linhas seguintes; marcadores ("-", "•", "1.") são removidos. Até 300 por vez.
- Plano tem tipo (Faculdade, Idioma, Curso online, Outro), situação (ativo, pausado, concluído),
  link opcional (só `http(s)://`) e uma **cor de 1 a 6**.
- Paleta das cores (`--serie-1..6`), conferida com o validador da skill de visualização
  (OKLab, simulação de daltonismo protan/deutan/tritan):

  | # | Nome | Claro | Escuro |
  |---|------|-------|--------|
  | 1 | Violeta | `#6a4ce2` | `#9887ef` |
  | 2 | Laranja | `#f47230` | `#e76624` |
  | 3 | Água | `#00b894` | `#00a888` |
  | 4 | Amarelo | `#f2a600` | `#d28e05` |
  | 5 | Magenta | `#ee7fac` | `#e24d8b` |
  | 6 | Verde | `#008a17` | `#0aac23` |

  Claro (fundo `#ffffff`): pares vizinhos com ΔE daltonismo ≥ 11,8 e visão normal ≥ 20,5. Escuro
  (fundos `#16131f` e `#1e1a2b`): ΔE ≥ 10,1 e ≥ 21,1, contraste ≥ 3:1. No claro, laranja, água,
  amarelo e magenta ficam abaixo de 3:1 contra o branco.
- Por isso a regra: **a cor nunca aparece sozinha**. O nome do plano vai sempre escrito ao lado
  (cards, título, calendário e gráficos futuros), e texto nunca usa a cor da série.
- A cor sugerida para um plano novo é a menos usada; com mais de 6 planos, as cores se repetem
  (o nome escrito resolve a identificação).

## Consequências

- Migration `002_planos.sql` com RLS por `user_id`; a aula só pode ser criada num plano da própria pessoa.
- Excluir um plano apaga as aulas dele (`on delete cascade`), com confirmação na tela.
