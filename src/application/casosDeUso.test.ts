import { describe, expect, it } from "vitest";
import type { Perfil } from "@/domain/perfil";
import type { PerfilRepository, ResultadoCadastro, ServicoConta } from "@/domain/repositorios";
import { concluirGuia } from "./concluirGuia";
import { criarConta } from "./criarConta";
import { definirNovaSenha } from "./definirNovaSenha";
import { entrar } from "./entrar";
import { recuperarSenha } from "./recuperarSenha";

/** Conta falsa que só anota as chamadas (para testar sem Supabase). */
function contaFalsa(erro?: string) {
  const chamadas: string[] = [];
  const falhar = () => {
    if (erro) throw new Error(erro);
  };
  const conta: ServicoConta = {
    async entrar(email) {
      chamadas.push(`entrar ${email}`);
      falhar();
    },
    async criarConta(email, _senha, url): Promise<ResultadoCadastro> {
      chamadas.push(`criar ${email} ${url}`);
      falhar();
      return "confirmar_email";
    },
    async recuperarSenha(email) {
      chamadas.push(`recuperar ${email}`);
      falhar();
    },
    async definirNovaSenha() {
      chamadas.push("nova senha");
      falhar();
    },
  };
  return { conta, chamadas };
}

describe("entrar", () => {
  it("normaliza o email e chama o serviço", async () => {
    const { conta, chamadas } = contaFalsa();
    expect(await entrar(conta, { email: "  Mel@Exemplo.com ", senha: "x" })).toEqual({ ok: true, valor: undefined });
    expect(chamadas).toEqual(["entrar mel@exemplo.com"]);
  });

  it("recusa email inválido sem chamar o serviço", async () => {
    const { conta, chamadas } = contaFalsa();
    expect(await entrar(conta, { email: "mel", senha: "x" })).toEqual({ ok: false, erro: "Informe um email válido." });
    expect(chamadas).toEqual([]);
  });

  it("devolve o erro do serviço como mensagem", async () => {
    const { conta } = contaFalsa("Email ou senha incorretos.");
    expect(await entrar(conta, { email: "mel@exemplo.com", senha: "x" })).toEqual({ ok: false, erro: "Email ou senha incorretos." });
  });
});

describe("criar conta", () => {
  const url = "http://localhost:3000/auth/callback";

  it("exige senha de 8 caracteres e confirmação igual", async () => {
    const { conta, chamadas } = contaFalsa();
    expect((await criarConta(conta, { email: "a@b.com", senha: "1234567", confirmacao: "1234567" }, url)).ok).toBe(false);
    expect(await criarConta(conta, { email: "a@b.com", senha: "12345678", confirmacao: "87654321" }, url)).toEqual({
      ok: false,
      erro: "As duas senhas não são iguais.",
    });
    expect(chamadas).toEqual([]);
  });

  it("cria e informa que precisa confirmar o email", async () => {
    const { conta, chamadas } = contaFalsa();
    expect(await criarConta(conta, { email: "a@b.com", senha: "12345678", confirmacao: "12345678" }, url)).toEqual({
      ok: true,
      valor: "confirmar_email",
    });
    expect(chamadas).toEqual([`criar a@b.com ${url}`]);
  });
});

describe("senha", () => {
  it("recuperar pede email válido", async () => {
    const { conta, chamadas } = contaFalsa();
    expect((await recuperarSenha(conta, { email: "" }, "u")).ok).toBe(false);
    expect((await recuperarSenha(conta, { email: "a@b.com" }, "u")).ok).toBe(true);
    expect(chamadas).toEqual(["recuperar a@b.com"]);
  });

  it("nova senha confere a confirmação", async () => {
    const { conta, chamadas } = contaFalsa();
    expect((await definirNovaSenha(conta, { senha: "12345678", confirmacao: "x" })).ok).toBe(false);
    expect((await definirNovaSenha(conta, { senha: "12345678", confirmacao: "12345678" })).ok).toBe(true);
    expect(chamadas).toEqual(["nova senha"]);
  });
});

describe("concluir guia", () => {
  function repoFalso() {
    const salvos: (string | null)[] = [];
    const repo: PerfilRepository = {
      async meuPerfil(): Promise<Perfil | null> {
        return null;
      },
      async concluirGuia(nome) {
        salvos.push(nome);
      },
    };
    return { repo, salvos };
  }

  it("guarda o nome sem espaços extras; vazio vira null (pular)", async () => {
    const { repo, salvos } = repoFalso();
    await concluirGuia(repo, { nome: "  Mel  " });
    await concluirGuia(repo, { nome: "   " });
    await concluirGuia(repo, { nome: null });
    expect(salvos).toEqual(["Mel", null, null]);
  });

  it("recusa nome com mais de 60 caracteres", async () => {
    const { repo, salvos } = repoFalso();
    expect(await concluirGuia(repo, { nome: "a".repeat(61) })).toEqual({ ok: false, erro: "O nome pode ter no máximo 60 caracteres." });
    expect(salvos).toEqual([]);
  });
});
