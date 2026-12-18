# Camadas

```mermaid
flowchart LR
  subgraph Front["Front (Next.js)"]
    app["src/app (rotas: entrar, boas-vindas, nova-senha, auth/*, (app)/*, planos/[id], planejamento, revisoes, agenda, foco)"] --> pres["src/presentation (telas, menu, guia, planos, planejamento, início, registrar estudo, revisões, agenda, foco, gráficos SVG, ícones)"]
    pres --> appl["src/application (conta, guia, planos, aulas, blocos da semana, sessões, revisões, agenda, iniciar foco)"]
    appl --> dom["src/domain (perfil, plano, semana, sessão, frequência, revisão, agenda, foco, contratos)"]
    infra["src/infrastructure (Supabase: repositórios e middleware; api/frequenciaApi; navegador: foco guardado e som)"] --> dom
    pres --> infra
  end
  subgraph Back["Funções Python (api/ → backend/)"]
    api["api/frequencia.py, api/agenda.py, api/saude.py (handlers finos)"] --> bapp["backend/application (gerar_frequencia.py, gerar_agenda.py)"]
    bapp --> bdom["backend/domain (frequencia.py; agenda.py: formato .ics)"]
    binfra["backend/infrastructure (supabase_repo.py, agenda_repo.py)"] --> bdom
    api --> binfra
  end
  infra -- "GET /api/frequencia + token" --> api
  db[("Supabase: auth, perfis, planos, aulas, blocos_estudo, sessoes_estudo, revisoes, agendas")]
  infra --> db
  binfra -- "token da pessoa (RLS)" --> db
  binfra -- "agenda: código secreto" --> db
```
