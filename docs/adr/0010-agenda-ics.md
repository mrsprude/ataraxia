# 0010 — Agenda por link .ics secreto

- **Status:** aceita
- **Data:** 2026-12-18

## Contexto

O Google Agenda e o iCloud assinam um endereço e o abrem de tempos em tempos, **sem login**. Então a
função não recebe o token da pessoa, e a RLS sozinha não libera os dados.

## Decisão

- Cada pessoa pode ativar um link com um **código secreto** de 64 caracteres, sorteado pelo banco.
- A função `agenda_por_codigo` (SECURITY DEFINER) recebe o código e devolve só os dados do dono dele.
  Assim não é preciso usar a Secret key. A tabela `agendas` continua fechada para quem não fez login.
- `api/agenda.py` monta o `.ics` e não registra a requisição, porque o endereço contém o código.
- Vão para a agenda: blocos **com horário** de planos ativos (repetidos toda semana, a partir do dia
  em que o bloco foi criado) e revisões pendentes (dia inteiro; as atrasadas aparecem em hoje).
- Trocar o link apaga o código antigo antes de criar o novo.
- Alternativa descartada por enquanto: integração com login do Google (OAuth). Exige cadastro e
  aprovação no Google e não atende o iCloud.

## Consequências

- Só de ida: mudanças feitas na agenda não voltam para o Ataraxia.
- A atualização depende do aplicativo; no Google pode levar várias horas.
- Quem tiver o link vê nomes de planos, notas dos blocos e títulos das revisões. O código também pode
  aparecer nos logs de acesso da Vercel, visíveis só para quem administra o projeto.
- A repetição semanal não distingue semanas passadas: mudar um bloco muda também o passado na agenda.
