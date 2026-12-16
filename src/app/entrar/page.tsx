import { FormAcesso } from "@/presentation/acesso/FormAcesso";

// Só aceita voltar para um caminho do próprio site (evita mandar a pessoa para outro site).
function destinoSeguro(valor: string | undefined): string {
  return valor && valor.startsWith("/") && !valor.startsWith("//") ? valor : "/inicio";
}

export default async function Entrar({ searchParams }: { searchParams: Promise<{ next?: string; erro?: string }> }) {
  const p = await searchParams;
  const erro = p.erro ? "Link inválido ou expirado. Tente de novo." : null;
  return <FormAcesso next={destinoSeguro(p.next)} erroInicial={erro} />;
}
