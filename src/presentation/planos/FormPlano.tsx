"use client";

// Formulário de plano, usado para criar e para editar.

import { useState } from "react";
import type { Resultado } from "@/application/resultado";
import type { EntradaDadosPlano } from "@/application/esquemasPlano";
import { CORES, type CorPlano, type DadosPlano, LISTA_CORES, TIPOS, type TipoPlano } from "@/domain/plano";

type Props = {
  inicial: DadosPlano;
  textoBotao: string;
  onSalvar: (dados: EntradaDadosPlano) => Promise<Resultado<unknown>>;
  onCancelar?: () => void;
};

export function FormPlano({ inicial, textoBotao, onSalvar, onCancelar }: Props) {
  const [nome, setNome] = useState(inicial.nome);
  const [tipo, setTipo] = useState<TipoPlano>(inicial.tipo);
  const [cor, setCor] = useState<CorPlano>(inicial.cor);
  const [link, setLink] = useState(inicial.link ?? "");
  const [descricao, setDescricao] = useState(inicial.descricao ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const r = await onSalvar({ nome, tipo, cor, link, descricao });
    if (!r.ok) setErro(r.erro);
    setSalvando(false);
  }

  return (
    <form onSubmit={enviar} className="form-plano">
      <div className="campos-2">
        <label>
          Nome do plano
          <input required maxLength={80} value={nome} placeholder="Ex.: Inglês, Faculdade, Pythonando" onChange={(e) => setNome(e.target.value)} />
        </label>
        <label>
          Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoPlano)}>
            {(Object.keys(TIPOS) as TipoPlano[]).map((t) => (
              <option key={t} value={t}>
                {TIPOS[t]}
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="seletor-cores">
        <legend>Cor</legend>
        {LISTA_CORES.map((c) => (
          <label key={c} className={c === cor ? "cor-opcao ativa" : "cor-opcao"}>
            <input type="radio" name="cor" value={c} checked={c === cor} onChange={() => setCor(c)} />
            <span className="cor-ponto" style={{ background: `var(--serie-${c})` }} aria-hidden="true" />
            {CORES[c]}
          </label>
        ))}
      </fieldset>

      <label>
        Link do curso (opcional)
        <input type="url" inputMode="url" maxLength={500} value={link} placeholder="https://…" onChange={(e) => setLink(e.target.value)} />
      </label>
      <label>
        Descrição (opcional)
        <textarea rows={2} maxLength={500} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </label>

      {erro && <p className="error" role="alert">{erro}</p>}
      <div className="acoes">
        <button disabled={salvando}>{salvando ? "Salvando…" : textoBotao}</button>
        {onCancelar && (
          <button type="button" className="ghost" onClick={onCancelar} disabled={salvando}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
