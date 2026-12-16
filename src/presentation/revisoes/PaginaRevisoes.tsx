"use client";

// Tela "Revisões": para hoje (atrasadas primeiro), próximos 7 dias e feitas recentemente.

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { adiarRevisao } from "@/application/adiarRevisao";
import { excluirRevisao } from "@/application/excluirRevisao";
import { responderRevisao } from "@/application/responderRevisao";
import type { Plano } from "@/domain/plano";
import { diasDeAtraso, type ResultadoRevisao, type Revisao, rotuloDegrau, separarPorPrazo, tituloDaRevisao } from "@/domain/revisao";
import { dataLocal, rotuloData, somarDias } from "@/domain/sessao";
import { SupabasePlanoRepository } from "@/infrastructure/repositorios/planoRepository";
import { SupabaseRevisaoRepository } from "@/infrastructure/repositorios/revisaoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Dialogo } from "../Dialogo";
import { CabecalhoPagina } from "../EmBreve";
import { FormRevisaoAvulsa } from "./FormRevisaoAvulsa";

const DIAS_FEITAS = 14;
const repo = () => new SupabaseRevisaoRepository(createClient());

export function PaginaRevisoes() {
  const [planos, setPlanos] = useState<Plano[] | null>(null);
  const [pendentes, setPendentes] = useState<Revisao[]>([]);
  const [feitas, setFeitas] = useState<Revisao[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupada, setOcupada] = useState<string | null>(null);
  const [criando, setCriando] = useState(false);
  const [hoje, setHoje] = useState(() => dataLocal(new Date()));

  const carregar = useCallback(async () => {
    const dia = dataLocal(new Date());
    setHoje(dia);
    try {
      const db = createClient();
      const r = new SupabaseRevisaoRepository(db);
      // Meia-noite de Brasília (03:00 UTC) de 14 dias atrás.
      const desde = `${somarDias(dia, -(DIAS_FEITAS - 1))}T03:00:00Z`;
      const [p, pend, fei] = await Promise.all([new SupabasePlanoRepository(db).listar(), r.listarPendentes(), r.listarFeitasDesde(desde)]);
      setPlanos(p);
      setPendentes(pend);
      setFeitas(fei);
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar.");
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const porId = useMemo(() => new Map((planos ?? []).map((p) => [p.id, p])), [planos]);
  const prazos = separarPorPrazo(pendentes, hoje);

  async function responder(r: Revisao, resultado: ResultadoRevisao) {
    setOcupada(r.id);
    setAviso(null);
    const res = await responderRevisao(repo(), r, resultado);
    if (res.ok) {
      setAviso(
        res.valor === null
          ? `“${tituloDaRevisao(r)}”: série concluída. 🎉`
          : `Próxima revisão de “${tituloDaRevisao(r)}”: ${rotuloData(res.valor, hoje).toLowerCase()}${resultado === "dificil" ? " (recomeçando a escada)" : ""}.`
      );
      await carregar();
    } else setErro(res.erro);
    setOcupada(null);
  }

  async function adiar(r: Revisao) {
    setOcupada(r.id);
    const res = await adiarRevisao(repo(), r.id);
    if (res.ok) await carregar();
    else setErro(res.erro);
    setOcupada(null);
  }

  async function excluir(r: Revisao) {
    if (!window.confirm(`Excluir a revisão de “${tituloDaRevisao(r)}”?`)) return;
    const res = await excluirRevisao(repo(), r.id);
    if (res.ok) await carregar();
    else setErro(res.erro);
  }

  if (planos === null) return erro ? <p className="error" role="alert">{erro}</p> : <p className="muted">Carregando…</p>;

  // Função (não componente): assim o item não é recriado a cada atualização da tela.
  const item = (r: Revisao, modo: "hoje" | "proximo") => {
    const p = porId.get(r.planoId);
    const atraso = diasDeAtraso(r.dataPrevista, hoje);
    return (
      <li key={r.id} className="revisao" style={{ "--cor-plano": `var(--serie-${p?.cor ?? 1})` } as React.CSSProperties}>
        <div className="revisao-info">
          <span className="revisao-plano">{p?.nome ?? "Plano"}</span>
          <strong className="revisao-titulo">{tituloDaRevisao(r)}</strong>
          <span className="revisao-meta">
            <span className="badge">{rotuloDegrau(r.degrau)}</span>
            {modo === "hoje" && atraso > 0 && <span className="badge atrasada">atrasada {atraso === 1 ? "1 dia" : `${atraso} dias`}</span>}
            {modo === "proximo" && <span className="muted">{rotuloData(r.dataPrevista, hoje)}</span>}
          </span>
        </div>
        <div className="revisao-acoes">
          {modo === "hoje" ? (
            <>
              <button className="pequeno" disabled={ocupada === r.id} onClick={() => responder(r, "revisei")}>
                Revisei
              </button>
              <button className="ghost pequeno" disabled={ocupada === r.id} onClick={() => responder(r, "dificil")}>
                Difícil
              </button>
              <button className="link pequeno" disabled={ocupada === r.id} onClick={() => adiar(r)}>
                Adiar
              </button>
            </>
          ) : (
            <button className="ghost pequeno" disabled={ocupada === r.id} onClick={() => responder(r, "revisei")}>
              Já revisei
            </button>
          )}
          <button type="button" className="icone-botao" aria-label={`Excluir a revisão de ${tituloDaRevisao(r)}`} title="Excluir" onClick={() => excluir(r)}>
            ×
          </button>
        </div>
      </li>
    );
  };

  return (
    <>
      <div className="cabecalho-acoes">
        <CabecalhoPagina rotulo="Para não esquecer" titulo="Revisões" />
        {planos.some((p) => p.situacao === "ativo") && <button onClick={() => setCriando(true)}>Nova revisão</button>}
      </div>
      {erro && <p className="error" role="alert">{erro}</p>}
      {aviso && <p className="aviso-ok" role="status">{aviso}</p>}

      <section className="destaque">
        <span className="eyebrow destaque-rotulo">Revisão espaçada · 1, 7 e 30 dias</span>
        <div className="periodos">
          <div className="periodo">
            <span className="periodo-nome">Para hoje</span>
            <span className="periodo-numero">{prazos.paraHoje.length}</span>
            <span className="periodo-info">{prazos.paraHoje.some((r) => r.dataPrevista < hoje) ? "inclui atrasadas" : "revisões"}</span>
          </div>
          <div className="periodo">
            <span className="periodo-nome">Próximos 7 dias</span>
            <span className="periodo-numero">{prazos.proximos7Dias.length}</span>
            <span className="periodo-info">{prazos.depois.length > 0 ? `e mais ${prazos.depois.length} depois` : "revisões"}</span>
          </div>
          <div className="periodo">
            <span className="periodo-nome">Feitas</span>
            <span className="periodo-numero">{feitas.length}</span>
            <span className="periodo-info">nos últimos {DIAS_FEITAS} dias</span>
          </div>
        </div>
      </section>

      {pendentes.length === 0 && feitas.length === 0 ? (
        <section className="card vazio">
          <h2>Nenhuma revisão ainda</h2>
          <p className="muted">
            Ao registrar um estudo com uma aula, deixe “Agendar revisões” ligado: a 1ª revisão aparece aqui no dia seguinte. Registre em{" "}
            <Link href="/inicio">Início</Link> ou na página de um plano.
          </p>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>Para hoje</h2>
            {prazos.paraHoje.length === 0 ? (
              <p className="muted">Tudo em dia. Nenhuma revisão para hoje.</p>
            ) : (
              <ul className="revisoes">
                {prazos.paraHoje.map((r) => item(r, "hoje"))}
              </ul>
            )}
          </section>

          {prazos.proximos7Dias.length > 0 && (
            <section className="card">
              <h2>Próximos 7 dias</h2>
              <ul className="revisoes">
                {prazos.proximos7Dias.map((r) => item(r, "proximo"))}
              </ul>
            </section>
          )}

          {feitas.length > 0 && (
            <section className="card">
              <h2>Feitas recentemente</h2>
              <ul className="recentes">
                {feitas.map((r) => {
                  const p = porId.get(r.planoId);
                  return (
                    <li key={r.id} className="recente feita-item">
                      <span className="cor-ponto" style={{ background: `var(--serie-${p?.cor ?? 1})` }} aria-hidden="true" />
                      <span className="recente-texto">
                        <span>{tituloDaRevisao(r)}</span>
                        <span className="muted">
                          {p?.nome ?? "Plano"} · {rotuloDegrau(r.degrau)} · {r.feitaEm ? rotuloData(dataLocal(new Date(r.feitaEm)), hoje).toLowerCase() : ""}
                        </span>
                      </span>
                      <span className={r.resultado === "dificil" ? "badge dificil" : "badge feito-badge"}>{r.resultado === "dificil" ? "Difícil" : "✓ Revisei"}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </>
      )}

      <Dialogo aberto={criando} onFechar={() => setCriando(false)} titulo="Nova revisão">
        {criando && (
          <FormRevisaoAvulsa
            planos={planos}
            onCancelar={() => setCriando(false)}
            onSalvo={async () => {
              setCriando(false);
              await carregar();
            }}
          />
        )}
      </Dialogo>
    </>
  );
}
