"use client";

// Antes de começar: plano, modo (Pomodoro ou livre), tempos e som.

import { useState } from "react";
import { iniciarFoco } from "@/application/iniciarFoco";
import { type Foco, FOCOS_ATE_PAUSA_LONGA, type ModoFoco } from "@/domain/foco";
import type { Plano } from "@/domain/plano";
import type { PreferenciasFoco } from "@/infrastructure/navegador/focoLocal";

type Props = {
  planos: Plano[]; // só os ativos
  planoInicial: string | null;
  preferencias: PreferenciasFoco;
  onIniciar: (foco: Foco, preferencias: PreferenciasFoco) => void;
};

const CAMPOS = [
  { nome: "foco", rotulo: "Foco (min)", maximo: 180 },
  { nome: "pausa", rotulo: "Pausa (min)", maximo: 60 },
  { nome: "pausaLonga", rotulo: "Pausa longa (min)", maximo: 60 },
] as const;

export function FormFoco({ planos, planoInicial, preferencias, onIniciar }: Props) {
  const sugerido = planos.find((p) => p.id === planoInicial) ?? (planos.length === 1 ? planos[0] : undefined);
  const [planoId, setPlanoId] = useState(sugerido?.id ?? "");
  const [modo, setModo] = useState<ModoFoco>(preferencias.modo);
  const [tempos, setTempos] = useState({
    foco: String(preferencias.tempos.foco),
    pausa: String(preferencias.tempos.pausa),
    pausaLonga: String(preferencias.tempos.pausaLonga),
  });
  const [som, setSom] = useState(preferencias.som);
  const [erro, setErro] = useState<string | null>(null);

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const r = iniciarFoco({ planoId, modo, tempos });
    if (!r.ok) return setErro(r.erro);
    // No modo livre, mantém os tempos do Pomodoro que já estavam guardados.
    onIniciar(r.valor, { modo, som, tempos: modo === "pomodoro" ? r.valor.tempos : preferencias.tempos });
  }

  return (
    <form onSubmit={enviar} className="card form-plano foco-form">
      <label>
        O que você vai estudar?
        <select required value={planoId} onChange={(e) => setPlanoId(e.target.value)}>
          <option value="" disabled>
            Escolha…
          </option>
          {planos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </select>
      </label>

      <div>
        <div className="abas" role="group" aria-label="Modo" style={{ marginBottom: 8 }}>
          {(["pomodoro", "livre"] as const).map((m) => (
            <button key={m} type="button" className={modo === m ? "aba ativa" : "aba"} aria-pressed={modo === m} onClick={() => setModo(m)}>
              {m === "pomodoro" ? "Pomodoro" : "Livre"}
            </button>
          ))}
        </div>
        <p className="muted foco-explica">
          {modo === "pomodoro"
            ? `Alterna foco e pausa, com uma pausa longa a cada ${FOCOS_ATE_PAUSA_LONGA} focos. Só o foco conta como estudo.`
            : "Conta o tempo até você terminar."}
        </p>
      </div>

      {modo === "pomodoro" && (
        <div className="foco-tempos">
          {CAMPOS.map((c) => (
            <label key={c.nome}>
              {c.rotulo}
              <input
                type="number"
                inputMode="numeric"
                required
                min={1}
                max={c.maximo}
                value={tempos[c.nome]}
                onChange={(e) => setTempos({ ...tempos, [c.nome]: e.target.value })}
              />
            </label>
          ))}
        </div>
      )}

      {modo === "pomodoro" && (
        <label className="caixa">
          <input type="checkbox" checked={som} onChange={(e) => setSom(e.target.checked)} />
          Tocar um som no fim de cada foco e pausa
        </label>
      )}

      {erro && <p className="error" role="alert">{erro}</p>}
      <div className="acoes">
        <button>Começar</button>
      </div>
    </form>
  );
}
