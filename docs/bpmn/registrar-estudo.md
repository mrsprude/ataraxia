# Registrar estudo

```mermaid
flowchart TD
  A([Início ou página do plano]) --> B{Por onde?}
  B -- "Feito num bloco de hoje" --> C[Janela já com plano e duração do bloco]
  B -- "Registrar estudo" --> D[Janela em branco, data = hoje]
  C --> E[Plano, dia, minutos, aula opcional, nota]
  D --> E
  E --> F{Válido? data não futura, até 1 ano}
  F -- não --> E
  F -- sim --> G[(Grava em sessoes_estudo)]
  G --> H{Aula escolhida e 'marcar como concluída'?}
  H -- sim --> I[(Marca a aula)]
  H -- não --> J[Atualiza Início]
  I --> J
  J --> K[Blocos de hoje: minutos do plano pagam os blocos → ✓ Feito]
```
