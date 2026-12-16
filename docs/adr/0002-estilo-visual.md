# 0002 — Estilo visual azul e violeta

- **Status:** aceita
- **Data:** 2026-12-16

## Decisão

- Paleta fria, pensada para estudo: fundo azul-névoa `#f5f6fb`, cards brancos, texto azul-marinho
  `#1c2140`, cor principal violeta-índigo `#5146c2`, faixa de destaque azul suave `#e7edfc`.
  Versão escura combinando. Tokens em `:root` no `globals.css`.
- Fontes Inter (texto) e Fraunces (títulos e números), via `next/font/google`.
- Cards com raio de 16 px e sombra suave, botão principal em pílula, campos com anel de foco,
  etiquetas, tabelas com hover; transições curtas, desligadas para quem pede menos movimento.
- Menu lateral com logo "at" (degradê violeta→azul), nome, subtítulo e ícones SVG próprios
  (`src/presentation/Icone.tsx`). Sem lucide-react, para não ter dependência nova.
- Sem Tailwind.

## Consequências

- Contrastes: texto secundário ≥ 5,5:1 no fundo; branco sobre a cor principal ≥ 7:1.
- Cores dos gráficos (`--serie-N`) ainda não existem: serão escolhidas e validadas para daltonismo
  neste fundo na etapa da Home.
