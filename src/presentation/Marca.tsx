// Logo "at" com nome e subtítulo (menu lateral e telas de acesso).

export function Marca({ comTextos = true }: { comTextos?: boolean }) {
  return (
    <>
      <span className="marca-logo" aria-hidden="true">at</span>
      {comTextos && (
        <span className="marca-textos">
          <span className="marca-nome">Ataraxia</span>
          <span className="marca-sub">Planejamento e foco sem ruído</span>
        </span>
      )}
    </>
  );
}
