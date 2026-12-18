# Ataraxia — instruções para o Claude

App para acompanhar estudos: planos de estudo, planejamento semanal, registro do que foi estudado,
revisões e frequência. **Um espaço por usuário** (sem compartilhamento). Idioma: português do Brasil.
Subtítulo: "Planejamento e foco sem ruído". Logo: "at".

## Stack (decidida, não mudar)

- Frontend: Next.js 15 + React 19 + TypeScript (`strict: true`)
- Backend: funções Python em `api/` (Vercel Functions), só biblioteca padrão
- Banco e login: Supabase (Postgres, login por email e senha, RLS)
- Hospedagem: Vercel, ligada ao GitHub público `mrsprude/ataraxia` (portfólio: nada de dado pessoal no repositório)
  Site oficial: https://ataraxia-gold.vercel.app
  (na Vercel só existem `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`; mudou variável → Redeploy)
  (push no `main` = Production; push em outro branch = Preview)
- Migrations rodadas no Supabase: `001_perfis.sql`, `002_planos.sql`, `003_planejamento.sql`, `004_sessoes.sql`, `005_revisoes.sql`, `006_agendas.sql`.
- Agendas: link `.ics` assinável pelo Google Agenda e pelo iCloud (só do Ataraxia para a agenda; ADR 0010)

## Como rodar local (dois terminais, no WSL, em `/home/melli/ataraxia`)

```bash
npm run dev          # terminal 1: Next.js em http://localhost:3000
python3 dev_api.py   # terminal 2: funções Python em http://127.0.0.1:8000
```

O Next.js encaminha `/api/*` para o servidor Python local (o Início precisa dele para a frequência).
Depois de mudar arquivos em `api/` ou `backend/`, reiniciar o `python3 dev_api.py`. Não usar `vercel dev`.

## Testes e checagens

- TypeScript: `npm run lint` (roda `tsc --noEmit`)
- Python: `python3 -m unittest discover tests` (na raiz do projeto)
- TypeScript: `npm test` (Vitest; arquivos `*.test.ts` ao lado do código)
- Validação de entrada com Zod: um esquema por caso de uso em `src/application/`

## Segurança (obrigatório)

- **Nunca** pedir, ler ou usar a Secret key do Supabase (`sb_secret_...`) nem chave de administrador.
- Nunca colocar chaves no código, em commits ou em logs. Não abrir `.env` / `.env.local`.
- A função Python chama o Supabase com o token do usuário logado, para a RLS continuar valendo.
  Única exceção: `api/agenda.py` (o Google e o iCloud não fazem login) usa o código secreto e a função
  `agenda_por_codigo` do banco, que só devolve os dados do dono do código. Nunca registrar o código em logs.

## Regras de arquitetura

- Clean Architecture. Dependências apontam para dentro:
  `app/` e `presentation/` → `application/` → `domain/` ← `infrastructure/`.
  O domínio não importa Supabase, Next.js nem framework.
- Frontend: `src/domain`, `src/application` (um caso de uso por arquivo), `src/infrastructure`,
  `src/presentation`, `src/app` (rotas finas).
- Backend: `api/` (handlers finos), `backend/domain`, `backend/application`, `backend/infrastructure`, `tests/`.
  O caso de uso recebe o repositório por parâmetro.
- SOLID com bom senso. Sem `any`. Type hints em todo o Python.
- Estilo: CSS próprio em `globals.css` (sem Tailwind), tokens de cor em `:root` (branco e violeta),
  fontes Inter e Fraunces (`next/font`), ícones SVG próprios em `src/presentation/Icone.tsx` (ADR 0002).
- Gráficos e cores de plano: componentes próprios em SVG, sem biblioteca; cores `--serie-1..6` validadas
  para daltonismo (ADR 0004). A cor nunca aparece sozinha: o nome do plano vai sempre escrito ao lado.
- App instalável (PWA, ADR 0009): `src/app/manifest.ts`, `public/sw.js` (não guarda dados) e ícones gerados por
  `scripts/gerar_icones.py`.
- Tempo de estudo em **minutos (inteiro)**; datas no fuso `America/Sao_Paulo` (no Python: UTC-3 fixo).
- Modo foco (ADR 0011): regras em `src/domain/foco.ts`; o andamento fica no `localStorage` (só id do plano e horários),
  calculado pelo horário de início. Só vira estudo quando a pessoa confirma em "Registrar estudo".
- Frequência: regra "folga não quebra" (ADR 0007), calculada em `backend/domain/frequencia.py`.
- Banco: toda mudança vira nova migration numerada em `supabase/migrations/` (`001_...`).
  Nunca editar migrations já rodadas. Toda tabela nasce com RLS por `user_id = auth.uid()`.

## Regras de trabalho (a usuária está começando na programação)

1. Antes de mexer em arquivos: plano objetivo (até 15 linhas) e esperar "pode seguir".
2. Passos pequenos. Ao fim de cada passo: 2–3 frases sobre o que mudou e como testar.
3. Explicar cada termo técnico em uma frase na primeira vez que aparecer.
4. Tarefas fora do código (Supabase, Vercel, GitHub): passo a passo numerado com o nome exato dos menus.
5. Não apagar nem reescrever o que não precisa. Avisar o motivo antes de instalar dependência.
6. Trabalhar sempre no WSL, com caminhos Linux.

## Documentação viva

- `docs/plano.md`: status das etapas. Atualizar ao concluir cada etapa.
- `docs/arquitetura/` (Mermaid), `docs/bpmn/`, `docs/adr/`.
- Atualizar diagramas no mesmo passo em que o código mudar. Marcar o que não existe como "planejado".
