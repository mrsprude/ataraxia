# Calcular a frequência

```mermaid
flowchart TD
  A([Início abre]) --> B[Front pede GET /api/frequencia?mes=AAAA-MM<br/>com o token da pessoa]
  B --> C[api/frequencia.py]
  C --> D[(Supabase: sessoes_estudo e blocos_estudo<br/>com o mesmo token → RLS)]
  D --> E[Minutos por dia + planejado por dia da semana]
  E --> F{Para cada dia, de hoje para trás}
  F -- "estudou" --> G[+1 na sequência]
  F -- "sem estudo, nada planejado (folga) ou é hoje" --> H[Pula]
  F -- "sem estudo, havia plano" --> I[Para: sequência termina]
  G --> F
  H --> F
  I --> J[Sequência atual, recorde, mês, 8 semanas]
  J --> K[Cards, calendário e gráfico no Início]
```
