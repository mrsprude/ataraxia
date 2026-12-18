# Ataraxia

**Planejamento e foco sem ruído.** Um app para organizar os estudos: o que estudar, quando estudar,
o que revisar e com que frequência.

<!-- SITE: quando quiser divulgar, coloque aqui o endereço publicado, assim:
**[Abrir o app](https://endereco-do-app)**
-->

<!-- CAPTURAS: salve as imagens em docs/imagens/ e tire esta marcação de comentário.
Use uma conta de demonstração, sem dados pessoais e sem mostrar o link da agenda.

| Início | Modo foco |
|---|---|
| ![Tela Início com o resumo do dia](docs/imagens/inicio.png) | ![Tela do modo foco com o relógio](docs/imagens/foco.png) |

| Planejamento semanal | Revisões |
|---|---|
| ![Semana com os blocos de estudo](docs/imagens/planejamento.png) | ![Lista de revisões para hoje](docs/imagens/revisoes.png) |
-->

## O que o app faz

- **Planos de estudo:** faculdade, idiomas, cursos online, com aulas, módulos e progresso.
- **Planejamento semanal:** quanto e o que estudar em cada dia da semana.
- **Registro de estudo:** tempo, aula e nota, com um clique nos blocos planejados para hoje.
- **Modo foco:** cronômetro livre ou Pomodoro. Ao terminar, o registro já vem preenchido.
- **Revisões espaçadas:** 1, 7 e 30 dias depois. O que foi difícil volta para o começo.
- **Frequência:** dias seguidos, recorde, calendário do mês e planejado × estudado nas últimas 8 semanas.
- **Agenda:** link `.ics` para ver os blocos e as revisões no Google Agenda ou no iCloud.
- **Instalável:** abre como aplicativo no celular e no computador (PWA).

## Tecnologias

| Parte | Tecnologia |
|---|---|
| Interface | Next.js 15, React 19, TypeScript (`strict`) |
| Funções de servidor | Python, só com a biblioteca padrão |
| Banco e login | Supabase (Postgres com Row Level Security) |
| Validação | Zod |
| Testes | Vitest e `unittest` |
| Hospedagem | Vercel |

O estilo é CSS próprio. Gráficos, calendário e ícones são componentes SVG feitos para o app, sem
biblioteca de interface.

## Arquitetura

```mermaid
flowchart LR
  app["Navegador ou app instalado"] -- "dados da pessoa" --> db[("Supabase: login e Postgres com RLS")]
  app --> next["Next.js na Vercel"]
  app -- "frequência + token" --> py["Funções Python na Vercel"]
  next --> db
  py --> db
  agenda["Google Agenda / iCloud"] -- "link .ics secreto" --> py
```

O código segue a Clean Architecture: as dependências apontam para o domínio, que não conhece
Next.js nem Supabase.

```text
src/
  domain/          regras puras: semana, revisões, foco, contratos dos repositórios
  application/     casos de uso, um por arquivo, com validação Zod
  infrastructure/  Supabase, API Python e recursos do navegador
  presentation/    telas e componentes
  app/             rotas do Next.js
api/               funções Python da Vercel (camada fina)
backend/           domínio, casos de uso e acesso ao banco em Python
supabase/          migrations SQL
tests/             testes do Python
docs/              decisões, diagramas e fluxos
```

### Decisões que valem a leitura

- **[Agenda sem login](docs/adr/0010-agenda-ics.md):** o Google e o iCloud não se autenticam, então um
  código secreto e uma função restrita no banco liberam só os dados do dono do link.
- **[Folga não quebra a frequência](docs/adr/0007-frequencia-no-python.md):** um dia sem nada planejado
  não zera a sequência.
- **[O tempo do foco](docs/adr/0011-modo-foco.md):** calculado pelo horário de início, continua certo
  com a página fechada. Um Pomodoro esquecido não vira horas de estudo.
- **[Cores dos planos](docs/adr/0004-planos-e-cores.md):** paleta validada para daltonismo, e o nome do
  plano sempre acompanha a cor.

Todas as decisões estão em [docs/adr](docs/adr). Há também os diagramas de
[camadas](docs/arquitetura/camadas.md), [containers](docs/arquitetura/containers.md) e
[modelo de dados](docs/arquitetura/modelo-de-dados.md), e os [fluxos de uso](docs/bpmn).

## Segurança e privacidade

- Cada pessoa só acessa os próprios dados: a regra fica no banco (RLS), não só na tela.
- O app usa apenas a chave pública do Supabase. Nenhuma chave de administrador é necessária.
- O service worker não guarda dados de estudo no aparelho.
- O link da agenda é opcional e pode ser trocado ou desativado a qualquer momento.

## Como rodar

Você precisa de Node.js, Python 3 e um projeto no [Supabase](https://supabase.com).

1. Baixe o projeto e instale as dependências:

   ```bash
   git clone https://github.com/mrsprude/ataraxia.git
   cd ataraxia
   npm install
   ```

2. No Supabase, abra o **SQL Editor** e rode os arquivos de [supabase/migrations](supabase/migrations),
   em ordem, do `001` ao `006`.
3. Ainda no Supabase, em **Authentication → URL Configuration**, use `http://localhost:3000` como
   **Site URL** e inclua `http://localhost:3000/**` em **Redirect URLs**.
4. Copie `.env.example` para `.env.local` e preencha com a URL do projeto e a *Publishable key*. As
   duas variáveis `NEXT_PUBLIC_` e as duas sem prefixo recebem os mesmos valores. Nunca use a
   *Secret key*.
5. Inicie os dois servidores, cada um em um terminal:

   ```bash
   npm run dev
   ```

   ```bash
   python3 dev_api.py
   ```

6. Abra http://localhost:3000.

Para publicar na Vercel, importe o repositório e cadastre `NEXT_PUBLIC_SUPABASE_URL` e
`NEXT_PUBLIC_SUPABASE_ANON_KEY`. Inclua também o endereço publicado nas **Redirect URLs** do Supabase.

## Testes

```bash
npm run lint                          # tipos do TypeScript
npm test                              # regras, casos de uso e repositórios
python3 -m unittest discover tests    # funções Python
```

## Andamento

As etapas e os próximos passos estão em [docs/plano.md](docs/plano.md).
