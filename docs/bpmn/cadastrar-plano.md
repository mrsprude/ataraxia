# Cadastrar plano de estudo

```mermaid
flowchart TD
  A([Planos de estudo]) --> B[Novo plano]
  B --> C[Nome, tipo, cor, link, descrição]
  C --> D{Válido?}
  D -- não --> C
  D -- sim --> E[(Grava em planos)]
  E --> F[Abre o plano]
  F --> G[Cola a lista de aulas<br/>linha = aula, linha com ':' = módulo]
  G --> H[(Grava em aulas, no fim da lista)]
  H --> I[Marca aulas concluídas]
  I --> J[Progresso: feitas / total]
  F -. opcional .-> K[Editar, pausar, concluir ou excluir]
```
