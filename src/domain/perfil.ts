// Perfil da usuária: cada pessoa tem o próprio espaço no Ataraxia.

export type Perfil = {
  usuarioId: string;
  nome: string | null;
  /** Data (ISO) em que o guia de primeiro acesso foi concluído ou pulado; null = ainda não viu. */
  guiaConcluidoEm: string | null;
};

/** Quem ainda não concluiu (nem pulou) o guia de primeiro acesso vai para ele. */
export function precisaDoGuia(perfil: Perfil | null): boolean {
  return perfil === null || perfil.guiaConcluidoEm === null;
}

/** Como chamar a pessoa na tela: o nome, ou nada. */
export function saudacao(perfil: Perfil | null): string {
  const nome = perfil?.nome?.trim();
  return nome ? `Olá, ${nome}` : "Olá";
}

export const NOME_MAXIMO = 60;
