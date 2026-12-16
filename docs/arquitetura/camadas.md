# Camadas

```mermaid
flowchart LR
  subgraph Front["Front (Next.js)"]
    app["src/app (rotas)"] --> pres["src/presentation (telas, menu, ícones)"]
    pres --> appl["src/application (planejado)"]
    appl --> dom["src/domain (planejado)"]
    infra["src/infrastructure (planejado: Supabase)"] --> dom
  end
  subgraph Back["Funções Python (api/)"]
    api["api/saude.py"] --> bdom["backend/domain/saude.py"]
  end
  pres -. "/api/*" .-> api
  db[("Supabase (planejado)")]
  infra -.-> db
```
