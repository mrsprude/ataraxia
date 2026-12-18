# Agenda (.ics)

```mermaid
flowchart TD
  subgraph Pessoa
    A([Abrir Agenda]) --> B[Ativar agenda] --> C[Copiar o link] --> D[Assinar no Google ou no iCloud]
    T[Gerar novo link] --> C
    X[Desativar] --> Y([Link para de funcionar])
  end
  subgraph Aplicativo["Google Agenda / iCloud"]
    D --> E([De tempos em tempos]) --> F[Abrir o link]
    K[Atualizar os eventos]
  end
  subgraph Ataraxia
    F --> G{Código existe?}
    G -- não --> H([404: não encontrada])
    G -- sim --> I[Buscar blocos com horário e revisões pendentes] --> J[Montar o .ics]
  end
  J --> K --> E
```
