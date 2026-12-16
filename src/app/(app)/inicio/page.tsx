import { CabecalhoPagina, EmBreve } from "@/presentation/EmBreve";

// Data de hoje por extenso, no fuso do Brasil (ex.: "quarta-feira, 16 de dezembro").
function hojePorExtenso(): string {
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" }).format(new Date());
}

const CARDS = [
  { nome: "Hoje", info: "minutos estudados" },
  { nome: "Frequência", info: "dias seguidos" },
  { nome: "Melhor frequência", info: "seu recorde de dias seguidos" },
];

export const dynamic = "force-dynamic";

export default function Inicio() {
  return (
    <>
      <CabecalhoPagina rotulo="Resumo do dia" titulo={hojePorExtenso()} />
      <section className="destaque" aria-label="Seus números">
        <span className="eyebrow destaque-rotulo">Seu ritmo</span>
        <div className="periodos">
          {CARDS.map((c) => (
            <div key={c.nome} className="periodo">
              <span className="periodo-nome">{c.nome}</span>
              <span className="periodo-numero">—</span>
              <span className="periodo-info">{c.info}</span>
            </div>
          ))}
        </div>
      </section>
      <EmBreve etapa="etapa 6">Aqui vão aparecer o calendário do mês e o que você tem para estudar hoje.</EmBreve>
    </>
  );
}
