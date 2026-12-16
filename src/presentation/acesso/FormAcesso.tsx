"use client";

// Tela de acesso: Entrar, Criar conta e Esqueci a senha, na mesma caixa.

import { useState } from "react";
import { criarConta } from "@/application/criarConta";
import { entrar } from "@/application/entrar";
import { recuperarSenha } from "@/application/recuperarSenha";
import { createClient } from "@/infrastructure/supabase/client";
import { supabaseConfigurado } from "@/infrastructure/supabase/config";
import { SupabaseServicoConta } from "@/infrastructure/supabase/servicoConta";
import { Marca } from "../Marca";

type Modo = "entrar" | "criar" | "recuperar";

const TEXTOS: Record<Modo, { titulo: string; botao: string }> = {
  entrar: { titulo: "Bem-vinda de volta", botao: "Entrar" },
  criar: { titulo: "Crie a sua conta", botao: "Criar conta" },
  recuperar: { titulo: "Nova senha", botao: "Enviar link" },
};

export function FormAcesso({ next, erroInicial }: { next: string; erroInicial: string | null }) {
  const [modo, setModo] = useState<Modo>("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(erroInicial);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function trocar(m: Modo) {
    setModo(m);
    setErro(null);
    setAviso(null);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);
    setAviso(null);
    const conta = new SupabaseServicoConta(createClient());
    const retorno = (destino: string) => `${location.origin}/auth/callback?next=${encodeURIComponent(destino)}`;

    if (modo === "entrar") {
      const r = await entrar(conta, { email, senha });
      if (r.ok) window.location.href = next;
      else setErro(r.erro);
    } else if (modo === "criar") {
      const r = await criarConta(conta, { email, senha, confirmacao }, retorno(next));
      if (!r.ok) setErro(r.erro);
      else if (r.valor === "logada") window.location.href = next;
      else setAviso("Enviamos um link de confirmação para o seu email. Abra-o para começar.");
    } else {
      const r = await recuperarSenha(conta, { email }, retorno("/nova-senha"));
      if (r.ok) setAviso("Se existir uma conta com esse email, você vai receber um link para criar uma nova senha.");
      else setErro(r.erro);
    }
    setEnviando(false);
  }

  const t = TEXTOS[modo];
  return (
    <div className="acesso">
      <div className="acesso-marca">
        <Marca />
      </div>
      <section className="card acesso-caixa">
        {modo !== "recuperar" && (
          <div className="abas" role="tablist" aria-label="Acesso">
            {(["entrar", "criar"] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={modo === m} className={modo === m ? "aba ativa" : "aba"} onClick={() => trocar(m)}>
                {m === "entrar" ? "Entrar" : "Criar conta"}
              </button>
            ))}
          </div>
        )}
        <h1>{t.titulo}</h1>
        {modo === "recuperar" && <p className="muted">Informe o email da conta e enviaremos um link para você criar uma nova senha.</p>}

        {!supabaseConfigurado && (
          <p className="aviso">
            O Supabase ainda não foi configurado. Preencha o <code>.env.local</code> (etapa 2b) e reinicie o <code>npm run dev</code>.
          </p>
        )}

        <form onSubmit={enviar} className="pilha">
          <label>
            Email
            <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          {modo !== "recuperar" && (
            <label>
              Senha
              <input
                type="password"
                autoComplete={modo === "entrar" ? "current-password" : "new-password"}
                required
                minLength={modo === "criar" ? 8 : undefined}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              />
            </label>
          )}
          {modo === "criar" && (
            <label>
              Repita a senha
              <input type="password" autoComplete="new-password" required value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
            </label>
          )}
          <button disabled={enviando || !supabaseConfigurado}>{enviando ? "Aguarde…" : t.botao}</button>
          {erro && <p className="error" role="alert">{erro}</p>}
          {aviso && <p className="aviso-ok" role="status">{aviso}</p>}
        </form>

        <p className="acesso-rodape">
          {modo === "entrar" && (
            <button type="button" className="link" onClick={() => trocar("recuperar")}>Esqueci a senha</button>
          )}
          {modo === "recuperar" && (
            <button type="button" className="link" onClick={() => trocar("entrar")}>Voltar para entrar</button>
          )}
          {modo === "criar" && <span className="muted">A senha precisa ter pelo menos 8 caracteres.</span>}
        </p>
      </section>
    </div>
  );
}
