import { MenuLateral } from "@/presentation/MenuLateral";

// Estrutura das telas internas. O login entra aqui na etapa 2.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app">
      <MenuLateral />
      <main className="conteudo">{children}</main>
    </div>
  );
}
