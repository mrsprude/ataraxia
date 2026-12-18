# Modo foco

```mermaid
flowchart TD
  A([Menu Foco ou botão Focar]) --> B{Já há foco guardado?}
  B -- sim --> D
  B -- não --> C[Escolher plano, modo e tempos] --> D[Contar o foco]
  D -- Pausar --> P[Parado] -- Continuar --> D
  P -- Descartar --> X([Nada é registrado])
  D -- "Pomodoro: fim do foco" --> E[Som e espera a pessoa] -- Começar pausa --> F[Contar a pausa]
  F -- Voltar ao foco --> D
  D -- Terminar --> G{Pelo menos 1 minuto?}
  E -- Terminar --> G
  F -- Terminar --> G
  P -- Terminar --> G
  G -- não --> P
  G -- sim --> H[Registrar estudo, já preenchido]
  H -- Cancelar --> P
  H -- Registrar --> I[(Sessão de estudo)] --> J([Foco guardado é apagado])
```
