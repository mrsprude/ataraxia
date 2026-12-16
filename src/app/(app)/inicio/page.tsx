import { CabecalhoPagina } from "@/presentation/EmBreve";
import { PainelHoje } from "@/presentation/inicio/PainelHoje";

// Data de hoje por extenso, no fuso do Brasil (ex.: "quarta-feira, 16 de dezembro").
function hojePorExtenso(): string {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).format(new Date());
}

export const dynamic = "force-dynamic";

export default function Inicio() {
  return (
    <>
      <CabecalhoPagina rotulo="Resumo do dia" titulo={hojePorExtenso()} />
      <PainelHoje />
    </>
  );
}
