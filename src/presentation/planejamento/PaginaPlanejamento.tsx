"use client";

// Tela "Planejamento": a semana-modelo, com blocos por dia, totais e gráfico de horas por plano.

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { adicionarBloco } from "@/application/adicionarBloco";
import { copiarDia } from "@/application/copiarDia";
import { editarBloco } from "@/application/editarBloco";
import { removerBloco } from "@/application/removerBloco";
import type { Plano } from "@/domain/plano";
import {
  type Bloco,
  blocosDoDia,
  blocosSobrepostos,
  DIAS,
  type DiaSemana,
  diaDaSemana,
  formatarMinutos,
  horarioFim,
  NOMES_DIAS,
  NOMES_DIAS_CURTOS,
  totalDaSemana,
  totalPorDia,
  totalPorPlano,
} from "@/domain/semana";
import { SupabaseBlocoRepository } from "@/infrastructure/repositorios/blocoRepository";
import { SupabasePlanoRepository } from "@/infrastructure/repositorios/planoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Dialogo } from "../Dialogo";
import { CabecalhoPagina } from "../EmBreve";
import { BarrasHorizontais } from "../graficos/BarrasHorizontais";
import { FormBloco } from "./FormBloco";
import { FormCopiarDia } from "./FormCopiarDia";

type Edicao = { tipo: "novo"; dia: DiaSemana } | { tipo: "editar"; bloco: Bloco } | { tipo: "copiar"; dia: DiaSemana } | null;

const blocos$ = () => new SupabaseBlocoRepository(createClient());

export function PaginaPlanejamento() {
  const [planos, setPlanos] = useState<Plano[] | null>(null);
  const [blocos, setBlocos] = useState<Bloco[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [edicao, setEdicao] = useState<Edicao>(null);
  const [hoje, setHoje] = useState<DiaSemana | null>(null);

  const carregar = useCallback(async () => {
    try {
      const db = createClient();
      const [p, b] = await Promise.all([new SupabasePlanoRepository(db).listar(), new SupabaseBlocoRepository(db).listar()]);
      setPlanos(p);
      setBlocos(b);
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar.");
    }
  }, []);

  useEffect(() => {
    void carregar();
    setHoje(diaDaSemana(new Date()));
  }, [carregar]);

  const porId = useMemo(() => new Map((planos ?? []).map((p) => [p.id, p])), [planos]);
  const ativos = (planos ?? []).filter((p) => p.situacao === "ativo");
  const sobrepostos = useMemo(() => blocosSobrepostos(blocos), [blocos]);
  const totaisDia = totalPorDia(blocos);
  const total = totalDaSemana(blocos);
  const diasComEstudo = totaisDia.filter((t) => t > 0).length;

  async function fecharERecarregar() {
    setEdicao(null);
    await carregar();
  }

  if (planos === null) return erro ? <p className="error" role="alert">{erro}</p> : <p className="muted">Carregando…</p>;

  if (planos.length === 0) {
    return (
      <>
        <CabecalhoPagina rotulo="Sua semana" titulo="Planejamento" />
        <section className="card vazio">
          <h2>Primeiro, cadastre um plano de estudo</h2>
          <p className="muted">O planejamento distribui os seus planos pelos dias da semana.</p>
          <Link href="/planos" className="botao-link">
            Ir para Planos de estudo
          </Link>
        </section>
      </>
    );
  }

  // Planos que aparecem no formulário: os ativos, mais o do próprio bloco em edição.
  const opcoesPlano = (atual?: string) => (planos ?? []).filter((p) => p.situacao === "ativo" || p.id === atual);

  return (
    <>
      <CabecalhoPagina rotulo="Sua semana" titulo="Planejamento" />
      {erro && <p className="error" role="alert">{erro}</p>}

      <section className="destaque">
        <span className="eyebrow destaque-rotulo">Semana-modelo</span>
        <div className="resumo-semana">
          <div className="periodos resumo-numeros">
            <div className="periodo">
              <span className="periodo-nome">Planejado</span>
              <span className="periodo-numero">{formatarMinutos(total)}</span>
              <span className="periodo-info">por semana</span>
            </div>
            <div className="periodo">
              <span className="periodo-nome">Dias de estudo</span>
              <span className="periodo-numero">{diasComEstudo}</span>
              <span className="periodo-info">{diasComEstudo > 0 ? `média de ${formatarMinutos(Math.round(total / diasComEstudo))} por dia` : "de 7"}</span>
            </div>
          </div>
          <div className="periodo resumo-grafico">
            <span className="periodo-nome">Horas por plano</span>
            {total === 0 ? (
              <span className="periodo-info">Adicione blocos para ver a divisão.</span>
            ) : (
              <BarrasHorizontais
                titulo="Horas planejadas por plano"
                itens={totalPorPlano(blocos).map((t) => {
                  const p = porId.get(t.planoId);
                  return { chave: t.planoId, rotulo: p?.nome ?? "Plano", valor: t.minutos, textoValor: formatarMinutos(t.minutos), cor: p?.cor ?? 1 };
                })}
              />
            )}
          </div>
        </div>
      </section>

      {ativos.length === 0 && (
        <p className="aviso">
          Nenhum plano ativo. Para adicionar blocos, reative um plano em <Link href="/planos">Planos de estudo</Link>.
        </p>
      )}

      <div className="semana">
        {DIAS.map((dia) => {
          const doDia = blocosDoDia(blocos, dia);
          return (
            <section key={dia} className={dia === hoje ? "dia hoje" : "dia"} aria-labelledby={`dia-${dia}`}>
              <header className="dia-topo">
                <h2 id={`dia-${dia}`}>
                  <span className="dia-nome-longo">{NOMES_DIAS[dia]}</span>
                  <span className="dia-nome-curto" aria-hidden="true">
                    {NOMES_DIAS_CURTOS[dia]}
                  </span>
                  {dia === hoje && <span className="badge hoje-badge">hoje</span>}
                </h2>
                <span className="dia-total">{totaisDia[dia] > 0 ? formatarMinutos(totaisDia[dia]) : "—"}</span>
              </header>

              <ul className="blocos">
                {doDia.map((b) => {
                  const p = porId.get(b.planoId);
                  return (
                    <li key={b.id}>
                      <button
                        type="button"
                        className="bloco"
                        style={{ "--cor-plano": `var(--serie-${p?.cor ?? 1})` } as React.CSSProperties}
                        onClick={() => setEdicao({ tipo: "editar", bloco: b })}
                        aria-label={`Editar ${p?.nome ?? "bloco"}, ${formatarMinutos(b.minutos)}${b.inicio ? ` às ${b.inicio}` : ""}`}
                      >
                        <span className="bloco-nome">{p?.nome ?? "Plano"}</span>
                        <span className="bloco-tempo">
                          {b.inicio ? `${b.inicio}–${horarioFim(b.inicio, b.minutos)} · ` : ""}
                          {formatarMinutos(b.minutos)}
                        </span>
                        {b.nota && <span className="bloco-nota">{b.nota}</span>}
                        {p && p.situacao !== "ativo" && <span className="bloco-alerta">Plano pausado ou concluído</span>}
                        {sobrepostos.has(b.id) && <span className="bloco-alerta">⚠ Cruza com outro horário</span>}
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="dia-acoes">
                <button type="button" className="ghost pequeno" disabled={ativos.length === 0} onClick={() => setEdicao({ tipo: "novo", dia })}>
                  + Adicionar
                </button>
                {doDia.length > 0 && (
                  <button type="button" className="link pequeno" onClick={() => setEdicao({ tipo: "copiar", dia })}>
                    Copiar dia…
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <Dialogo
        aberto={edicao !== null}
        onFechar={() => setEdicao(null)}
        titulo={
          edicao?.tipo === "novo"
            ? `Novo bloco · ${NOMES_DIAS[edicao.dia]}`
            : edicao?.tipo === "editar"
              ? "Editar bloco"
              : edicao?.tipo === "copiar"
                ? `Copiar ${NOMES_DIAS[edicao.dia].toLowerCase()}`
                : ""
        }
      >
        {edicao?.tipo === "novo" && (
          <FormBloco
            planos={opcoesPlano()}
            inicial={{ planoId: ativos.length === 1 ? ativos[0].id : "", dia: edicao.dia, minutos: 60, inicio: null, nota: null }}
            onCancelar={() => setEdicao(null)}
            onSalvar={async (dados) => {
              const r = await adicionarBloco(blocos$(), dados);
              if (r.ok) await fecharERecarregar();
              return r;
            }}
          />
        )}
        {edicao?.tipo === "editar" && (
          <FormBloco
            planos={opcoesPlano(edicao.bloco.planoId)}
            inicial={edicao.bloco}
            onCancelar={() => setEdicao(null)}
            onSalvar={async (dados) => {
              const r = await editarBloco(blocos$(), edicao.bloco.id, dados);
              if (r.ok) await fecharERecarregar();
              return r;
            }}
            onRemover={async () => {
              if (!window.confirm("Remover este bloco da semana?")) return;
              const r = await removerBloco(blocos$(), edicao.bloco.id);
              if (r.ok) await fecharERecarregar();
              else setErro(r.erro);
            }}
          />
        )}
        {edicao?.tipo === "copiar" && (
          <FormCopiarDia
            origem={edicao.dia}
            onCancelar={() => setEdicao(null)}
            onCopiar={async (destinos, substituir) => {
              const r = await copiarDia(blocos$(), { origem: edicao.dia, destinos, substituir }, blocos);
              if (r.ok) await fecharERecarregar();
              return r;
            }}
          />
        )}
      </Dialogo>
    </>
  );
}
