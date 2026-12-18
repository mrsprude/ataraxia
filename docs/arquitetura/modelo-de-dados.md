# Modelo de dados

```mermaid
erDiagram
  AUTH_USERS ||--|| PERFIS : "tem"
  AUTH_USERS ||--o{ PLANOS : "tem"
  PLANOS ||--o{ AULAS : "tem"
  PLANOS ||--o{ BLOCOS_ESTUDO : "aparece em"
  PLANOS ||--o{ SESSOES_ESTUDO : "estudado em"
  AULAS |o--o{ SESSOES_ESTUDO : "opcional"
  PLANOS ||--o{ REVISOES : "tem"
  AULAS |o--o{ REVISOES : "opcional"
  SESSOES_ESTUDO |o--o{ REVISOES : "originou"
  PERFIS {
    uuid user_id PK "= auth.users.id"
    text nome "opcional, até 60"
    timestamptz guia_concluido_em "null = ver o guia"
    timestamptz criado_em
  }
  PLANOS {
    uuid id PK
    uuid user_id FK
    text nome "1 a 80"
    text tipo "faculdade | idioma | curso_online | outro"
    smallint cor "1 a 6 (--serie-N)"
    text link "opcional, http(s)"
    text descricao "opcional, até 500"
    text situacao "ativo | pausado | concluido"
    timestamptz criado_em
  }
  AULAS {
    uuid id PK
    uuid user_id FK
    uuid plano_id FK "on delete cascade"
    text titulo "1 a 200"
    text modulo "opcional, agrupa na tela"
    int ordem
    timestamptz concluida_em "null = não concluída"
  }
  BLOCOS_ESTUDO {
    uuid id PK
    uuid user_id FK
    uuid plano_id FK "on delete cascade"
    smallint dia_semana "0 = segunda … 6 = domingo"
    smallint minutos "5 a 720"
    time inicio "opcional (agenda)"
    text nota "opcional, até 120"
  }
  SESSOES_ESTUDO {
    uuid id PK
    uuid user_id FK
    uuid plano_id FK "on delete cascade"
    uuid aula_id FK "opcional, on delete set null"
    date data "dia em Brasília, não futuro"
    smallint minutos "1 a 720"
    text nota "opcional, até 200"
  }
  REVISOES {
    uuid id PK
    uuid user_id FK
    uuid plano_id FK "on delete cascade"
    uuid aula_id FK "opcional, on delete cascade"
    text assunto "quando não há aula"
    uuid sessao_id FK "opcional, on delete set null"
    smallint degrau "1, 2 ou 3"
    date data_prevista
    timestamptz feita_em "null = pendente"
    text resultado "revisei | dificil"
  }
  AGENDAS {
    uuid user_id PK "um link por pessoa"
    text codigo "secreto, 64 caracteres, sorteado pelo banco"
    timestamptz criado_em
  }
```

Toda tabela com `user_id` e RLS `user_id = auth.uid()`.

A função `agenda_por_codigo(codigo)` lê sem login (para o `.ics`) e devolve só os blocos com horário
de planos ativos e as revisões pendentes do dono do código (ADR 0010).
