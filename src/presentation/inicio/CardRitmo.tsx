"use client";

// Card do Início com duas abas: "Calendário" (mês) e "Frequência" (números e semanas).

import { useEffect, useState } from "react";
import { type Frequencia, mesVizinho, nomeDoMes, rotuloDias } from "@/domain/frequencia";
import type { Plano } from "@/domain/plano";
import { formatarMinutos } from "@/domain/semana";
import { rotuloData, type SessaoDetalhada } from "@/domain/sessao";
import { SupabaseSessaoRepository } from "@/infrastructure/repositorios/sessaoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { BarrasSemanas } from "../graficos/BarrasSemanas";
import { PontoCor } from "../planos/Progresso";
import { CalendarioMes } from "./CalendarioMes";

type Props = {
  freq: Frequencia | null;
  erro: string | null;
  planos: Plano[];
  onTrocarMes: (chave: string) => void;
};

export function CardRitmo({ freq, erro, planos, onTrocarMes }: Props) {
  const [aba, setAba] = useState<"calendario" | "frequencia">("calendario");
  const [dia, setDia] = useState<string | null>(null);
  const [doDia, setDoDia] = useState<SessaoDetalhada[] | null>(null);

  useEffect(() => {
    if (!dia) return;
    let ativo = true;
    setDoDia(null);
    new SupabaseSessaoRepository(createClient())
      .listarDoDia(dia)
      .then((s) => ativo && setDoDia(s))
      .catch(() => ativo && setDoDia([]));
    return () => {
      ativo = false;
    };
  }, [dia]);

  const porId = new Map(planos.map((p) => [p.id, p]));
  const anterior = freq ? mesVizinho(freq.mes.ano, freq.mes.mes, -1) : null;
  const proximo = freq ? mesVizinho(freq.mes.ano, freq.mes.mes, 1) : null;
  const ehMesAtual = freq ? freq.hoje.slice(0, 7) === `${freq.mes.ano}-${String(freq.mes.mes).padStart(2, "0")}` : true;

  return (
    <section className="card ritmo">
      <div className="ritmo-topo">
        <div className="abas abas-compactas" role="tablist" aria-label="Ritmo de estudos">
          <button type="button" role="tab" id="aba-cal" aria-controls="painel-cal" aria-selected={aba === "calendario"} className={aba === "calendario" ? "aba ativa" : "aba"} onClick={() => setAba("calendario")}>
            Calendário
          </button>
          <button type="button" role="tab" id="aba-freq" aria-controls="painel-freq" aria-selected={aba === "frequencia"} className={aba === "frequencia" ? "aba ativa" : "aba"} onClick={() => setAba("frequencia")}>
            Frequência
          </button>
        </div>
        {freq && (
          <div className="mes-nav">
            <button type="button" className="icone-botao" aria-label="Mês anterior" onClick={() => anterior && (setDia(null), onTrocarMes(anterior.chave))}>
              ‹
            </button>
            <span className="mes-nome">{nomeDoMes(freq.mes.ano, freq.mes.mes)}</span>
            <button type="button" className="icone-botao" aria-label="Próximo mês" disabled={ehMesAtual} onClick={() => proximo && (setDia(null), onTrocarMes(proximo.chave))}>
              ›
            </button>
          </div>
        )}
      </div>

      {erro && <p className="error" role="alert">{erro}</p>}
      {!freq && !erro && <p className="muted">Carregando…</p>}

      {freq && aba === "calendario" && (
        <div role="tabpanel" id="painel-cal" aria-labelledby="aba-cal">
          <CalendarioMes freq={freq} diaEscolhido={dia} onEscolherDia={(d) => setDia(d === dia ? null : d)} />
          {dia && (
            <div className="dia-detalhe">
              <h3>{rotuloData(dia, freq.hoje)}</h3>
              {doDia === null ? (
                <p className="muted">Carregando…</p>
              ) : doDia.length === 0 ? (
                <p className="muted">Nenhum estudo registrado neste dia.</p>
              ) : (
                <ul className="recentes">
                  {doDia.map((s) => {
                    const p = porId.get(s.planoId);
                    return (
                      <li key={s.id} className="recente">
                        <PontoCor cor={p?.cor ?? 1} />
                        <span className="recente-texto">
                          <span>{p?.nome ?? "Plano"}</span>
                          {(s.aulaTitulo || s.nota) && <span className="muted">{[s.aulaTitulo, s.nota].filter(Boolean).join(" · ")}</span>}
                        </span>
                        <span className="recente-min">{formatarMinutos(s.minutos)}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      )}

      {freq && aba === "frequencia" && (
        <div role="tabpanel" id="painel-freq" aria-labelledby="aba-freq">
          <div className="grid numeros-mes">
            <div className="numero-mes">
              <small>Dias de estudo no mês</small>
              <strong>{freq.mes.diasEstudados}</strong>
            </div>
            <div className="numero-mes">
              <small>Total no mês</small>
              <strong>{formatarMinutos(freq.mes.minutos)}</strong>
            </div>
            <div className="numero-mes">
              <small>Média por dia de estudo</small>
              <strong>{freq.mes.mediaPorDiaEstudado > 0 ? formatarMinutos(freq.mes.mediaPorDiaEstudado) : "—"}</strong>
            </div>
          </div>
          <h3 className="grafico-titulo">Últimas 8 semanas</h3>
          <BarrasSemanas semanas={freq.semanas} />
          <p className="dica muted">
            {freq.regra === "folga_nao_quebra"
              ? `Sequência atual: ${rotuloDias(freq.sequenciaAtual)}. Dias sem nada planejado na sua semana são folga: não quebram a sequência. Hoje só conta quando você estudar.`
              : `Sequência atual: ${rotuloDias(freq.sequenciaAtual)}. Sua semana-modelo está vazia, então todo dia conta. Monte a semana em Planejamento para ter dias de folga.`}
          </p>
        </div>
      )}
    </section>
  );
}
