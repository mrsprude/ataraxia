# Camadas

```mermaid
flowchart LR
  subgraph Front["Front (Next.js)"]
    app["src/app (rotas: entrar, boas-vindas, nova-senha, auth/*, (app)/*, planos/[id], planejamento)"] --> pres["src/presentation (telas, menu, guia, planos, planejamento, gráficos SVG, ícones)"]
    pres --> appl["src/application (conta, guia, planos, aulas, blocos da semana)"]
    appl --> dom["src/domain (perfil, plano, semana, contratos)"]
    infra["src/infrastructure (Supabase: servicoConta, perfilRepository, planoRepository, blocoRepository, middleware)"] --> dom
    pres --> infra
  end
  subgraph Back["Funções Python (api/)"]
    api["api/saude.py"] --> bdom["backend/domain/saude.py"]
  end
  pres -. "/api/*" .-> api
  db[("Supabase: auth, perfis, planos, aulas, blocos_estudo")]
  infra --> db
```
