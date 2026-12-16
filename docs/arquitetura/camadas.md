# Camadas

```mermaid
flowchart LR
  subgraph Front["Front (Next.js)"]
    app["src/app (rotas: entrar, boas-vindas, nova-senha, auth/*, (app)/*)"] --> pres["src/presentation (telas, menu, guia, ícones)"]
    pres --> appl["src/application (entrar, criarConta, recuperarSenha, definirNovaSenha, concluirGuia)"]
    appl --> dom["src/domain (perfil, contratos)"]
    infra["src/infrastructure (Supabase: servicoConta, perfilRepository, middleware)"] --> dom
    pres --> infra
  end
  subgraph Back["Funções Python (api/)"]
    api["api/saude.py"] --> bdom["backend/domain/saude.py"]
  end
  pres -. "/api/*" .-> api
  db[("Supabase: auth + perfis")]
  infra --> db
```
