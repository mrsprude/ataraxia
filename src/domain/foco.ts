// Modo foco: cronômetro livre ou Pomodoro (foco e pausa alternados).
// O tempo é sempre calculado a partir do horário de início, nunca somado segundo a
// segundo: assim a conta continua certa com a página fechada ou o celular bloqueado.
// Regras puras: os instantes chegam por parâmetro, em milissegundos.

import { dataLocal } from "./sessao";

export type ModoFoco = "livre" | "pomodoro";
export type FaseFoco = "foco" | "pausa";

/** Durações do Pomodoro, em minutos. */
export type TemposPomodoro = { foco: number; pausa: number; pausaLonga: number };

export const TEMPOS_PADRAO: TemposPomodoro = { foco: 25, pausa: 5, pausaLonga: 15 };
export const FOCOS_ATE_PAUSA_LONGA = 4;
export const MINUTOS_MAXIMO = 720; // mesmo limite de uma sessão de estudo

const MINUTO = 60_000;

export type Foco = {
  planoId: string;
  modo: ModoFoco;
  tempos: TemposPomodoro;
  /** Dia em que começou, "AAAA-MM-DD": é o dia do registro, mesmo passando da meia-noite. */
  dia: string;
  fase: FaseFoco;
  /** Quando a contagem atual começou; null = parada. */
  desde: number | null;
  /** Tempo da fase atual já contado antes de `desde`. */
  acumulado: number;
  /** Tempo de foco das fases anteriores. */
  focoAnterior: number;
  /** Focos completos (Pomodoro). */
  ciclos: number;
};

export function novoFoco(dados: Pick<Foco, "planoId" | "modo" | "tempos">, agora: number): Foco {
  return { ...dados, dia: dataLocal(new Date(agora)), fase: "foco", desde: agora, acumulado: 0, focoAnterior: 0, ciclos: 0 };
}

export function pausaEhLonga(f: Foco): boolean {
  return f.fase === "pausa" && f.ciclos > 0 && f.ciclos % FOCOS_ATE_PAUSA_LONGA === 0;
}

/** Duração da fase atual; null no modo livre (sem fim marcado). */
export function duracaoDaFase(f: Foco): number | null {
  if (f.modo === "livre") return null;
  if (f.fase === "foco") return f.tempos.foco * MINUTO;
  return (pausaEhLonga(f) ? f.tempos.pausaLonga : f.tempos.pausa) * MINUTO;
}

/** Tempo contado na fase atual. No Pomodoro para no fim da fase, mesmo se a pessoa esquecer. */
export function tempoDaFase(f: Foco, agora: number): number {
  const contado = f.acumulado + (f.desde === null ? 0 : Math.max(0, agora - f.desde));
  return Math.min(contado, duracaoDaFase(f) ?? MINUTOS_MAXIMO * MINUTO);
}

export function faseTerminou(f: Foco, agora: number): boolean {
  const duracao = duracaoDaFase(f);
  return duracao !== null && tempoDaFase(f, agora) >= duracao;
}

/** Só o tempo de foco, sem as pausas. */
export function tempoDeFoco(f: Foco, agora: number): number {
  return f.focoAnterior + (f.fase === "foco" ? tempoDaFase(f, agora) : 0);
}

export function pausar(f: Foco, agora: number): Foco {
  return { ...f, acumulado: tempoDaFase(f, agora), desde: null };
}

export function continuar(f: Foco, agora: number): Foco {
  return f.desde === null ? { ...f, desde: agora } : f;
}

/** Do foco para a pausa, ou da pausa para o próximo foco. Já começa contando. */
export function proximaFase(f: Foco, agora: number): Foco {
  const base = { ...f, desde: agora, acumulado: 0 };
  if (f.fase === "pausa") return { ...base, fase: "foco" };
  return { ...base, fase: "pausa", focoAnterior: tempoDeFoco(f, agora), ciclos: f.ciclos + (faseTerminou(f, agora) ? 1 : 0) };
}

/** Minutos inteiros para o registro (0 = curto demais para registrar). */
export function minutosDeFoco(f: Foco, agora: number): number {
  return Math.min(MINUTOS_MAXIMO, Math.round(tempoDeFoco(f, agora) / MINUTO));
}

/** Pomodoro mostra quanto falta; o modo livre mostra quanto já passou. */
export function mostrador(f: Foco, agora: number): string {
  const duracao = duracaoDaFase(f);
  const tempo = tempoDaFase(f, agora);
  return formatarRelogio(duracao === null ? Math.floor(tempo / 1000) : Math.ceil((duracao - tempo) / 1000));
}

/** 65 → "01:05"; 3665 → "1:01:05". */
export function formatarRelogio(segundos: number): string {
  const dois = (n: number) => String(n).padStart(2, "0");
  const h = Math.floor(segundos / 3600);
  const resto = `${dois(Math.floor((segundos % 3600) / 60))}:${dois(segundos % 60)}`;
  return h > 0 ? `${h}:${resto}` : resto;
}
