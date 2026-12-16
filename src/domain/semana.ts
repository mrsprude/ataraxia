// Semana-modelo de estudos: blocos por dia da semana, que se repetem toda semana.
// Regras puras: sem Supabase nem React.

/** 0 = segunda … 6 = domingo (a semana de estudos começa na segunda). */
export type DiaSemana = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export const DIAS: DiaSemana[] = [0, 1, 2, 3, 4, 5, 6];
export const NOMES_DIAS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"] as const;
export const NOMES_DIAS_CURTOS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"] as const;

export const MINUTOS_MINIMO = 5;
export const MINUTOS_MAXIMO = 720;
export const NOTA_MAXIMO = 120;

export type DadosBloco = {
  planoId: string;
  dia: DiaSemana;
  minutos: number;
  /** "HH:MM" ou null (sem horário: conta nas metas, mas não vai para a agenda). */
  inicio: string | null;
  nota: string | null;
};

export type Bloco = DadosBloco & { id: string };

/** 45 → "45 min"; 60 → "1h"; 90 → "1h30"; 605 → "10h05". */
export function formatarMinutos(total: number): string {
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

/** "07:30" → 450 (minutos desde a meia-noite). */
export function minutosDoHorario(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** "07:30" + 90 min → "09:00" (passando da meia-noite, continua contando: "25:00"). */
export function horarioFim(inicio: string, minutos: number): string {
  const fim = minutosDoHorario(inicio) + minutos;
  return `${String(Math.floor(fim / 60)).padStart(2, "0")}:${String(fim % 60).padStart(2, "0")}`;
}

export function horarioValido(texto: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(texto);
}

/** Blocos com horário primeiro, em ordem de horário; depois os sem horário, na ordem recebida. */
export function ordenarBlocos<T extends Pick<Bloco, "inicio">>(blocos: T[]): T[] {
  const comHorario = blocos.filter((b) => b.inicio !== null).sort((a, b) => minutosDoHorario(a.inicio!) - minutosDoHorario(b.inicio!));
  return [...comHorario, ...blocos.filter((b) => b.inicio === null)];
}

export function blocosDoDia<T extends Pick<Bloco, "dia" | "inicio">>(blocos: T[], dia: DiaSemana): T[] {
  return ordenarBlocos(blocos.filter((b) => b.dia === dia));
}

/** Total de minutos de cada dia, de segunda (0) a domingo (6). */
export function totalPorDia(blocos: Pick<Bloco, "dia" | "minutos">[]): number[] {
  const totais = DIAS.map(() => 0);
  for (const b of blocos) totais[b.dia] += b.minutos;
  return totais;
}

export function totalDaSemana(blocos: Pick<Bloco, "minutos">[]): number {
  return blocos.reduce((soma, b) => soma + b.minutos, 0);
}

/** Minutos por plano, do maior para o menor (empate: ordem de aparição). */
export function totalPorPlano(blocos: Pick<Bloco, "planoId" | "minutos">[]): { planoId: string; minutos: number }[] {
  const mapa = new Map<string, number>();
  for (const b of blocos) mapa.set(b.planoId, (mapa.get(b.planoId) ?? 0) + b.minutos);
  return Array.from(mapa, ([planoId, minutos]) => ({ planoId, minutos })).sort((a, b) => b.minutos - a.minutos);
}

/** Ids dos blocos do mesmo dia cujos horários se sobrepõem (só um aviso; não impede salvar). */
export function blocosSobrepostos(blocos: Pick<Bloco, "id" | "dia" | "inicio" | "minutos">[]): Set<string> {
  const ids = new Set<string>();
  for (const dia of DIAS) {
    const doDia = blocos.filter((b) => b.dia === dia && b.inicio !== null);
    for (let i = 0; i < doDia.length; i++) {
      for (let j = i + 1; j < doDia.length; j++) {
        const a = doDia[i];
        const b = doDia[j];
        const iniA = minutosDoHorario(a.inicio!);
        const iniB = minutosDoHorario(b.inicio!);
        if (iniA < iniB + b.minutos && iniB < iniA + a.minutos) {
          ids.add(a.id);
          ids.add(b.id);
        }
      }
    }
  }
  return ids;
}

/** Os blocos de um dia copiados para outros dias (o próprio dia de origem é ignorado). */
export function copiarDia(blocos: Bloco[], origem: DiaSemana, destinos: DiaSemana[]): DadosBloco[] {
  const doDia = blocosDoDia(blocos, origem);
  return Array.from(new Set(destinos))
    .filter((d) => d !== origem)
    .sort((a, b) => a - b)
    .flatMap((dia) => doDia.map(({ planoId, minutos, inicio, nota }) => ({ planoId, dia, minutos, inicio, nota })));
}

/** Dia da semana (0 = segunda) de uma data, no fuso informado. */
export function diaDaSemana(data: Date, fuso = "America/Sao_Paulo"): DiaSemana {
  const curto = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: fuso }).format(data);
  const ordem = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return ordem.indexOf(curto) as DiaSemana;
}
