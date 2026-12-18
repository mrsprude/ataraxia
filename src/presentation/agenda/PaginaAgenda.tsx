"use client";

// Tela "Agenda": ativa o link .ics e ensina a assinar no Google Agenda e no iCloud.

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ativarAgenda } from "@/application/ativarAgenda";
import { desativarAgenda } from "@/application/desativarAgenda";
import type { Resultado } from "@/application/resultado";
import { trocarLinkAgenda } from "@/application/trocarLinkAgenda";
import { contarBlocosDaAgenda, enderecoSoLocal, linksDaAgenda } from "@/domain/agenda";
import { SupabaseAgendaRepository } from "@/infrastructure/repositorios/agendaRepository";
import { SupabaseBlocoRepository } from "@/infrastructure/repositorios/blocoRepository";
import { SupabasePlanoRepository } from "@/infrastructure/repositorios/planoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { CabecalhoPagina } from "../EmBreve";

type Dados = { codigo: string | null; vao: number; semHorario: number };

export function PaginaAgenda() {
  const [dados, setDados] = useState<Dados | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [ocupada, setOcupada] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const db = createClient();
      const [codigo, blocos, planos] = await Promise.all([
        new SupabaseAgendaRepository(db).meuCodigo(),
        new SupabaseBlocoRepository(db).listar(),
        new SupabasePlanoRepository(db).listar(),
      ]);
      setDados({ codigo, ...contarBlocosDaAgenda(blocos, planos) });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar.");
    }
  }, []);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  async function agir(acao: (repo: SupabaseAgendaRepository) => Promise<Resultado<string> | Resultado>, mensagem: string) {
    setOcupada(true);
    setErro(null);
    setAviso(null);
    const r = await acao(new SupabaseAgendaRepository(createClient()));
    await carregar(); // mesmo com erro: a troca pode ter parado no meio
    if (r.ok) setAviso(mensagem);
    else setErro(r.erro);
    setOcupada(false);
  }

  async function copiar(link: string) {
    setErro(null);
    try {
      await navigator.clipboard.writeText(link);
      setAviso("Link copiado.");
    } catch {
      setErro("O navegador não deixou copiar. Selecione o link e copie à mão.");
    }
  }

  if (dados === null) return erro ? <p className="error" role="alert">{erro}</p> : <p className="muted">Carregando…</p>;

  // Só roda no navegador: os dados chegam depois do primeiro desenho da tela.
  const links = dados.codigo ? linksDaAgenda(window.location.origin, dados.codigo) : null;
  const local = enderecoSoLocal(window.location.hostname);

  return (
    <>
      <CabecalhoPagina rotulo="Google Agenda e iCloud" titulo="Agenda" />
      {erro && <p className="error" role="alert">{erro}</p>}
      {aviso && <p className="aviso-ok" role="status">{aviso}</p>}

      <section className="card agenda-card">
        <h2>{links ? "Seu link da agenda" : "Leve seus estudos para a sua agenda"}</h2>
        <p className="muted">
          Vão para a agenda os blocos da semana <strong>com horário</strong>, repetidos toda semana, e as revisões pendentes, como evento de dia inteiro.
        </p>
        <p>
          {dados.vao === 1 ? "1 bloco vai" : `${dados.vao} blocos vão`} para a agenda.
          {dados.semHorario > 0 && (
            <>
              {" "}
              {dados.semHorario === 1 ? "1 bloco está sem horário e fica de fora" : `${dados.semHorario} blocos estão sem horário e ficam de fora`}: ajuste no{" "}
              <Link href="/planejamento">Planejamento</Link>.
            </>
          )}
        </p>

        {links ? (
          <>
            <div className="agenda-link">
              <input readOnly aria-label="Link da agenda" value={links.https} onFocus={(e) => e.target.select()} />
              <button type="button" onClick={() => copiar(links.https)}>
                Copiar link
              </button>
            </div>
            <p className="dica muted">Este link é secreto: quem tiver acesso a ele vê esses estudos.</p>
            {local && (
              <p className="error">
                Este link só funciona neste computador. Para assinar no Google ou no iCloud, abra esta tela no site publicado e copie o link de lá.
              </p>
            )}
          </>
        ) : (
          <div>
            <button type="button" disabled={ocupada} onClick={() => agir(ativarAgenda, "Agenda ativada. Agora é só assinar o link.")}>
              {ocupada ? "Ativando…" : "Ativar agenda"}
            </button>
          </div>
        )}
      </section>

      {links && (
        <>
          <div className="agenda-passos">
            <section className="card agenda-card">
              <h2>Google Agenda</h2>
              <ol>
                <li>Copie o link acima.</li>
                <li>No computador, abra calendar.google.com.</li>
                <li>
                  Ao lado de <strong>Outras agendas</strong>, clique em <strong>+</strong> e em <strong>Do URL</strong>.
                </li>
                <li>
                  Cole o link e clique em <strong>Adicionar agenda</strong>.
                </li>
              </ol>
              <p className="dica muted">Ela aparece também no aplicativo do celular. O Google pode levar várias horas para mostrar mudanças.</p>
            </section>
            <section className="card agenda-card">
              <h2>iPhone, iPad e Mac</h2>
              <ol>
                <li>
                  No aparelho, toque em <strong>Assinar no Calendário</strong>.
                </li>
                <li>
                  Confirme em <strong>Assinar</strong>.
                </li>
                <li>
                  Se aparecer a opção de conta ou local, escolha <strong>iCloud</strong> para ver em todos os aparelhos.
                </li>
              </ol>
              <div>
                <a className="botao-link" href={links.webcal}>
                  Assinar no Calendário
                </a>
              </div>
            </section>
          </div>

          <section className="card agenda-card">
            <h2>Trocar ou desativar</h2>
            <p className="muted">Nos dois casos o link atual para de funcionar. Depois, remova a assinatura antiga no Google ou no iCloud.</p>
            <div className="acoes">
              <button
                type="button"
                className="ghost"
                disabled={ocupada}
                onClick={() => {
                  if (window.confirm("Gerar um novo link? O atual para de funcionar e você precisará assinar de novo.")) {
                    void agir(trocarLinkAgenda, "Novo link criado. Assine de novo com ele.");
                  }
                }}
              >
                Gerar novo link
              </button>
              <button
                type="button"
                className="ghost"
                disabled={ocupada}
                onClick={() => {
                  if (window.confirm("Desativar a agenda? O link atual para de funcionar.")) void agir(desativarAgenda, "Agenda desativada.");
                }}
              >
                Desativar
              </button>
            </div>
          </section>
        </>
      )}
    </>
  );
}
