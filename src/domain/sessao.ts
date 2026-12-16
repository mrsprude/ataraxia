// Sessão de estudo: o que foi estudado, em que dia (horário de Brasília) e por quanto tempo.
// Regras puras: sem Supabase nem React.

import type { Bloco, DiaSemana } from "./semana";

export const FUSO = "America/Sao_Paulo";
export const SESSAO_MINUTOS_MAXIMO = 720;
export const SESSAO_NOTA_MAXIMO = 200;
/** Até quantos dias para trás dá para registrar um estudo esquecido. */
export const DIAS_PARA_TRAS = 365;

export type DadosSessao = {
  planoId: string;
  aulaId: string | null;
  /** "AAAA-MM-DD". */
  data: string;
  minutos: number;
  nota: string | null;
};

export type Sessao = DadosSessao & { id: string };

/** Sessão com o título da aula (para listar sem buscar as aulas de novo). */
export type SessaoDetalhada = Sessao & { aulaTitulo: string | null };

/** Data "AAAA-MM-DD" de um instante, no fuso informado. */
export function dataLocal(instante: Date, fuso = FUSO): string {
  return new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: fuso }).format(instante);
}

/** Meio-dia UTC da data: evita que o fuso "empurre" o dia ao fazer contas. */
function meioDia(iso: string): Date {
  return new Date(`${iso}T12:00:00Z`);
}

export function somarDias(iso: string, dias: number): string {
  const d = meioDia(iso);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function dataValida(iso: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(meioDia(iso).getTime()) && meioDia(iso).toISOString().slice(0, 10) === iso;
}

/** 0 = segunda … 6 = domingo. */
export function diaDaSemanaDaData(iso: string): DiaSemana {
  return ((meioDia(iso).getUTCDay() + 6) % 7) as DiaSemana;
}

/** "Hoje", "Ontem" ou "seg., 14 de dez." */
export function rotuloData(iso: string, hoje: string): string {
  if (iso === hoje) return "Hoje";
  if (iso === somarDias(hoje, -1)) return "Ontem";
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(meioDia(iso));
}

export function minutosNoDia(sessoes: Pick<Sessao, "data" | "minutos">[], iso: string): number {
  return sessoes.filter((s) => s.data === iso).reduce((soma, s) => soma + s.minutos, 0);
}

export type DiaDeSessoes<T extends Sessao = Sessao> = { data: string; sessoes: T[]; minutos: number };

/** Sessões agrupadas por dia, do mais recente para o mais antigo. */
export function agruparPorData<T extends Sessao>(sessoes: T[]): DiaDeSessoes<T>[] {
  const mapa = new Map<string, T[]>();
  for (const s of sessoes) mapa.set(s.data, [...(mapa.get(s.data) ?? []), s]);
  return Array.from(mapa, ([data, lista]) => ({ data, sessoes: lista, minutos: lista.reduce((t, s) => t + s.minutos, 0) })).sort((a, b) =>
    a.data < b.data ? 1 : -1
  );
}

export type BlocoDoDia = { bloco: Bloco; feito: boolean };

/**
 * Quais blocos planejados para o dia já foram cumpridos.
 * Os minutos estudados de cada plano vão "pagando" os blocos dele, na ordem do dia;
 * um bloco está feito quando foi pago por inteiro.
 */
export function situacaoDosBlocos(blocosDoDia: Bloco[], sessoesDoDia: Pick<Sessao, "planoId" | "minutos">[]): BlocoDoDia[] {
  const saldo = new Map<string, number>();
  for (const s of sessoesDoDia) saldo.set(s.planoId, (saldo.get(s.planoId) ?? 0) + s.minutos);
  return blocosDoDia.map((bloco) => {
    const disponivel = saldo.get(bloco.planoId) ?? 0;
    const feito = disponivel >= bloco.minutos;
    saldo.set(bloco.planoId, Math.max(0, disponivel - bloco.minutos));
    return { bloco, feito };
  });
}

/** Porcentagem do planejado (limitada a 100) — null quando nada foi planejado. */
export function percentualDoPlanejado(estudado: number, planejado: number): number | null {
  if (planejado <= 0) return null;
  return Math.min(100, Math.round((estudado / planejado) * 100));
}
