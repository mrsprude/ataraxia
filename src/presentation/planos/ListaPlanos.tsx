"use client";

// Tela "Planos de estudo": cards com progresso, filtro por situação e cadastro de plano novo.

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { criarPlano } from "@/application/criarPlano";
import { type PlanoResumo, SITUACOES, type SituacaoPlano, sugerirCor, TIPOS } from "@/domain/plano";
import { SupabasePlanoRepository } from "@/infrastructure/repositorios/planoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { CabecalhoPagina } from "../EmBreve";
import { FormPlano } from "./FormPlano";
import { BarraProgresso, PontoCor } from "./Progresso";

const FILTROS: { valor: SituacaoPlano | "todos"; rotulo: string }[] = [
  { valor: "ativo", rotulo: "Ativos" },
  { valor: "pausado", rotulo: "Pausados" },
  { valor: "concluido", rotulo: "Concluídos" },
  { valor: "todos", rotulo: "Todos" },
];

function repositorio() {
  return new SupabasePlanoRepository(createClient());
}

export function ListaPlanos() {
  const [planos, setPlanos] = useState<PlanoResumo[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<SituacaoPlano | "todos">("ativo");
  const [criando, setCriando] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setPlanos(await repositorio().listar());
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar.");
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const visiveis = (planos ?? []).filter((p) => filtro === "todos" || p.situacao === filtro);
  const contar = (f: SituacaoPlano | "todos") => (planos ?? []).filter((p) => f === "todos" || p.situacao === f).length;

  return (
    <>
      <div className="cabecalho-acoes">
        <CabecalhoPagina rotulo="O que você estuda" titulo="Planos de estudo" />
        {!criando && <button onClick={() => setCriando(true)}>Novo plano</button>}
      </div>

      {criando && (
        <section className="card">
          <h2>Novo plano</h2>
          <FormPlano
            inicial={{ nome: "", tipo: "curso_online", cor: sugerirCor(planos ?? []), link: null, descricao: null }}
            textoBotao="Criar plano"
            onCancelar={() => setCriando(false)}
            onSalvar={async (dados) => {
              const r = await criarPlano(repositorio(), dados);
              if (r.ok) {
                setCriando(false);
                setFiltro("ativo");
                await carregar();
              }
              return r;
            }}
          />
        </section>
      )}

      {erro && <p className="error" role="alert">{erro}</p>}

      {planos !== null && planos.length > 0 && (
        <div className="chips" role="group" aria-label="Filtrar por situação">
          {FILTROS.map((f) => (
            <button key={f.valor} type="button" className={filtro === f.valor ? "chip ativo" : "chip"} aria-pressed={filtro === f.valor} onClick={() => setFiltro(f.valor)}>
              {f.rotulo} <span className="chip-num">{contar(f.valor)}</span>
            </button>
          ))}
        </div>
      )}

      {planos === null && !erro && <p className="muted">Carregando…</p>}

      {planos !== null && planos.length === 0 && !criando && (
        <section className="card vazio">
          <h2>Comece pelo seu primeiro plano</h2>
          <p className="muted">Um plano é tudo o que você quer acompanhar: a faculdade, o inglês, um curso online. Depois é só colar a lista de aulas.</p>
          <button onClick={() => setCriando(true)}>Criar o primeiro plano</button>
        </section>
      )}

      {planos !== null && planos.length > 0 && visiveis.length === 0 && <p className="muted">Nenhum plano nesta situação.</p>}

      <div className="planos-grid">
        {visiveis.map((p) => (
          <Link key={p.id} href={`/planos/${p.id}`} className="card plano-card" style={{ "--cor-plano": `var(--serie-${p.cor})` } as React.CSSProperties}>
            <span className="plano-card-topo">
              <span className="badge">{TIPOS[p.tipo]}</span>
              {p.situacao !== "ativo" && <span className="badge">{SITUACOES[p.situacao]}</span>}
            </span>
            <span className="plano-card-nome">
              <PontoCor cor={p.cor} />
              {p.nome}
            </span>
            {p.descricao && <span className="plano-card-desc muted">{p.descricao}</span>}
            <BarraProgresso progresso={p.progresso} rotulo={`Progresso de ${p.nome}`} cor={p.cor} />
          </Link>
        ))}
      </div>
    </>
  );
}
