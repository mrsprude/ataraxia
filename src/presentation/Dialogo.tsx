"use client";

// Janela por cima da tela (modal), com o <dialog> do próprio navegador:
// prende o foco dentro dela e fecha com Esc.

import { useEffect, useRef } from "react";

export function Dialogo({ titulo, aberto, onFechar, children }: { titulo: string; aberto: boolean; onFechar: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      className="dialogo"
      aria-labelledby="dialogo-titulo"
      onClose={onFechar}
      onClick={(e) => {
        if (e.target === ref.current) onFechar(); // clique fora da caixa
      }}
    >
      {aberto && (
        <div className="dialogo-caixa">
          <div className="dialogo-topo">
            <h2 id="dialogo-titulo">{titulo}</h2>
            <button type="button" className="icone-botao" aria-label="Fechar" onClick={onFechar}>
              ×
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
