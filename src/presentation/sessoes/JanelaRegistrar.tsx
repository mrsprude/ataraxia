"use client";

// Janela "Registrar estudo" (nova sessão ou correção de uma existente).
// Usada no Início e na página de cada plano.

import { useEffect, useState } from "react";
import { editarSessao } from "@/application/editarSessao";
import { registrarSessao } from "@/application/registrarSessao";
import { removerSessao } from "@/application/removerSessao";
import type { Aula, Plano } from "@/domain/plano";
import { formatarMinutos } from "@/domain/semana";
import { type DadosSessao, dataLocal, type Sessao } from "@/domain/sessao";
import { SupabasePlanoRepository } from "@/infrastructure/repositorios/planoRepository";
import { SupabaseRevisaoRepository } from "@/infrastructure/repositorios/revisaoRepository";
import { SupabaseSessaoRepository } from "@/infrastructure/repositorios/sessaoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Dialogo } from "../Dialogo";

const DURACOES = [15, 30, 45, 60, 90, 120];

export type PedidoRegistro = { tipo: "novo"; inicial: Partial<DadosSessao> } | { tipo: "editar"; sessao: Sessao };

type Props = {
  pedido: PedidoRegistro | null;
  planos: Plano[];
  onFechar: () => void;
  /** Chamado depois de salvar ou apagar (para a tela recarregar). */
  onSalvo: () => Promise<void> | void;
};

export function JanelaRegistrar({ pedido, planos, onFechar, onSalvo }: Props) {
  return (
    <Dialogo aberto={pedido !== null} onFechar={onFechar} titulo={pedido?.tipo === "editar" ? "Corrigir registro" : "Registrar estudo"}>
      {pedido && <FormSessao key={pedido.tipo === "editar" ? pedido.sessao.id : JSON.stringify(pedido.inicial)} pedido={pedido} planos={planos} onFechar={onFechar} onSalvo={onSalvo} />}
    </Dialogo>
  );
}

function FormSessao({ pedido, planos, onFechar, onSalvo }: { pedido: PedidoRegistro } & Omit<Props, "pedido">) {
  const base: Partial<DadosSessao> = pedido.tipo === "editar" ? pedido.sessao : pedido.inicial;
  const hoje = dataLocal(new Date());
  const ativos = planos.filter((p) => p.situacao === "ativo" || p.id === base.planoId);

  const [planoId, setPlanoId] = useState(base.planoId ?? (ativos.length === 1 ? ativos[0].id : ""));
  const [aulaId, setAulaId] = useState(base.aulaId ?? "");
  const [data, setData] = useState(base.data ?? hoje);
  const [minutos, setMinutos] = useState(String(base.minutos ?? 30));
  const [nota, setNota] = useState(base.nota ?? "");
  const [marcarAula, setMarcarAula] = useState(true);
  // null = ainda não mexeu: liga sozinho quando há aula escolhida.
  const [agendarEscolha, setAgendarEscolha] = useState<boolean | null>(null);
  const [assuntoRevisao, setAssuntoRevisao] = useState("");
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  // Aulas do plano escolhido (para "qual aula você estudou?").
  useEffect(() => {
    let ativo = true;
    setAulas([]);
    if (!planoId) return;
    new SupabasePlanoRepository(createClient())
      .buscar(planoId)
      .then((r) => {
        if (ativo) setAulas(r?.aulas ?? []);
      })
      .catch(() => undefined);
    return () => {
      ativo = false;
    };
  }, [planoId]);

  const pendentes = aulas.filter((a) => a.concluidaEm === null);
  const concluidas = aulas.filter((a) => a.concluidaEm !== null);
  const aulaEscolhida = aulas.find((a) => a.id === aulaId);
  const rotuloAula = (a: Aula) => (a.modulo ? `${a.modulo} · ${a.titulo}` : a.titulo);
  const agendarRevisao = agendarEscolha ?? aulaId !== "";

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const db = createClient();
    const sessoes = new SupabaseSessaoRepository(db);
    const entrada = { planoId, aulaId, data, minutos, nota };
    const r =
      pedido.tipo === "editar"
        ? await editarSessao(sessoes, pedido.sessao.id, entrada)
        : await registrarSessao(
            { sessoes, planos: new SupabasePlanoRepository(db), revisoes: new SupabaseRevisaoRepository(db) },
            { ...entrada, marcarAula, agendarRevisao, assuntoRevisao: assuntoRevisao || nota }
          );
    if (r.ok) {
      await onSalvo();
      onFechar();
    } else {
      setErro(r.erro);
      setSalvando(false);
    }
  }

  async function apagar() {
    if (pedido.tipo !== "editar" || !window.confirm("Apagar este registro de estudo?")) return;
    setSalvando(true);
    const r = await removerSessao(new SupabaseSessaoRepository(createClient()), pedido.sessao.id);
    if (r.ok) {
      await onSalvo();
      onFechar();
    } else {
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
          Dia
          <input type="date" required max={hoje} value={data} onChange={(e) => setData(e.target.value)} />
        </label>
      </div>

      <fieldset className="duracao">
        <legend>Quanto tempo?</legend>
        <div className="chips">
          {DURACOES.map((d) => (
            <button key={d} type="button" className={Number(minutos) === d ? "chip ativo" : "chip"} aria-pressed={Number(minutos) === d} onClick={() => setMinutos(String(d))}>
              {formatarMinutos(d)}
            </button>
          ))}
        </div>
        <label className="duracao-livre">
          ou em minutos
          <input type="number" inputMode="numeric" min={1} max={720} required value={minutos} onChange={(e) => setMinutos(e.target.value)} />
        </label>
      </fieldset>

      {aulas.length > 0 && (
        <label>
          Qual aula? (opcional)
          <select value={aulaId} onChange={(e) => setAulaId(e.target.value)}>
            <option value="">Nenhuma aula específica</option>
            {pendentes.length > 0 && (
              <optgroup label="Ainda não concluídas">
                {pendentes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {rotuloAula(a)}
                  </option>
                ))}
              </optgroup>
            )}
            {concluidas.length > 0 && (
              <optgroup label="Já concluídas">
                {concluidas.map((a) => (
                  <option key={a.id} value={a.id}>
                    {rotuloAula(a)}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
        </label>
      )}
      {pedido.tipo === "novo" && aulaEscolhida && aulaEscolhida.concluidaEm === null && (
        <label className="caixa">
          <input type="checkbox" checked={marcarAula} onChange={(e) => setMarcarAula(e.target.checked)} />
          Marcar “{aulaEscolhida.titulo}” como concluída
        </label>
      )}

      {pedido.tipo === "novo" && (
        <div className="revisao-opcao">
          <label className="caixa">
            <input type="checkbox" checked={agendarRevisao} onChange={(e) => setAgendarEscolha(e.target.checked)} />
            Agendar revisões (amanhã, depois 7 e 30 dias)
          </label>
          {agendarRevisao && !aulaId && (
            <label>
              O que revisar?
              <input maxLength={200} value={assuntoRevisao} placeholder={nota || "Ex.: verbos irregulares"} onChange={(e) => setAssuntoRevisao(e.target.value)} />
            </label>
          )}
        </div>
      )}

      <label>
        Nota (opcional)
        <input maxLength={200} value={nota} placeholder="Ex.: exercícios 1 a 5, revisei o vocabulário" onChange={(e) => setNota(e.target.value)} />
      </label>

      {erro && <p className="error" role="alert">{erro}</p>}
      <div className="acoes">
        <button disabled={salvando}>{salvando ? "Salvando…" : pedido.tipo === "editar" ? "Salvar" : "Registrar"}</button>
        <button type="button" className="ghost" onClick={onFechar} disabled={salvando}>
          Cancelar
        </button>
        {pedido.tipo === "editar" && (
          <button type="button" className="ghost perigo empurra" onClick={apagar} disabled={salvando}>
            Apagar registro
          </button>
        )}
      </div>
    </form>
  );
}
