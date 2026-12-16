"use client";

// Tela de um plano: aulas agrupadas por módulo, marcar como concluída, colar a lista de aulas,
// editar, mudar a situação e excluir.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { adicionarAulas } from "@/application/adicionarAulas";
import { editarPlano } from "@/application/editarPlano";
import { excluirPlano } from "@/application/excluirPlano";
import { marcarAula } from "@/application/marcarAula";
import { mudarSituacaoPlano } from "@/application/mudarSituacaoPlano";
import { removerAula } from "@/application/removerAula";
import { agruparPorModulo, type Aula, type Plano, progresso, SITUACOES, type SituacaoPlano, TIPOS } from "@/domain/plano";
import { SupabasePlanoRepository } from "@/infrastructure/repositorios/planoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { JanelaRegistrar, type PedidoRegistro } from "../sessoes/JanelaRegistrar";
import { FormPlano } from "./FormPlano";
import { BarraProgresso, PontoCor } from "./Progresso";

function repositorio() {
  return new SupabasePlanoRepository(createClient());
}

export function DetalhePlano({ planoId }: { planoId: string }) {
  const router = useRouter();
  const [plano, setPlano] = useState<Plano | null>(null);
  const [aulas, setAulas] = useState<Aula[]>([]);
  const [estado, setEstado] = useState<"carregando" | "ok" | "nao-encontrado">("carregando");
  const [erro, setErro] = useState<string | null>(null);
  const [editando, setEditando] = useState(false);
  const [pedido, setPedido] = useState<PedidoRegistro | null>(null);

  const carregar = useCallback(async () => {
    try {
      const r = await repositorio().buscar(planoId);
      if (!r) return setEstado("nao-encontrado");
      setPlano(r.plano);
      setAulas(r.aulas);
      setEstado("ok");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar.");
    }
  }, [planoId]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  if (estado === "nao-encontrado") {
    return (
      <section className="card">
        <h1>Plano não encontrado</h1>
        <p className="muted">Ele pode ter sido excluído.</p>
        <Link href="/planos">Voltar para os planos</Link>
      </section>
    );
  }
  if (!plano) return erro ? <p className="error" role="alert">{erro}</p> : <p className="muted">Carregando…</p>;

  async function alternar(aula: Aula) {
    const concluida = aula.concluidaEm === null;
    const agora = new Date();
    // Atualiza a tela na hora; se o banco falhar, volta como estava.
    setAulas((lista) => lista.map((a) => (a.id === aula.id ? { ...a, concluidaEm: concluida ? agora.toISOString() : null } : a)));
    const r = await marcarAula(repositorio(), { aulaId: aula.id, concluida }, agora);
    if (!r.ok) {
      setErro(r.erro);
      setAulas((lista) => lista.map((a) => (a.id === aula.id ? aula : a)));
    }
  }

  async function remover(aula: Aula) {
    if (!window.confirm(`Remover a aula “${aula.titulo}”?`)) return;
    const r = await removerAula(repositorio(), aula.id);
    if (r.ok) setAulas((lista) => lista.filter((a) => a.id !== aula.id));
    else setErro(r.erro);
  }

  async function mudarSituacao(situacao: SituacaoPlano) {
    if (!plano) return;
    const r = await mudarSituacaoPlano(repositorio(), { planoId: plano.id, situacao });
    if (r.ok) setPlano({ ...plano, situacao });
    else setErro(r.erro);
  }

  async function excluir() {
    if (!plano) return;
    const aviso = aulas.length > 0 ? ` As ${aulas.length} aulas dele também serão apagadas.` : "";
    if (!window.confirm(`Excluir o plano “${plano.nome}”?${aviso} Não dá para desfazer.`)) return;
    const r = await excluirPlano(repositorio(), plano.id);
    if (r.ok) router.push("/planos");
    else setErro(r.erro);
  }

  const grupos = agruparPorModulo(aulas);
  const modulos = Array.from(new Set(aulas.map((a) => a.modulo).filter((m): m is string => m !== null)));

  return (
    <div style={{ "--cor-plano": `var(--serie-${plano.cor})` } as React.CSSProperties}>
      <Link href="/planos" className="voltar">
        ← Planos de estudo
      </Link>

      <header className="cabecalho cabecalho-acoes">
        <div>
          <span className="eyebrow">
            {TIPOS[plano.tipo]} · {SITUACOES[plano.situacao]}
          </span>
          <h1 className="titulo-plano">
            <PontoCor cor={plano.cor} />
            {plano.nome}
          </h1>
        </div>
        {!editando && (
          <span className="acoes">
            {plano.situacao === "ativo" && <button onClick={() => setPedido({ tipo: "novo", inicial: { planoId: plano.id } })}>Registrar estudo</button>}
            <button className="ghost" onClick={() => setEditando(true)}>
              Editar plano
            </button>
          </span>
        )}
      </header>

      {erro && <p className="error" role="alert">{erro}</p>}

      {editando ? (
        <section className="card">
          <h2>Editar plano</h2>
          <FormPlano
            inicial={plano}
            textoBotao="Salvar"
            onCancelar={() => setEditando(false)}
            onSalvar={async (dados) => {
              const r = await editarPlano(repositorio(), plano.id, dados);
              if (r.ok) {
                setEditando(false);
                await carregar();
              }
              return r;
            }}
          />
          <div className="zona-perigo">
            <span className="muted">Situação:</span>
            {(Object.keys(SITUACOES) as SituacaoPlano[]).map((s) => (
              <button key={s} type="button" className={plano.situacao === s ? "chip ativo" : "chip"} aria-pressed={plano.situacao === s} onClick={() => mudarSituacao(s)}>
                {SITUACOES[s]}
              </button>
            ))}
            <button type="button" className="ghost perigo" onClick={excluir}>
              Excluir plano
            </button>
          </div>
        </section>
      ) : (
        <section className="destaque">
          <span className="eyebrow destaque-rotulo">Progresso</span>
          <BarraProgresso progresso={progresso(aulas)} rotulo={`Progresso de ${plano.nome}`} cor={plano.cor} />
          {plano.descricao && <p className="plano-desc">{plano.descricao}</p>}
          {plano.link && (
            <a href={plano.link} target="_blank" rel="noopener noreferrer" className="plano-link">
              Abrir o curso ↗
            </a>
          )}
        </section>
      )}

      <AdicionarAulas planoId={plano.id} aulas={aulas} modulos={modulos} aoAdicionar={carregar} vazio={aulas.length === 0} />

      {grupos.map((g, i) => (
        <section key={`${g.modulo ?? "sem-modulo"}-${i}`} className="card modulo">
          <div className="modulo-topo">
            <h2>{g.modulo ?? (grupos.length > 1 ? "Sem módulo" : "Aulas")}</h2>
            <span className="muted modulo-conta">
              {g.progresso.feitas}/{g.progresso.total}
            </span>
          </div>
          <ul className="aulas">
            {g.aulas.map((a) => (
              <li key={a.id} className={a.concluidaEm ? "feita" : undefined}>
                <label>
                  <input type="checkbox" checked={a.concluidaEm !== null} onChange={() => alternar(a)} />
                  <span>{a.titulo}</span>
                </label>
                <button type="button" className="icone-botao" aria-label={`Remover a aula ${a.titulo}`} title="Remover" onClick={() => remover(a)}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <JanelaRegistrar pedido={pedido} planos={[plano]} onFechar={() => setPedido(null)} onSalvo={carregar} />
    </div>
  );
}

function AdicionarAulas({
  planoId,
  aulas,
  modulos,
  aoAdicionar,
  vazio,
}: {
  planoId: string;
  aulas: Aula[];
  modulos: string[];
  aoAdicionar: () => Promise<void>;
  vazio: boolean;
}) {
  const [aberto, setAberto] = useState(vazio);
  const [texto, setTexto] = useState("");
  const [modulo, setModulo] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    setAviso(null);
    const r = await adicionarAulas(repositorio(), { planoId, texto, modulo }, aulas);
    if (r.ok) {
      setTexto("");
      setAviso(r.valor === 1 ? "1 aula adicionada." : `${r.valor} aulas adicionadas.`);
      await aoAdicionar();
    } else setErro(r.erro);
    setSalvando(false);
  }

  if (!aberto) {
    return (
      <button className="ghost adicionar-aulas-botao" onClick={() => setAberto(true)}>
        + Adicionar aulas
      </button>
    );
  }

  return (
    <section className="card">
      <h2>{vazio ? "Adicione as aulas do plano" : "Adicionar aulas"}</h2>
      <form onSubmit={enviar} className="form-plano">
        <label>
          Aulas (uma por linha)
          <textarea
            rows={6}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={"Módulo 1 — Fundamentos:\nVariáveis e tipos\nCondicionais\nMódulo 2 — Funções:\nParâmetros"}
          />
        </label>
        <p className="dica muted">
          Cole a ementa ou a grade do curso. Cada linha vira uma aula; uma linha terminada em <code>:</code> vira o módulo das aulas abaixo dela.
        </p>
        <label>
          Módulo (opcional, para linhas sem módulo)
          <input list="modulos-existentes" maxLength={120} value={modulo} onChange={(e) => setModulo(e.target.value)} placeholder="Ex.: Cálculo I" />
          <datalist id="modulos-existentes">
            {modulos.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </label>
        {erro && <p className="error" role="alert">{erro}</p>}
        {aviso && <p className="aviso-ok" role="status">{aviso}</p>}
        <div className="acoes">
          <button disabled={salvando}>{salvando ? "Adicionando…" : "Adicionar"}</button>
          {!vazio && (
            <button type="button" className="ghost" onClick={() => setAberto(false)}>
              Fechar
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
