# 0002 — Estilo visual branco e violeta

- **Status:** aceita
- **Data:** 2026-12-16

## Decisão

- Paleta calma, pensada para estudo: fundo e cards brancos `#ffffff`, tons de apoio lilás
  (`--soft` `#f5f3fd`, bordas `#ebe8f5`), texto roxo-escuro `#221c3d`, cor principal violeta
  `#5146c2`, faixa de destaque lilás `#f1edfd`. Versão escura em roxo-escuro (`#16131f`).
  Tokens em `:root` no `globals.css`.
- Revisão (16/12/2026): a primeira versão usava fundo e destaque azuis; a usuária preferiu
  fundo branco e violeta no lugar do azul.
- Fontes Inter (texto) e Fraunces (títulos e números), via `next/font/google`.
- Cards com raio de 16 px e sombra suave, botão principal em pílula, campos com anel de foco,
  etiquetas, tabelas com hover; transições curtas, desligadas para quem pede menos movimento.
- Menu lateral com logo "at" (degradê violeta → violeta claro), nome, subtítulo e ícones SVG próprios
  (`src/presentation/Icone.tsx`). Sem lucide-react, para não ter dependência nova.
- Sem Tailwind.

## Consequências

- Contrastes conferidos: texto secundário ≥ 5,4:1 em todos os fundos claros e ≥ 6,6:1 no escuro;
  branco sobre o violeta 7:1; texto principal 16:1.
- Cores dos gráficos (`--serie-N`) ainda não existem: serão escolhidas e validadas para daltonismo
  neste fundo na etapa da Home.
