# Camadas

```mermaid
flowchart LR
  subgraph Front["Front (Next.js)"]
    app["src/app (rotas: entrar, boas-vindas, nova-senha, auth/*, (app)/*, planos/[id])"] --> pres["src/presentation (telas, menu, guia, planos, ícones)"]
    pres --> appl["src/application (conta, guia, planos e aulas)"]
    appl --> dom["src/domain (perfil, plano, contratos)"]
    infra["src/infrastructure (Supabase: servicoConta, perfilRepository, planoRepository, middleware)"] --> dom
    pres --> infra
  end
  subgraph Back["Funções Python (api/)"]
    api["api/saude.py"] --> bdom["backend/domain/saude.py"]
  end
  pres -. "/api/*" .-> api
  db[("Supabase: auth, perfis, planos, aulas")]
  infra --> db
```
