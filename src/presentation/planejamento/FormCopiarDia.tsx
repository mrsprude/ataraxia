"use client";

import { useState } from "react";
import type { Resultado } from "@/application/resultado";
import { DIAS, type DiaSemana, NOMES_DIAS } from "@/domain/semana";

export function FormCopiarDia({
  origem,
  onCopiar,
  onCancelar,
}: {
  origem: DiaSemana;
  onCopiar: (destinos: DiaSemana[], substituir: boolean) => Promise<Resultado<unknown>>;
  onCancelar: () => void;
}) {
  const [destinos, setDestinos] = useState<DiaSemana[]>([]);
  const [substituir, setSubstituir] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  function alternar(d: DiaSemana) {
    setDestinos((atual) => (atual.includes(d) ? atual.filter((x) => x !== d) : [...atual, d]));
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const r = await onCopiar(destinos, substituir);
    if (!r.ok) {
      setErro(r.erro);
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="form-plano">
      <fieldset className="dias-escolha">
        <legend>Copiar os blocos de {NOMES_DIAS[origem].toLowerCase()} para:</legend>
        {DIAS.filter((d) => d !== origem).map((d) => (
          <label key={d} className="caixa">
            <input type="checkbox" checked={destinos.includes(d)} onChange={() => alternar(d)} />
            {NOMES_DIAS[d]}
          </label>
        ))}
      </fieldset>
      <label className="caixa">
        <input type="checkbox" checked={substituir} onChange={(e) => setSubstituir(e.target.checked)} />
        Apagar antes o que já existe nesses dias
      </label>
      {erro && <p className="error" role="alert">{erro}</p>}
      <div className="acoes">
        <button disabled={salvando}>{salvando ? "Copiando…" : "Copiar"}</button>
        <button type="button" className="ghost" onClick={onCancelar} disabled={salvando}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
