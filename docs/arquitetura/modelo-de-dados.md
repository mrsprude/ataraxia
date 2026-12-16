# Modelo de dados

```mermaid
erDiagram
  AUTH_USERS ||--|| PERFIS : "tem"
  PERFIS {
    uuid user_id PK "= auth.users.id"
    text nome "opcional, até 60"
    timestamptz guia_concluido_em "null = ver o guia"
    timestamptz criado_em
  }
```

Planejado: planos de estudo, itens (aulas/módulos), planejamento semanal, sessões de estudo, revisões.
Toda tabela com `user_id` e RLS `user_id = auth.uid()`.
