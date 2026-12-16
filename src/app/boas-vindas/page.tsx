import { redirect } from "next/navigation";
import { precisaDoGuia } from "@/domain/perfil";
import { buscarPerfilAtual } from "@/infrastructure/perfilAtual";
import { ErroCarregar } from "@/presentation/ErroCarregar";
import { GuiaPrimeiroAcesso } from "@/presentation/acesso/GuiaPrimeiroAcesso";

export default async function BoasVindas() {
  const atual = await buscarPerfilAtual();
  if (!atual.logada) redirect("/entrar");
  if (atual.erro) return <ErroCarregar detalhe={atual.erro} />;
  if (!precisaDoGuia(atual.perfil)) redirect("/inicio");
  return <GuiaPrimeiroAcesso nomeInicial={atual.perfil?.nome ?? ""} />;
}
