"use client";

// Formulário de um bloco de estudo (novo ou edição).

import { useState } from "react";
import type { EntradaDadosBloco } from "@/application/esquemasBloco";
import type { Resultado } from "@/application/resultado";
import type { Plano } from "@/domain/plano";
import { type DadosBloco, DIAS, type DiaSemana, formatarMinutos, NOMES_DIAS } from "@/domain/semana";

const DURACOES = [30, 45, 60, 90, 120];

type Props = {
  planos: Plano[];
  inicial: Omit<DadosBloco, "planoId"> & { planoId: string };
  onSalvar: (dados: EntradaDadosBloco) => Promise<Resultado<unknown>>;
  onRemover?: () => Promise<void>;
  onCancelar: () => void;
};

export function FormBloco({ planos, inicial, onSalvar, onRemover, onCancelar }: Props) {
  const [planoId, setPlanoId] = useState(inicial.planoId);
  const [dia, setDia] = useState<DiaSemana>(inicial.dia);
  const [minutos, setMinutos] = useState(String(inicial.minutos));
  const [inicio, setInicio] = useState(inicial.inicio ?? "");
  const [nota, setNota] = useState(inicial.nota ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const r = await onSalvar({ planoId, dia, minutos, inicio, nota });
    if (!r.ok) {
      setErro(r.erro);
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="form-plano">
      <div className="campos-2">
        <label>
          Plano
          <select required value={planoId} onChange={(e) => setPlanoId(e.target.value)}>
            <option value="" disabled>
              Escolha…
            </option>
            {planos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
                {p.situacao !== "ativo" ? " (pausado/concluído)" : ""}
              </option>
            ))}
          </select>
        </label>
        <label>
          Dia
          <select value={dia} onChange={(e) => setDia(Number(e.target.value) as DiaSemana)}>
            {DIAS.map((d) => (
              <option key={d} value={d}>
                {NOMES_DIAS[d]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="duracao">
        <legend>Duração</legend>
        <div className="chips">
          {DURACOES.map((d) => (
            <button key={d} type="button" className={Number(minutos) === d ? "chip ativo" : "chip"} aria-pressed={Number(minutos) === d} onClick={() => setMinutos(String(d))}>
              {formatarMinutos(d)}
            </button>
          ))}
        </div>
        <label className="duracao-livre">
          ou em minutos
          <input type="number" inputMode="numeric" min={5} max={720} step={5} required value={minutos} onChange={(e) => setMinutos(e.target.value)} />
        </label>
      </fieldset>

      <div className="campos-2">
        <label>
          O que estudar (opcional)
          <input maxLength={120} value={nota} placeholder="Ex.: Módulo 2, listening, lista 3" onChange={(e) => setNota(e.target.value)} />
        </label>
        <label>
          Horário de início (opcional)
          <input type="time" value={inicio} onChange={(e) => setInicio(e.target.value)} />
        </label>
      </div>
      <p className="dica muted">Com horário, o bloco poderá ir para a sua agenda (Google ou iCloud) numa próxima etapa.</p>

      {erro && <p className="error" role="alert">{erro}</p>}
      <div className="acoes">
        <button disabled={salvando}>{salvando ? "Salvando…" : "Salvar"}</button>
        <button type="button" className="ghost" onClick={onCancelar} disabled={salvando}>
          Cancelar
        </button>
        {onRemover && (
          <button type="button" className="ghost perigo empurra" disabled={salvando} onClick={() => void onRemover()}>
            Remover bloco
          </button>
        )}
      </div>
    </form>
  );
}
