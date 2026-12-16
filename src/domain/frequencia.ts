// Frequência de estudos (calculada pela função Python /api/frequencia) e regras de exibição.

export type DiaDoMes = { data: string; minutos: number };
export type SemanaEstudo = { inicio: string; estudado: number; planejado: number };

export type Frequencia = {
  hoje: string;
  /** "folga_nao_quebra": dias sem nada planejado não quebram; "todo_dia": semana-modelo vazia. */
  regra: "folga_nao_quebra" | "todo_dia";
  sequenciaAtual: number;
  melhorSequencia: number;
  estudouHoje: boolean;
  mes: { ano: number; mes: number; diasEstudados: number; minutos: number; mediaPorDiaEstudado: number; dias: DiaDoMes[] };
  semanas: SemanaEstudo[];
};

/** Nível de intensidade do dia no calendário (0 = nada; 1–4 = tons de violeta). Limites fixos em minutos. */
export const LIMITES_NIVEL = [1, 30, 60, 120] as const;

export function nivelDoDia(minutos: number): 0 | 1 | 2 | 3 | 4 {
  if (minutos >= LIMITES_NIVEL[3]) return 4;
  if (minutos >= LIMITES_NIVEL[2]) return 3;
  if (minutos >= LIMITES_NIVEL[1]) return 2;
  if (minutos >= LIMITES_NIVEL[0]) return 1;
  return 0;
}

export function rotuloDias(n: number): string {
  return n === 1 ? "1 dia" : `${n} dias`;
}

const NOMES_MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export function nomeDoMes(ano: number, mes: number): string {
  return `${NOMES_MESES[mes - 1]} de ${ano}`;
}

/** "AAAA-MM" do mês somado de `delta` meses. */
export function mesVizinho(ano: number, mes: number, delta: number): { ano: number; mes: number; chave: string } {
  const indice = ano * 12 + (mes - 1) + delta;
  const a = Math.floor(indice / 12);
  const m = (indice % 12) + 1;
  return { ano: a, mes: m, chave: `${a}-${String(m).padStart(2, "0")}` };
}

/**
 * Semanas do calendário (segunda a domingo). Os dias de fora do mês viram null,
 * para a grade começar na coluna certa.
 */
export function gradeDoMes(dias: DiaDoMes[]): (DiaDoMes | null)[][] {
  if (dias.length === 0) return [];
  const primeiro = new Date(`${dias[0].data}T12:00:00Z`);
  const vazios = (primeiro.getUTCDay() + 6) % 7; // 0 = segunda
  const celulas: (DiaDoMes | null)[] = [...Array<null>(vazios).fill(null), ...dias];
  while (celulas.length % 7 !== 0) celulas.push(null);
  const semanas: (DiaDoMes | null)[][] = [];
  for (let i = 0; i < celulas.length; i += 7) semanas.push(celulas.slice(i, i + 7));
  return semanas;
}
