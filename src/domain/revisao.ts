// Revisão espaçada: revisar o que foi estudado em intervalos crescentes (1, 7 e 30 dias).
// Regras puras: sem Supabase nem React.

import { somarDias } from "./sessao";

export type Degrau = 1 | 2 | 3;
export type ResultadoRevisao = "revisei" | "dificil";

/** Dias de espera ANTES de cada degrau: 1ª revisão 1 dia após o estudo, 2ª 7 dias após a 1ª, 3ª 30 dias após a 2ª. */
export const ESPERA_ANTES: Record<Degrau, number> = { 1: 1, 2: 7, 3: 30 };
export const ASSUNTO_MAXIMO = 200;

export type NovaRevisao = {
  planoId: string;
  aulaId: string | null;
  assunto: string | null;
  sessaoId: string | null;
  degrau: Degrau;
  /** "AAAA-MM-DD". */
  dataPrevista: string;
};

export type Revisao = NovaRevisao & {
  id: string;
  aulaTitulo: string | null;
  feitaEm: string | null;
  resultado: ResultadoRevisao | null;
};

export function rotuloDegrau(d: Degrau): string {
  return `${d}ª revisão`;
}

/** O que revisar: o título da aula ou o assunto escrito. */
export function tituloDaRevisao(r: Pick<Revisao, "aulaTitulo" | "assunto">): string {
  return r.aulaTitulo ?? r.assunto ?? "Revisão";
}

/**
 * Data da 1ª revisão de um estudo feito em `dataEstudo`.
 * Estudo registrado com atraso: a revisão não fica no passado (vai para hoje).
 */
export function dataPrimeiraRevisao(dataEstudo: string, hoje: string): string {
  const prevista = somarDias(dataEstudo, ESPERA_ANTES[1]);
  return prevista < hoje ? hoje : prevista;
}

/**
 * Próxima revisão depois de responder uma, em `hoje`:
 * - "revisei": sobe um degrau (a 3ª encerra a série → null);
 * - "dificil": volta para o degrau 1, amanhã.
 */
export function proximaRevisao(degrau: Degrau, resultado: ResultadoRevisao, hoje: string): { degrau: Degrau; dataPrevista: string } | null {
  if (resultado === "dificil") return { degrau: 1, dataPrevista: somarDias(hoje, ESPERA_ANTES[1]) };
  if (degrau === 3) return null;
  const proximo = (degrau + 1) as Degrau;
  return { degrau: proximo, dataPrevista: somarDias(hoje, ESPERA_ANTES[proximo]) };
}

/** Adiar: para amanhã (contando a partir de hoje, mesmo se estava atrasada). */
export function dataAdiada(hoje: string): string {
  return somarDias(hoje, 1);
}

export function diasDeAtraso(dataPrevista: string, hoje: string): number {
  if (dataPrevista >= hoje) return 0;
  const ms = new Date(`${hoje}T12:00:00Z`).getTime() - new Date(`${dataPrevista}T12:00:00Z`).getTime();
  return Math.round(ms / 86_400_000);
}

export type RevisoesPorPrazo<T> = { paraHoje: T[]; proximos7Dias: T[]; depois: T[] };

/** Pendentes separadas por prazo. "Para hoje" traz as atrasadas primeiro (mais antigas no topo). */
export function separarPorPrazo<T extends Pick<Revisao, "dataPrevista" | "feitaEm">>(revisoes: T[], hoje: string): RevisoesPorPrazo<T> {
  const pendentes = revisoes.filter((r) => r.feitaEm === null).sort((a, b) => (a.dataPrevista < b.dataPrevista ? -1 : a.dataPrevista > b.dataPrevista ? 1 : 0));
  const limite = somarDias(hoje, 7);
  return {
    paraHoje: pendentes.filter((r) => r.dataPrevista <= hoje),
    proximos7Dias: pendentes.filter((r) => r.dataPrevista > hoje && r.dataPrevista <= limite),
    depois: pendentes.filter((r) => r.dataPrevista > limite),
  };
}

/** Uma aula que já tem revisão pendente não ganha outra série (evita duplicar). */
export function aulaJaTemRevisaoPendente(aulaId: string, revisoes: Pick<Revisao, "aulaId" | "feitaEm">[]): boolean {
  return revisoes.some((r) => r.aulaId === aulaId && r.feitaEm === null);
}
