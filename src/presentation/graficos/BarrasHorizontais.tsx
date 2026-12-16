// Barras horizontais em SVG próprio (sem biblioteca).
// O nome e o valor vão escritos em texto ao lado de cada barra: a cor nunca identifica sozinha.

export type ItemBarra = { chave: string; rotulo: string; valor: number; textoValor: string; cor: number };

export function BarrasHorizontais({ itens, titulo }: { itens: ItemBarra[]; titulo: string }) {
  const maior = Math.max(1, ...itens.map((i) => i.valor));
  return (
    <figure className="barras-h" aria-label={titulo}>
      <ul>
        {itens.map((i) => {
          const largura = Math.max(2, (i.valor / maior) * 100);
          return (
            <li key={i.chave}>
              <span className="barras-h-rotulo">{i.rotulo}</span>
              <svg className="barras-h-svg" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
                <title>{`${i.rotulo}: ${i.textoValor}`}</title>
                <rect x="0" y="0" width="100" height="10" rx="5" className="barras-h-trilho" />
                <rect x="0" y="0" width={largura} height="10" rx="5" style={{ fill: `var(--serie-${i.cor})` }} />
              </svg>
              <span className="barras-h-valor">{i.textoValor}</span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
