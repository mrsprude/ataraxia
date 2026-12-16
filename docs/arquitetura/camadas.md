# Camadas

```mermaid
flowchart LR
  subgraph Front["Front (Next.js)"]
    app["src/app (rotas: entrar, boas-vindas, nova-senha, auth/*, (app)/*, planos/[id], planejamento, revisoes)"] --> pres["src/presentation (telas, menu, guia, planos, planejamento, início, registrar estudo, revisões, gráficos SVG, ícones)"]
    pres --> appl["src/application (conta, guia, planos, aulas, blocos da semana, sessões, revisões)"]
    appl --> dom["src/domain (perfil, plano, semana, sessão, frequência, revisão, contratos)"]
    infra["src/infrastructure (Supabase: repositórios e middleware; api/frequenciaApi)"] --> dom
    pres --> infra
  end
  subgraph Back["Funções Python (api/ → backend/)"]
    api["api/frequencia.py, api/saude.py (handlers finos)"] --> bapp["backend/application/gerar_frequencia.py"]
    bapp --> bdom["backend/domain/frequencia.py (sequência, recorde, mês, semanas)"]
    binfra["backend/infrastructure/supabase_repo.py"] --> bdom
    api --> binfra
  end
  infra -- "GET /api/frequencia + token" --> api
  db[("Supabase: auth, perfis, planos, aulas, blocos_estudo, sessoes_estudo, revisoes")]
  infra --> db
  binfra -- "token da pessoa (RLS)" --> db
```
