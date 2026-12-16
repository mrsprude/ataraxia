"use client";

// Guia de primeiro acesso: 3 telas com "Próximo" e "Pular". Ao terminar (ou pular),
// o perfil é marcado e o guia não aparece de novo.

import { useState } from "react";
import { concluirGuia } from "@/application/concluirGuia";
import { NOME_MAXIMO } from "@/domain/perfil";
import { SupabasePerfilRepository } from "@/infrastructure/repositorios/perfilRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { Icone, type NomeIcone } from "../Icone";
import { Marca } from "../Marca";

const FLUXO: { icone: NomeIcone; titulo: string; texto: string }[] = [
  { icone: "planos", titulo: "Planos de estudo", texto: "Cadastre o que você estuda: a faculdade, o inglês, um curso online…" },
  { icone: "planejamento", titulo: "Planejamento", texto: "Diga quanto tempo e o que estudar em cada dia da semana." },
  { icone: "inicio", titulo: "Estudo do dia", texto: "Marque o que estudou e acompanhe a sua frequência no Início." },
  { icone: "revisoes", titulo: "Revisões", texto: "O app lembra de revisar o que você estudou, em intervalos crescentes." },
];

const PASSOS = 3;

export function GuiaPrimeiroAcesso({ nomeInicial }: { nomeInicial: string }) {
  const [passo, setPasso] = useState(0);
  const [nome, setNome] = useState(nomeInicial);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function terminar(nomeFinal: string | null) {
    setSalvando(true);
    setErro(null);
    const r = await concluirGuia(new SupabasePerfilRepository(createClient()), { nome: nomeFinal });
    if (r.ok) window.location.href = "/inicio";
    else {
      setErro(r.erro);
      setSalvando(false);
    }
  }

  const ultimo = passo === PASSOS - 1;

  return (
    <div className="acesso guia">
      <div className="acesso-marca">
        <Marca />
      </div>
      <section className="card acesso-caixa" aria-live="polite">
        <span className="eyebrow">
          Primeiro acesso · {passo + 1} de {PASSOS}
        </span>

        {passo === 0 && (
          <>
            <h1>Boas-vindas ao Ataraxia</h1>
            <p className="muted">Um lugar calmo para planejar os estudos e manter o foco. Vamos levar menos de um minuto.</p>
            <label>
              Como você quer ser chamada?
              <input value={nome} maxLength={NOME_MAXIMO} autoComplete="given-name" placeholder="Seu nome (opcional)" onChange={(e) => setNome(e.target.value)} />
            </label>
          </>
        )}

        {passo === 1 && (
          <>
            <h1>Como funciona</h1>
            <ol className="fluxo">
              {FLUXO.map((f) => (
                <li key={f.titulo}>
                  <span className="fluxo-icone">
                    <Icone nome={f.icone} />
                  </span>
                  <span>
                    <strong>{f.titulo}</strong>
                    <span className="muted">{f.texto}</span>
                  </span>
                </li>
              ))}
            </ol>
          </>
        )}

        {passo === 2 && (
          <>
            <h1>Leve com você</h1>
            <p className="muted">Instale o Ataraxia para abrir como um aplicativo, sem passar pela loja.</p>
            <dl className="instalar-lista">
              <dt>iPhone ou iPad (Safari)</dt>
              <dd>Toque em Compartilhar e depois em “Adicionar à Tela de Início”.</dd>
              <dt>Android (Chrome)</dt>
              <dd>Toque no menu ⋮ e depois em “Instalar app” ou “Adicionar à tela inicial”.</dd>
              <dt>Computador (Chrome ou Edge)</dt>
              <dd>Clique no ícone de instalar no fim da barra de endereço.</dd>
            </dl>
          </>
        )}

        <div className="pontos" aria-hidden="true">
          {Array.from({ length: PASSOS }, (_, i) => (
            <span key={i} className={i === passo ? "ponto ativo" : "ponto"} />
          ))}
        </div>

        {erro && <p className="error" role="alert">{erro}</p>}

        <div className="guia-acoes">
          <button type="button" className="link" disabled={salvando} onClick={() => terminar(nome)}>
            Pular
          </button>
          <span className="guia-acoes-dir">
            {passo > 0 && (
              <button type="button" className="ghost" disabled={salvando} onClick={() => setPasso(passo - 1)}>
                Voltar
              </button>
            )}
            <button type="button" disabled={salvando} onClick={() => (ultimo ? terminar(nome) : setPasso(passo + 1))}>
              {ultimo ? (salvando ? "Salvando…" : "Começar") : "Próximo"}
            </button>
          </span>
        </div>
      </section>
    </div>
  );
}
