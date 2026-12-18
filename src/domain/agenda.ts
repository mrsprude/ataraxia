// Link da agenda (.ics). O código é secreto: quem tem o link vê os estudos.

import type { Plano } from "./plano";
import type { Bloco } from "./semana";

export type LinksAgenda = {
  /** Endereço para colar no Google Agenda. */
  https: string;
  /** Mesmo endereço com "webcal:", que abre direto o Calendário do iPhone e do Mac. */
  webcal: string;
};

export function linksDaAgenda(origem: string, codigo: string): LinksAgenda {
  const https = `${origem.replace(/\/$/, "")}/api/agenda?codigo=${codigo}`;
  return { https, webcal: https.replace(/^https?:/, "webcal:") };
}

/** O Google e o iCloud não conseguem abrir um endereço que só existe no seu computador. */
export function enderecoSoLocal(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

/** Só vão para a agenda os blocos com horário de planos ativos. */
export function contarBlocosDaAgenda(blocos: Bloco[], planos: Plano[]): { vao: number; semHorario: number } {
  const ativos = new Set(planos.filter((p) => p.situacao === "ativo").map((p) => p.id));
  const deAtivos = blocos.filter((b) => ativos.has(b.planoId));
  const vao = deAtivos.filter((b) => b.inicio !== null).length;
  return { vao, semHorario: deAtivos.length - vao };
}
