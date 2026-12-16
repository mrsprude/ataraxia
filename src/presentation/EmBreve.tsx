// Cabeçalho de página com rótulo pequeno + aviso de que a tela ainda será construída.

export function CabecalhoPagina({ rotulo, titulo }: { rotulo: string; titulo: string }) {
  return (
    <header className="cabecalho">
      <span className="eyebrow">{rotulo}</span>
      <h1>{titulo}</h1>
    </header>
  );
}

export function EmBreve({ etapa, children }: { etapa: string; children: React.ReactNode }) {
  return (
    <section className="card em-breve">
      <span className="badge">Planejado · {etapa}</span>
      <p className="muted">{children}</p>
    </section>
  );
}
