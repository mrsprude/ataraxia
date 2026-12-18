"use client";

// Menu das telas internas: coluna à esquerda no computador, barra no topo no celular.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone, type NomeIcone } from "./Icone";
import { InstalarApp } from "./InstalarApp";
import { Marca } from "./Marca";

const ITENS: { href: string; rotulo: string; icone: NomeIcone }[] = [
  { href: "/inicio", rotulo: "Início", icone: "inicio" },
  { href: "/foco", rotulo: "Foco", icone: "foco" },
  { href: "/planos", rotulo: "Planos de estudo", icone: "planos" },
  { href: "/planejamento", rotulo: "Planejamento", icone: "planejamento" },
  { href: "/revisoes", rotulo: "Revisões", icone: "revisoes" },
  { href: "/agenda", rotulo: "Agenda", icone: "agenda" },
];

export function MenuLateral() {
  const caminho = usePathname();
  return (
    <aside className="sidebar">
      <Link href="/inicio" className="marca-app" aria-label="Ataraxia, ir para o Início">
        <Marca />
      </Link>
      <nav aria-label="Menu principal">
        {ITENS.map((item) => {
          const ativo = caminho === item.href || caminho.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href} className={ativo ? "ativo" : undefined} aria-current={ativo ? "page" : undefined}>
              <Icone nome={item.icone} />
              <span>{item.rotulo}</span>
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-rodape">
        <InstalarApp />
        <form action="/auth/sair" method="post">
          <button className="ghost" type="submit">
            <Icone nome="sair" tamanho={16} />
            Sair
          </button>
        </form>
      </div>
    </aside>
  );
}
