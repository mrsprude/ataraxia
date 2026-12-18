"use client";

// Início: números do dia, blocos planejados para hoje (com "Feito") e estudos recentes.

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Plano } from "@/domain/plano";
import { blocosDoDia, type Bloco, formatarMinutos, horarioFim } from "@/domain/semana";
import {
  agruparPorData,
  dataLocal,
  diaDaSemanaDaData,
  minutosNoDia,
  percentualDoPlanejado,
  rotuloData,
  type SessaoDetalhada,
  situacaoDosBlocos,
  somarDias,
} from "@/domain/sessao";
import { type Frequencia, rotuloDias } from "@/domain/frequencia";
import { buscarFrequencia } from "@/infrastructure/api/frequenciaApi";
import { SupabaseBlocoRepository } from "@/infrastructure/repositorios/blocoRepository";
import { SupabasePlanoRepository } from "@/infrastructure/repositorios/planoRepository";
import { SupabaseRevisaoRepository } from "@/infrastructure/repositorios/revisaoRepository";
import { SupabaseSessaoRepository } from "@/infrastructure/repositorios/sessaoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { PontoCor } from "../planos/Progresso";
import { JanelaRegistrar, type PedidoRegistro } from "../sessoes/JanelaRegistrar";
import { CardRitmo } from "./CardRitmo";

const DIAS_RECENTES = 14;

export function PainelHoje() {
  const [planos, setPlanos] = useState<Plano[] | null>(null);
  const [blocos, setBlocos] = useState<Bloco[]>([]);
  const [sessoes, setSessoes] = useState<SessaoDetalhada[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [pedido, setPedido] = useState<PedidoRegistro | null>(null);
  const [hoje, setHoje] = useState(() => dataLocal(new Date()));
  const [mes, setMes] = useState(() => dataLocal(new Date()).slice(0, 7));
  const [freq, setFreq] = useState<Frequencia | null>(null);
  const [erroFreq, setErroFreq] = useState<string | null>(null);
  const [revisoesHoje, setRevisoesHoje] = useState<number | null>(null);

  // A frequência vem da função Python; se ela falhar, o resto da tela continua funcionando.
  const carregarFrequencia = useCallback(async (chave: string) => {
    try {
      setFreq(await buscarFrequencia(createClient(), chave));
      setErroFreq(null);
    } catch (e) {
      setErroFreq(e instanceof Error ? e.message : "Erro ao calcular a frequência.");
    }
  }, []);

  useEffect(() => {
    void carregarFrequencia(mes);
  }, [carregarFrequencia, mes]);

  const carregar = useCallback(async () => {
    const agora = dataLocal(new Date());
    setHoje(agora);
    try {
      const db = createClient();
      const [p, b, s] = await Promise.all([
        new SupabasePlanoRepository(db).listar(),
        new SupabaseBlocoRepository(db).listar(),
        new SupabaseSessaoRepository(db).listarDesde(somarDias(agora, -(DIAS_RECENTES - 1))),
      ]);
      setPlanos(p);
      setBlocos(b);
      setSessoes(s);
      setErro(null);
      // Revisões para hoje (inclui atrasadas). Se falhar, só some o aviso.
      new SupabaseRevisaoRepository(db)
        .listarPendentes()
        .then((r) => setRevisoesHoje(r.filter((x) => x.dataPrevista <= agora).length))
        .catch(() => setRevisoesHoje(null));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar.");
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function aposRegistrar() {
    await Promise.all([carregar(), carregarFrequencia(mes)]);
  }

  const porId = useMemo(() => new Map((planos ?? []).map((p) => [p.id, p])), [planos]);
  const blocosHoje = blocosDoDia(blocos, diaDaSemanaDaData(hoje));
  const sessoesHoje = sessoes.filter((s) => s.data === hoje);
  const estudadoHoje = minutosNoDia(sessoes, hoje);
  const planejadoHoje = blocosHoje.reduce((t, b) => t + b.minutos, 0);
  const pct = percentualDoPlanejado(estudadoHoje, planejadoHoje);
  const situacao = situacaoDosBlocos(blocosHoje, sessoesHoje);

  if (planos === null) return erro ? <p className="error" role="alert">{erro}</p> : <p className="muted">Carregando…</p>;

  const semPlanos = planos.length === 0;

  return (
    <>
      {erro && <p className="error" role="alert">{erro}</p>}

      <section className="destaque" aria-label="Seus números">
        <span className="eyebrow destaque-rotulo">Seu ritmo</span>
        <div className="periodos">
          <div className="periodo">
            <span className="periodo-nome">Hoje</span>
            <span className="periodo-numero">{formatarMinutos(estudadoHoje)}</span>
            <span className="periodo-info">{planejadoHoje > 0 ? `de ${formatarMinutos(planejadoHoje)} planejados · ${pct}%` : "estudados hoje"}</span>
          </div>
          <div className="periodo">
            <span className="periodo-nome">Frequência</span>
            <span className="periodo-numero">{freq ? freq.sequenciaAtual : "—"}</span>
            <span className="periodo-info">
              {freq ? `${freq.sequenciaAtual === 1 ? "dia seguido" : "dias seguidos"}${!freq.estudouHoje && freq.sequenciaAtual > 0 ? " · estude hoje para somar" : ""}` : "dias seguidos"}
            </span>
          </div>
          <div className="periodo">
            <span className="periodo-nome">Melhor frequência</span>
            <span className="periodo-numero">{freq ? freq.melhorSequencia : "—"}</span>
            <span className="periodo-info">
              {freq ? (freq.melhorSequencia > 0 && freq.melhorSequencia === freq.sequenciaAtual ? "você está no seu recorde!" : `recorde: ${rotuloDias(freq.melhorSequencia)}`) : "seu recorde"}
            </span>
          </div>
        </div>
      </section>

      {semPlanos ? (
        <section className="card vazio">
          <h2>Vamos começar?</h2>
          <p className="muted">Cadastre o seu primeiro plano de estudo. Depois, monte a semana em Planejamento.</p>
          <Link href="/planos" className="botao-link">
            Criar um plano
          </Link>
        </section>
      ) : (
        <div className="inicio-colunas">
          <section className="card">
            <div className="modulo-topo">
              <h2>Planejado para hoje</h2>
              <button className="pequeno" onClick={() => setPedido({ tipo: "novo", inicial: { data: hoje } })}>
                Registrar estudo
              </button>
            </div>
            {revisoesHoje !== null && revisoesHoje > 0 && (
              <Link href="/revisoes" className="link-revisoes">
                <span>{revisoesHoje === 1 ? "1 revisão para hoje" : `${revisoesHoje} revisões para hoje`}</span>
                <span aria-hidden="true">→</span>
              </Link>
            )}
            {situacao.length === 0 ? (
              <p className="muted">
                Nada planejado para hoje. <Link href="/planejamento">Montar a semana</Link>
              </p>
            ) : (
              <ul className="hoje-lista">
                {situacao.map(({ bloco, feito }) => {
                  const p = porId.get(bloco.planoId);
                  return (
                    <li key={bloco.id} className={feito ? "feito" : undefined} style={{ "--cor-plano": `var(--serie-${p?.cor ?? 1})` } as React.CSSProperties}>
                      <span className="hoje-info">
                        <strong>{p?.nome ?? "Plano"}</strong>
                        <span className="muted">
                          {bloco.inicio ? `${bloco.inicio}–${horarioFim(bloco.inicio, bloco.minutos)} · ` : ""}
                          {formatarMinutos(bloco.minutos)}
                          {bloco.nota ? ` · ${bloco.nota}` : ""}
                        </span>
                      </span>
                      {feito ? (
                        <span className="badge feito-badge">✓ Feito</span>
                      ) : (
                        <span className="hoje-acoes">
                          {p?.situacao === "ativo" && (
                            <Link href={`/foco?plano=${p.id}`} className="botao-link pequeno" aria-label={`Focar em ${p.nome}`}>
                              Focar
                            </Link>
                          )}
                          <button
                            type="button"
                            className="ghost pequeno"
                            onClick={() => setPedido({ tipo: "novo", inicial: { planoId: bloco.planoId, minutos: bloco.minutos, data: hoje, nota: bloco.nota } })}
                          >
                            Feito
                          </button>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card">
            <h2>Estudos recentes</h2>
            {sessoes.length === 0 ? (
              <p className="muted">Nenhum estudo registrado nos últimos {DIAS_RECENTES} dias.</p>
            ) : (
              agruparPorData(sessoes).map((dia) => (
                <div key={dia.data} className="recentes-dia">
                  <div className="recentes-topo">
                    <span className="recentes-data">{rotuloData(dia.data, hoje)}</span>
                    <span className="muted">{formatarMinutos(dia.minutos)}</span>
                  </div>
                  <ul className="recentes">
                    {dia.sessoes.map((s) => {
                      const p = porId.get(s.planoId);
                      return (
                        <li key={s.id}>
                          <button type="button" className="recente" onClick={() => setPedido({ tipo: "editar", sessao: s })} aria-label={`Corrigir registro de ${p?.nome ?? "estudo"}`}>
                            <PontoCor cor={p?.cor ?? 1} />
                            <span className="recente-texto">
                              <span>{p?.nome ?? "Plano"}</span>
                              {(s.aulaTitulo || s.nota) && <span className="muted">{[s.aulaTitulo, s.nota].filter(Boolean).join(" · ")}</span>}
                            </span>
                            <span className="recente-min">{formatarMinutos(s.minutos)}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </section>
        </div>
      )}

      {!semPlanos && <CardRitmo freq={freq} erro={erroFreq} planos={planos} onTrocarMes={setMes} />}

      <JanelaRegistrar pedido={pedido} planos={planos} onFechar={() => setPedido(null)} onSalvo={aposRegistrar} />
    </>
  );
}
