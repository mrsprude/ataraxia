# Primeiro acesso

```mermaid
flowchart TD
  A([Abre o app]) --> B{Logada?}
  B -- não --> C[/entrar/]
  C --> D{Tem conta?}
  D -- não --> E[Criar conta] --> F[Recebe email de confirmação] --> G[Abre o link<br/>/auth/callback]
  D -- sim --> H[Entrar com email e senha]
  C -. esqueceu a senha .-> R[Recebe link] --> S[/nova-senha/] --> I
  G --> I{Guia concluído?}
  H --> I
  B -- sim --> I
  I -- não --> J[/boas-vindas: nome → como funciona → instalar/]
  J -- Começar ou Pular --> K[Grava guia_concluido_em]
  K --> L([Início])
  I -- sim --> L
```
