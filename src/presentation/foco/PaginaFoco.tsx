"use client";

// Tela "Foco": escolhe o plano, conta o tempo e, ao terminar, abre o registro preenchido.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  continuar,
  duracaoDaFase,
  faseTerminou,
  type Foco,
  minutosDeFoco,
  mostrador,
  pausaEhLonga,
  pausar,
  proximaFase,
  tempoDaFase,
} from "@/domain/foco";
import type { Plano } from "@/domain/plano";
import { formatarMinutos } from "@/domain/semana";
import { FocoLocal, type PreferenciasFoco, PREFERENCIAS_PADRAO } from "@/infrastructure/navegador/focoLocal";
import { prepararSom, tocarAviso } from "@/infrastructure/navegador/som";
import { SupabasePlanoRepository } from "@/infrastructure/repositorios/planoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { CabecalhoPagina } from "../EmBreve";
import { PontoCor } from "../planos/Progresso";
import { JanelaRegistrar, type PedidoRegistro } from "../sessoes/JanelaRegistrar";
import { FormFoco } from "./FormFoco";
import { Relogio } from "./Relogio";
import { useTelaAcesa } from "./useTelaAcesa";

export function PaginaFoco({ planoInicial }: { planoInicial: string | null }) {
  const [planos, setPlanos] = useState<Plano[] | null>(null);
  const [local, setLocal] = useState<FocoLocal | null>(null);
  const [foco, setFoco] = useState<Foco | null>(null);
  const [preferencias, setPreferencias] = useState<PreferenciasFoco>(PREFERENCIAS_PADRAO);
  const [agora, setAgora] = useState(() => Date.now());
  const [pedido, setPedido] = useState<PedidoRegistro | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    (async () => {
      const db = createClient();
      const [{ data }, lista] = await Promise.all([db.auth.getSession(), new SupabasePlanoRepository(db).listar()]);
      if (!data.session) throw new Error("Sua sessão expirou. Entre de novo.");
      if (!ativo) return;
      const guardado = new FocoLocal(data.session.user.id, window.localStorage);
      const emAndamento = guardado.lerFoco();
      setLocal(guardado);
      setPreferencias(guardado.lerPreferencias());
      setFoco(emAndamento);
      if (emAndamento && planoInicial && planoInicial !== emAndamento.planoId) {
        setAviso("Você já tem um foco em andamento. Termine ou descarte este antes de começar outro.");
      }
      setAgora(Date.now());
      setPlanos(lista);
    })().catch((e) => ativo && setErro(e instanceof Error ? e.message : "Erro ao carregar."));
    return () => {
      ativo = false;
    };
  }, [planoInicial]);

  // Outra aba mudou o foco: acompanha, para não registrar o mesmo tempo duas vezes.
  useEffect(() => {
    if (!local) return;
    const aoMudar = (e: StorageEvent) => {
      if (e.key !== null && e.key !== local.chaveFoco) return;
      setFoco(local.lerFoco());
      setPedido(null);
      setAgora(Date.now());
    };
    window.addEventListener("storage", aoMudar);
    return () => window.removeEventListener("storage", aoMudar);
  }, [local]);

  const terminou = foco !== null && faseTerminou(foco, agora);
  const contando = foco !== null && foco.desde !== null && !terminou;

  // Só redesenha a tela: o tempo em si vem do horário de início.
  useEffect(() => {
    if (!contando) return;
    const atualizar = () => setAgora(Date.now());
    const relogio = setInterval(atualizar, 500);
    document.addEventListener("visibilitychange", atualizar);
    return () => {
      clearInterval(relogio);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [contando]);

  useTelaAcesa(contando);

  // Esconde o menu enquanto conta.
  useEffect(() => {
    document.body.classList.toggle("em-foco", contando);
    return () => document.body.classList.remove("em-foco");
  }, [contando]);

  // Som só quando a fase acaba com a tela aberta (não ao reabrir uma fase já encerrada).
  const estavaContando = useRef(false);
  useEffect(() => {
    if (terminou && estavaContando.current && preferencias.som) tocarAviso();
    estavaContando.current = contando;
  }, [terminou, contando, preferencias.som]);

  const tempo = foco ? mostrador(foco, agora) : null;
  const fase = foco?.fase ?? null;
  useEffect(() => {
    if (!tempo) return;
    document.title = terminou ? `⏰ Fim ${fase === "pausa" ? "da pausa" : "do foco"} · Ataraxia` : `${tempo} · ${fase === "pausa" ? "Pausa" : "Foco"} · Ataraxia`;
    return () => {
      document.title = "Ataraxia";
    };
  }, [tempo, fase, terminou]);

  const mudar = useCallback(
    (novo: Foco | null) => {
      setAgora(Date.now());
      setFoco(novo);
      if (local && !local.gravarFoco(novo)) setErro("O navegador não deixou guardar o tempo. Não feche nem recarregue esta página.");
    },
    [local]
  );

  function iniciar(novo: Foco, p: PreferenciasFoco) {
    prepararSom();
    setErro(null);
    setAviso(null);
    setPreferencias(p);
    local?.gravarPreferencias(p);
    mudar(novo);
  }

  function retomar(f: Foco, acao: typeof continuar) {
    prepararSom();
    setAviso(null);
    mudar(acao(f, Date.now()));
  }

  function terminar(f: Foco) {
    const instante = Date.now();
    const parado = pausar(f, instante);
    const minutos = minutosDeFoco(parado, instante);
    mudar(parado);
    if (minutos === 0) {
      setAviso("Ainda não deu 1 minuto de foco. Continue ou descarte.");
      return;
    }
    setAviso(null);
    const plano = planos?.some((p) => p.id === f.planoId) ? { planoId: f.planoId } : {};
    setPedido({ tipo: "novo", inicial: { ...plano, minutos, data: f.dia } });
  }

  function descartar() {
    if (!window.confirm("Descartar este foco? O tempo não será registrado.")) return;
    setAviso(null);
    mudar(null);
  }

  if (planos === null) return erro ? <p className="error" role="alert">{erro}</p> : <p className="muted">Carregando…</p>;

  const ativos = planos.filter((p) => p.situacao === "ativo");
  const plano = planos.find((p) => p.id === foco?.planoId);
  const duracao = foco ? duracaoDaFase(foco) : null;
  const total = foco ? minutosDeFoco(foco, agora) : 0;

  let rotulo = "Foco";
  if (foco?.fase === "pausa") rotulo = pausaEhLonga(foco) ? "Pausa longa" : "Pausa";
  if (terminou) rotulo = foco?.fase === "pausa" ? "Fim da pausa" : "Fim do foco";
  else if (foco && !contando) rotulo += " · parado";

  return (
    <>
      {!contando && <CabecalhoPagina rotulo="Sem ruído" titulo="Foco" />}
      {erro && <p className="error" role="alert">{erro}</p>}
      {aviso && <p className="aviso-ok" role="status">{aviso}</p>}

      {foco && tempo ? (
        <section className="foco-tela">
          <h2 className="foco-plano">
            <PontoCor cor={plano?.cor ?? 1} />
            {plano?.nome ?? "Plano"}
          </h2>
          <Relogio texto={tempo} rotulo={rotulo} progresso={duracao === null ? null : tempoDaFase(foco, agora) / duracao} />
          <p className="muted" role="status">
            {terminou
              ? foco.fase === "foco"
                ? "Bom trabalho! Hora de descansar um pouco."
                : "Vamos voltar?"
              : foco.modo === "pomodoro"
                ? `${foco.ciclos === 1 ? "1 foco completo" : `${foco.ciclos} focos completos`}`
                : ""}
          </p>
          <div className="foco-acoes">
            {terminou || (foco.fase === "pausa" && contando) ? (
              <button type="button" onClick={() => retomar(foco, proximaFase)}>
                {foco.fase === "foco" ? "Começar pausa" : "Voltar ao foco"}
              </button>
            ) : contando ? (
              <button type="button" onClick={() => mudar(pausar(foco, Date.now()))}>
                Pausar
              </button>
            ) : (
              <button type="button" onClick={() => retomar(foco, continuar)}>
                Continuar
              </button>
            )}
            <button type="button" className="ghost" onClick={() => terminar(foco)}>
              Terminar
            </button>
            {!contando && (
              <button type="button" className="ghost perigo" onClick={descartar}>
                Descartar
              </button>
            )}
          </div>
          {!contando && total > 0 && <p className="muted">{formatarMinutos(total)} de foco até agora</p>}
        </section>
      ) : ativos.length === 0 ? (
        <section className="card vazio">
          <h2>Primeiro, um plano</h2>
          <p className="muted">Para usar o foco, você precisa de um plano de estudo ativo.</p>
          <Link href="/planos" className="botao-link">
            Ver planos
          </Link>
        </section>
      ) : (
        <FormFoco planos={ativos} planoInicial={planoInicial} preferencias={preferencias} onIniciar={iniciar} />
      )}

      <JanelaRegistrar
        pedido={pedido}
        planos={planos}
        onFechar={() => setPedido(null)}
        onSalvo={() => {
          mudar(null);
          setAviso("Estudo registrado. Ele já aparece no Início.");
        }}
      />
    </>
  );
}
