// Busca o perfil de quem está logada, no servidor. Separa "erro" de "não tem perfil".
import { SupabasePerfilRepository } from "@/infrastructure/repositorios/perfilRepository";
import { createClient } from "@/infrastructure/supabase/server";
import type { Perfil } from "@/domain/perfil";

export type PerfilAtual = { logada: false } | { logada: true; perfil: Perfil | null; erro: string | null };

export async function buscarPerfilAtual(): Promise<PerfilAtual> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { logada: false };
  try {
    return { logada: true, perfil: await new SupabasePerfilRepository(supabase).meuPerfil(), erro: null };
  } catch (e) {
    return { logada: true, perfil: null, erro: e instanceof Error ? e.message : "Erro desconhecido." };
  }
}
