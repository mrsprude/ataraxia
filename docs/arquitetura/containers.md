# Containers

Container = cada parte que roda separada (aqui: navegador, Vercel e Supabase).

```mermaid
flowchart LR
  pessoa([Pessoa]) --> app
  subgraph Aparelho["Celular ou computador"]
    app["Ataraxia no navegador ou instalado (PWA)"]
    sw["Service worker (public/sw.js): só o aviso 'Sem conexão'"]
    app -- "abrir página" --> sw
  end
  subgraph Vercel
    next["Next.js: páginas, login, manifesto e ícones"]
    py["Funções Python: /api/frequencia, /api/agenda, /api/saude"]
  end
  subgraph Supabase
    auth["Login (email e senha)"]
    db[("Postgres com RLS")]
  end
  sw --> next
  app -- "planos, semana, sessões, revisões" --> db
  app --> auth
  app -- "GET /api/frequencia + token" --> py
  next -- "sessão e perfil" --> auth
  next --> db
  py -- "token da pessoa" --> db
  agenda["Google Agenda / iCloud"] -- "link .ics com código secreto" --> py
  py -- "agenda_por_codigo (sem login)" --> db
```
