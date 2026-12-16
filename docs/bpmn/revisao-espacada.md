# Revisão espaçada

```mermaid
flowchart TD
  A([Registrar estudo]) --> B{Agendar revisões?}
  B -- não --> Z([Fim])
  B -- sim --> C{Tem aula?}
  C -- sim --> D{A aula já tem revisão pendente?}
  D -- sim --> Z
  D -- não --> E[(1ª revisão: dia seguinte ao estudo, nunca no passado)]
  C -- não --> F{Assunto escrito?}
  F -- não --> G[Erro: escreva o assunto] --> A
  F -- sim --> E
  E --> H([Aparece em Revisões no dia])
  H --> I{Resposta}
  I -- Revisei --> J{Era a 3ª?}
  J -- sim --> K([Série concluída])
  J -- não --> L[(Próximo degrau: +7 ou +30 dias)] --> H
  I -- Difícil --> M[(Volta à 1ª, amanhã)] --> H
  I -- Adiar --> N[(Mesma revisão, amanhã)] --> H
```
