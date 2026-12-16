// Barra de progresso de um plano ou módulo (com o número escrito ao lado: nunca só a cor).
import type { Progresso as TipoProgresso } from "@/domain/plano";

export function BarraProgresso({ progresso, rotulo, cor }: { progresso: TipoProgresso; rotulo: string; cor?: number }) {
  return (
    <div className="progresso">
      <div
        className="barra"
        role="progressbar"
        aria-label={rotulo}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progresso.percentual}
        style={cor ? ({ "--cor-plano": `var(--serie-${cor})` } as React.CSSProperties) : undefined}
      >
        <span style={{ width: `${progresso.percentual}%` }} />
      </div>
      <span className="progresso-texto">
        {progresso.total === 0 ? "Nenhuma aula ainda" : `${progresso.feitas} de ${progresso.total} aulas · ${progresso.percentual}%`}
      </span>
    </div>
  );
}

/** Bolinha com a cor do plano. Decorativa: o nome do plano vai sempre escrito ao lado. */
export function PontoCor({ cor }: { cor: number }) {
  return <span className="cor-ponto" style={{ background: `var(--serie-${cor})` }} aria-hidden="true" />;
}
