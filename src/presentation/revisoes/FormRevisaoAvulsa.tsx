"use client";

// Formulário "Nova revisão" (avulsa): plano, aula ou assunto, e a data.

import { useEffect, useState } from "react";
import { criarRevisaoAvulsa } from "@/application/criarRevisaoAvulsa";
import type { Aula, Plano } from "@/domain/plano";
import { dataLocal } from "@/domain/sessao";
import { SupabasePlanoRepository } from "@/infrastructure/repositorios/planoRepository";
import { SupabaseRevisaoRepository } from "@/infrastructure/repositorios/revisaoRepository";
import { createClient } from "@/infrastructure/supabase/client";

export function FormRevisaoAvulsa({ planos, onSalvo, onCancelar }: { planos: Plano[]; onSalvo: () => Promise<void>; onCancelar: () => void }) {
  const hoje = dataLocal(new Date());
  const ativos = planos.filter((p) => p.situacao === "ativo");
  const [planoId, setPlanoId] = useState(ativos.length === 1 ? ativos[0].id : "");
  const [aulaId, setAulaId] = useState("");
  const [assunto, setAssunto] = useState("");
  const [data, setData] = useState(hoje);
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;
    setAulas([]);
    if (!planoId) return;
    new SupabasePlanoRepository(createClient())
      .buscar(planoId)
      .then((r) => ativo && setAulas(r?.aulas ?? []))
      .catch(() => undefined);
    return () => {
      ativo = false;
    };
  }, [planoId]);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const r = await criarRevisaoAvulsa(new SupabaseRevisaoRepository(createClient()), { planoId, aulaId, assunto, dataPrevista: data });
    if (r.ok) await onSalvo();
    else {
      setErro(r.erro);
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="form-plano">
      <div className="campos-2">
        <label>
          Plano
          <select
            required
            value={planoId}
            onChange={(e) => {
              setPlanoId(e.target.value);
              setAulaId("");
            }}
          >
            <option value="" disabled>
              Escolha…
            </option>
            {ativos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome}
              </option>
            ))}
          </select>
        </label>
        <label>
          Quando
          <input type="date" required min={hoje} value={data} onChange={(e) => setData(e.target.value)} />
        </label>
      </div>
      {aulas.length > 0 && (
        <label>
          Aula (opcional)
          <select value={aulaId} onChange={(e) => setAulaId(e.target.value)}>
            <option value="">Nenhuma — vou escrever o assunto</option>
            {aulas.map((a) => (
              <option key={a.id} value={a.id}>
                {a.modulo ? `${a.modulo} · ${a.titulo}` : a.titulo}
              </option>
            ))}
          </select>
        </label>
      )}
      {!aulaId && (
        <label>
          O que revisar?
          <input maxLength={200} value={assunto} placeholder="Ex.: verbos irregulares, lista 3" onChange={(e) => setAssunto(e.target.value)} />
        </label>
      )}
      <p className="dica muted">Depois de feita, ela segue a escada: 7 e 30 dias.</p>
      {erro && <p className="error" role="alert">{erro}</p>}
      <div className="acoes">
        <button disabled={salvando}>{salvando ? "Salvando…" : "Criar revisão"}</button>
        <button type="button" className="ghost" onClick={onCancelar} disabled={salvando}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
