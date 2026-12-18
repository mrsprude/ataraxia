// Relógio grande do foco. No Pomodoro, o anel em volta enche conforme a fase avança.

const RAIO = 92;
const VOLTA = 2 * Math.PI * RAIO;

export function Relogio({ texto, rotulo, progresso }: { texto: string; rotulo: string; progresso: number | null }) {
  return (
    <div className="relogio" role="timer" aria-label={`${rotulo}: ${texto}`}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle className="relogio-trilho" cx="100" cy="100" r={RAIO} />
        {progresso !== null && progresso > 0 && (
          <circle className="relogio-anel" cx="100" cy="100" r={RAIO} strokeDasharray={`${VOLTA * progresso} ${VOLTA}`} transform="rotate(-90 100 100)" />
        )}
      </svg>
      <div className="relogio-centro" aria-hidden="true">
        <span className={texto.length > 5 ? "relogio-tempo longo" : "relogio-tempo"}>{texto}</span>
        <span className="muted">{rotulo}</span>
      </div>
    </div>
  );
}
