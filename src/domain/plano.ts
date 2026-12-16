// Plano de estudo (Faculdade, Inglês, Pythonando…) e suas aulas.
// Regras puras: sem Supabase nem React.

export type TipoPlano = "faculdade" | "idioma" | "curso_online" | "outro";
export type SituacaoPlano = "ativo" | "pausado" | "concluido";
/** Índice da paleta de séries (--serie-1 … --serie-6), validada para daltonismo. */
export type CorPlano = 1 | 2 | 3 | 4 | 5 | 6;

export const TIPOS: Record<TipoPlano, string> = {
  faculdade: "Faculdade",
  idioma: "Idioma",
  curso_online: "Curso online",
  outro: "Outro",
};

export const SITUACOES: Record<SituacaoPlano, string> = {
  ativo: "Ativo",
  pausado: "Pausado",
  concluido: "Concluído",
};

/** Nomes das cores, na ordem validada (nunca mostrar a cor sem o nome do plano ao lado). */
export const CORES: Record<CorPlano, string> = {
  1: "Violeta",
  2: "Laranja",
  3: "Água",
  4: "Amarelo",
  5: "Magenta",
  6: "Verde",
};
export const LISTA_CORES: CorPlano[] = [1, 2, 3, 4, 5, 6];

export type DadosPlano = {
  nome: string;
  tipo: TipoPlano;
  cor: CorPlano;
  link: string | null;
  descricao: string | null;
};

export type Plano = DadosPlano & {
  id: string;
  situacao: SituacaoPlano;
  criadoEm: string;
};

export type Aula = {
  id: string;
  planoId: string;
  titulo: string;
  modulo: string | null;
  ordem: number;
  /** null = ainda não concluída. */
  concluidaEm: string | null;
};

export type NovaAula = { titulo: string; modulo: string | null };

export type Progresso = { feitas: number; total: number; percentual: number };

export type PlanoResumo = Plano & { progresso: Progresso };

export function progresso(aulas: Pick<Aula, "concluidaEm">[]): Progresso {
  const total = aulas.length;
  const feitas = aulas.filter((a) => a.concluidaEm !== null).length;
  return { feitas, total, percentual: total === 0 ? 0 : Math.round((feitas / total) * 100) };
}

export type GrupoModulo = { modulo: string | null; aulas: Aula[]; progresso: Progresso };

/** Agrupa as aulas por módulo, na ordem em que aparecem (ordem crescente). */
export function agruparPorModulo(aulas: Aula[]): GrupoModulo[] {
  const ordenadas = [...aulas].sort((a, b) => a.ordem - b.ordem);
  const grupos: { modulo: string | null; aulas: Aula[] }[] = [];
  for (const aula of ordenadas) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.modulo === aula.modulo) ultimo.aulas.push(aula);
    else grupos.push({ modulo: aula.modulo, aulas: [aula] });
  }
  return grupos.map((g) => ({ ...g, progresso: progresso(g.aulas) }));
}

export const TITULO_AULA_MAXIMO = 200;
export const MODULO_MAXIMO = 120;

/**
 * Transforma um texto colado (a ementa ou a grade do curso) em aulas.
 * - cada linha não vazia vira uma aula;
 * - uma linha terminada em ":" vira o módulo das aulas seguintes;
 * - marcadores no começo ("-", "•", "*", "1.", "1)") são removidos.
 */
export function lerTextoColado(texto: string, moduloInicial: string | null = null): NovaAula[] {
  const aulas: NovaAula[] = [];
  let modulo = moduloInicial;
  for (const bruta of texto.split(/\r?\n/)) {
    const linha = bruta
      .trim()
      .replace(/^([-•*]|\d+[.)])\s+/, "")
      .trim();
    if (linha === "") continue;
    if (linha.endsWith(":")) {
      const nome = linha.slice(0, -1).trim();
      modulo = nome === "" ? null : nome.slice(0, MODULO_MAXIMO);
      continue;
    }
    aulas.push({ titulo: linha.slice(0, TITULO_AULA_MAXIMO), modulo });
  }
  return aulas;
}

/** Sugere a cor menos usada entre os planos existentes (empate: a primeira na ordem validada). */
export function sugerirCor(planos: Pick<Plano, "cor">[]): CorPlano {
  const uso = new Map<CorPlano, number>(LISTA_CORES.map((c) => [c, 0]));
  for (const p of planos) uso.set(p.cor, (uso.get(p.cor) ?? 0) + 1);
  return LISTA_CORES.reduce((melhor, c) => ((uso.get(c) ?? 0) < (uso.get(melhor) ?? 0) ? c : melhor), LISTA_CORES[0]);
}

/** Próxima posição para aulas novas (no fim da lista). */
export function proximaOrdem(aulas: Pick<Aula, "ordem">[]): number {
  return aulas.reduce((maior, a) => Math.max(maior, a.ordem), -1) + 1;
}
