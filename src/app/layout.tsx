import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

// Fontes servidas pelo próprio site (o Next.js baixa no build; nada é instalado).
const texto = Inter({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });
const titulo = Fraunces({ subsets: ["latin"], variable: "--fonte-titulo", display: "swap" });

export const metadata: Metadata = {
  title: "Ataraxia",
  description: "Planejamento e foco sem ruído",
  // Nome e ícone quando o app é instalado no iPhone (Safari → Adicionar à Tela de Início).
  appleWebApp: { capable: true, title: "Ataraxia", statusBarStyle: "default" },
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
};

// viewportFit "cover": a página usa a tela toda; o globals.css reserva o espaço do entalhe.
export const viewport: Viewport = { themeColor: "#5146c2", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${texto.variable} ${titulo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
