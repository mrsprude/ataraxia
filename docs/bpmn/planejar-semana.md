# Planejar a semana

```mermaid
flowchart TD
  A([Planejamento]) --> B{Tem plano ativo?}
  B -- não --> C[Ir para Planos de estudo]
  B -- sim --> D[+ Adicionar num dia]
  D --> E[Plano, duração, horário opcional, o que estudar]
  E --> F{Válido?}
  F -- não --> E
  F -- sim --> G[(Grava em blocos_estudo)]
  G --> H{Horário cruza com outro bloco?}
  H -- sim --> I[Mostra aviso no bloco]
  H -- não --> J[Totais e gráfico atualizados]
  I --> J
  J -. opcional .-> K[Copiar dia para outros dias]
  K --> L{Apagar o que existe nos destinos?}
  L -- sim --> M[(Apaga blocos dos destinos)] --> N[(Grava as cópias)]
  L -- não --> N
```
