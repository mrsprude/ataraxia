# 0009 — App instalável (PWA)

- **Status:** aceita
- **Data:** 2026-12-18

## Decisão

- O Ataraxia é um PWA: instala pelo navegador, sem loja de apps e sem dependência nova.
- **Manifesto** em `src/app/manifest.ts`: nome, ícones, cores e abertura em `/inicio`, em tela cheia.
- **Service worker** mínimo em `public/sw.js`: não guarda dados de estudo. Só a abertura de páginas
  passa por ele; sem internet, mostra o aviso "Sem conexão".
- **Ícones** desenhados por `scripts/gerar_icones.py` (só biblioteca padrão), com as letras na área
  segura para o recorte do Android. Mudou a cor do logo: rodar o script de novo.
- **Botão "Instalar app"** no menu, só quando o navegador dispara `beforeinstallprompt` (Chrome e
  Edge). No iPhone a instalação é pelo Safari, como explica o guia de primeiro acesso.
- O `globals.css` reserva o espaço do entalhe com `env(safe-area-inset-*)`.

## Consequências

- O app precisa de internet para funcionar.
- A instalação exige HTTPS (o site na Vercel) ou `localhost`.
- O middleware deixa `manifest.webmanifest`, `sw.js` e as imagens abrirem sem login.
