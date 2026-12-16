import { describe, expect, it } from "vitest";
import { mensagemDeErro } from "./servicoConta";

describe("mensagens de erro do login", () => {
  it("traduz códigos conhecidos", () => {
    expect(mensagemDeErro({ code: "invalid_credentials", message: "Invalid login credentials" })).toBe("Email ou senha incorretos.");
  });
  it("código desconhecido vira mensagem genérica (sem mostrar o texto técnico)", () => {
    expect(mensagemDeErro({ code: "algo_novo", message: "internal" })).toBe("Não foi possível concluir agora. Tente de novo em instantes.");
    expect(mensagemDeErro({ code: undefined, message: "x" })).toBe("Não foi possível concluir agora. Tente de novo em instantes.");
  });
});
