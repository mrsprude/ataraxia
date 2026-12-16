import { redirect } from "next/navigation";
import { precisaDoGuia } from "@/domain/perfil";
import { buscarPerfilAtual } from "@/infrastructure/perfilAtual";
import { ErroCarregar } from "@/presentation/ErroCarregar";
import { MenuLateral } from "@/presentation/MenuLateral";

// Telas internas: exigem login e guia de primeiro acesso concluído (ou pulado).
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const atual = await buscarPerfilAtual();
  if (!atual.logada) redirect("/entrar");
  if (atual.erro) return <ErroCarregar detalhe={atual.erro} />;
  if (precisaDoGuia(atual.perfil)) redirect("/boas-vindas");

  return (
    <div className="app">
      <MenuLateral />
      <main className="conteudo">{children}</main>
    </div>
  );
}
