import { PaginaFoco } from "@/presentation/foco/PaginaFoco";

// /foco?plano=<id> já abre com o plano escolhido (botão "Focar" do Início).
export default async function Foco({ searchParams }: { searchParams: Promise<{ plano?: string | string[] }> }) {
  const { plano } = await searchParams;
  return <PaginaFoco planoInicial={typeof plano === "string" ? plano : null} />;
}
