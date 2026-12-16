"use client";

// Calendário do mês: cada dia com os minutos escritos e um tom de violeta mais forte
// quanto mais estudo (o número escrito garante que a cor nunca fala sozinha).

import { gradeDoMes, type Frequencia, nivelDoDia } from "@/domain/frequencia";
import { formatarMinutos, NOMES_DIAS_CURTOS } from "@/domain/semana";

const NOMES_MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

export function CalendarioMes({ freq, diaEscolhido, onEscolherDia }: { freq: Frequencia; diaEscolhido: string | null; onEscolherDia: (data: string) => void }) {
  const semanas = gradeDoMes(freq.mes.dias);
  return (
    <div className="calendario">
      <table className="calendario-grade">
        <thead>
          <tr>
            {NOMES_DIAS_CURTOS.map((d) => (
              <th key={d} scope="col">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanas.map((semana, i) => (
            <tr key={i}>
              {semana.map((dia, j) => {
                if (!dia) return <td key={j} />;
                const numero = Number(dia.data.slice(8));
                const futuro = dia.data > freq.hoje;
                const classes = [`cal-dia nivel-${nivelDoDia(dia.minutos)}`, dia.data === freq.hoje && "hoje", dia.data === diaEscolhido && "escolhido"].filter(Boolean).join(" ");
                return (
                  <td key={j}>
                    <button
                      type="button"
                      className={classes}
                      disabled={futuro}
                      aria-pressed={dia.data === diaEscolhido}
                      aria-label={`${numero} de ${NOMES_MESES[freq.mes.mes - 1]}: ${dia.minutos > 0 ? formatarMinutos(dia.minutos) : "sem estudo"}`}
                      onClick={() => onEscolherDia(dia.data)}
                    >
                      <span className="cal-numero">{numero}</span>
                      {dia.minutos > 0 && <span className="cal-min">{formatarMinutos(dia.minutos)}</span>}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="cal-legenda" aria-label="Legenda: tons do menos para o mais estudado">
        <span>Menos</span>
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={`cal-amostra nivel-${n}`} aria-hidden="true" />
        ))}
        <span>Mais</span>
        <span className="muted cal-legenda-faixas">até 29 min · 30–59 min · 1h–1h59 · 2h ou mais</span>
      </div>
    </div>
  );
}
