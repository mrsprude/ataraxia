// Gráfico de colunas em SVG próprio: minutos estudados por semana, com a marca do planejado.
// Uma só cor (é uma série só); o planejado é um traço, não uma segunda cor.

import { formatarMinutos } from "@/domain/semana";
import type { SemanaEstudo } from "@/domain/frequencia";

const L = 640;
const A = 220;
const M = { topo: 16, dir: 8, base: 28, esq: 44 };

function rotuloSemana(inicio: string): string {
  const [, m, d] = inicio.split("-");
  return `${d}/${m}`;
}

/** Topo arredondado (4px) e base reta, presa à linha de base. */
function colunaArredondada(x: number, y: number, largura: number, altura: number): string {
  const r = Math.min(4, altura, largura / 2);
  return `M${x},${y + altura} V${y + r} Q${x},${y} ${x + r},${y} H${x + largura - r} Q${x + largura},${y} ${x + largura},${y + r} V${y + altura} Z`;
}

export function BarrasSemanas({ semanas }: { semanas: SemanaEstudo[] }) {
  const maior = Math.max(60, ...semanas.map((s) => Math.max(s.estudado, s.planejado)));
  // Escala em horas redondas.
  const topo = Math.ceil((maior * 1.1) / 60) * 60;
  const alturaUtil = A - M.topo - M.base;
  const y = (min: number) => M.topo + alturaUtil - (min / topo) * alturaUtil;
  const faixa = (L - M.esq - M.dir) / semanas.length;
  const largura = Math.min(36, faixa * 0.55);
  const marcas = [0, topo / 2, topo];

  return (
    <figure className="grafico-semanas">
      <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label="Minutos estudados por semana nas últimas 8 semanas, com o planejado">
        {marcas.map((m) => (
          <g key={m}>
            <line x1={M.esq} x2={L - M.dir} y1={y(m)} y2={y(m)} className={m === 0 ? "eixo-base" : "grade"} />
            <text x={M.esq - 8} y={y(m) + 4} className="eixo-texto" textAnchor="end">
              {m === 0 ? "0" : formatarMinutos(m)}
            </text>
          </g>
        ))}
        {semanas.map((s, i) => {
          const cx = M.esq + faixa * i + faixa / 2;
          const altura = y(0) - y(s.estudado);
          const atual = i === semanas.length - 1;
          return (
            <g key={s.inicio} className="coluna">
              <title>{`Semana de ${rotuloSemana(s.inicio)}: ${formatarMinutos(s.estudado)} estudados${s.planejado > 0 ? ` de ${formatarMinutos(s.planejado)} planejados` : ""}`}</title>
              {/* área de toque maior que a coluna */}
              <rect x={cx - faixa / 2} y={M.topo} width={faixa} height={alturaUtil} className="alvo" />
              {s.estudado > 0 && <path d={colunaArredondada(cx - largura / 2, y(s.estudado), largura, altura)} className={atual ? "coluna-atual" : "coluna-estudo"} />}
              {s.planejado > 0 && <line x1={cx - largura / 2 - 6} x2={cx + largura / 2 + 6} y1={y(s.planejado)} y2={y(s.planejado)} className="marca-planejado" />}
              <text x={cx} y={A - 8} className="eixo-texto" textAnchor="middle">
                {atual ? "esta" : rotuloSemana(s.inicio)}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="legenda-semanas">
        <span>
          <span className="amostra amostra-estudo" aria-hidden="true" /> Estudado
        </span>
        <span>
          <span className="amostra amostra-planejado" aria-hidden="true" /> Planejado (semana-modelo atual)
        </span>
      </figcaption>
      <details className="tabela-dados">
        <summary>Ver em tabela</summary>
        <table>
          <thead>
            <tr>
              <th>Semana</th>
              <th className="num">Estudado</th>
              <th className="num">Planejado</th>
            </tr>
          </thead>
          <tbody>
            {semanas.map((s) => (
              <tr key={s.inicio}>
                <td>{rotuloSemana(s.inicio)}</td>
                <td className="num">{formatarMinutos(s.estudado)}</td>
                <td className="num">{s.planejado > 0 ? formatarMinutos(s.planejado) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
