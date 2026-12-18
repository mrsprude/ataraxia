import { describe, expect, it } from "vitest";
import { iniciarFoco } from "./iniciarFoco";

const PLANO = "77777777-7777-4777-8777-777777777777";

describe("iniciar foco", () => {
  it("pomodoro usa os tempos escolhidos", () => {
    const r = iniciarFoco({ planoId: PLANO, modo: "pomodoro", tempos: { foco: "50", pausa: "10", pausaLonga: "20" } }, 1000);
    expect(r).toMatchObject({ ok: true, valor: { desde: 1000, fase: "foco", tempos: { foco: 50, pausa: 10, pausaLonga: 20 } } });
  });

  it("recusa tempo vazio ou exagerado e plano não escolhido", () => {
    const tempos = { foco: "", pausa: "5", pausaLonga: "15" };
    expect(iniciarFoco({ planoId: PLANO, modo: "pomodoro", tempos })).toEqual({ ok: false, erro: "Foco: use de 1 a 180 minutos." });
    expect(iniciarFoco({ planoId: PLANO, modo: "pomodoro", tempos: { ...tempos, foco: "25", pausa: "90" } }).ok).toBe(false);
    expect(iniciarFoco({ planoId: "", modo: "livre", tempos })).toEqual({ ok: false, erro: "Escolha um plano." });
  });

  it("modo livre ignora os tempos do Pomodoro", () => {
    expect(iniciarFoco({ planoId: PLANO, modo: "livre", tempos: { foco: "", pausa: "", pausaLonga: "" } }).ok).toBe(true);
  });
});
