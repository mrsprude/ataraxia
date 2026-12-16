"use client";

import { useState } from "react";
import { definirNovaSenha } from "@/application/definirNovaSenha";
import { createClient } from "@/infrastructure/supabase/client";
import { SupabaseServicoConta } from "@/infrastructure/supabase/servicoConta";
import { Marca } from "../Marca";

export function FormNovaSenha() {
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setErro(null);
    const r = await definirNovaSenha(new SupabaseServicoConta(createClient()), { senha, confirmacao });
    if (r.ok) window.location.href = "/inicio";
    else {
      setErro(r.erro);
      setEnviando(false);
    }
  }

  return (
    <div className="acesso">
      <div className="acesso-marca">
        <Marca />
      </div>
      <section className="card acesso-caixa">
        <h1>Crie a nova senha</h1>
        <form onSubmit={enviar} className="pilha">
          <label>
            Nova senha
            <input type="password" autoComplete="new-password" required minLength={8} value={senha} onChange={(e) => setSenha(e.target.value)} />
          </label>
          <label>
            Repita a nova senha
            <input type="password" autoComplete="new-password" required value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
          </label>
          <button disabled={enviando}>{enviando ? "Aguarde…" : "Salvar senha"}</button>
          {erro && <p className="error" role="alert">{erro}</p>}
        </form>
      </section>
    </div>
  );
}
