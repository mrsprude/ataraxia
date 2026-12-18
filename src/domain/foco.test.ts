import { describe, expect, it } from "vitest";
import { continuar, faseTerminou, type Foco, formatarRelogio, minutosDeFoco, mostrador, novoFoco, pausaEhLonga, pausar, proximaFase, TEMPOS_PADRAO, tempoDeFoco } from "./foco";

const MIN = 60_000;
const T0 = Date.parse("2026-12-19T01:30:00Z"); // 22h30 do dia 18 em Brasília
const livre = () => novoFoco({ planoId: "p", modo: "livre", tempos: TEMPOS_PADRAO }, T0);
const pomodoro = () => novoFoco({ planoId: "p", modo: "pomodoro", tempos: TEMPOS_PADRAO }, T0);

describe("modo livre", () => {
  it("conta pelo horário e ignora o tempo pausado", () => {
    let f = pausar(livre(), T0 + 10 * MIN);
    expect(tempoDeFoco(f, T0 + 60 * MIN)).toBe(10 * MIN);
    f = continuar(f, T0 + 60 * MIN);
    expect(tempoDeFoco(f, T0 + 65 * MIN)).toBe(15 * MIN);
    expect(mostrador(f, T0 + 65 * MIN)).toBe("15:00");
  });

  it("continuar sem estar pausado não zera a contagem", () => {
    expect(tempoDeFoco(continuar(livre(), T0 + 5 * MIN), T0 + 10 * MIN)).toBe(10 * MIN);
  });

  it("guarda o dia de Brasília em que começou", () => {
    expect(livre().dia).toBe("2026-12-18");
  });

  it("arredonda os minutos e respeita o limite de uma sessão", () => {
    expect(minutosDeFoco(livre(), T0 + 20_000)).toBe(0);
    expect(minutosDeFoco(livre(), T0 + 24 * MIN + 59_000)).toBe(25);
    expect(minutosDeFoco(livre(), T0 + 2000 * MIN)).toBe(720);
  });

  it("relógio do aparelho atrasado não gera tempo negativo", () => {
    expect(tempoDeFoco(livre(), T0 - 5 * MIN)).toBe(0);
  });
});

describe("pomodoro", () => {
  it("para no fim da fase, mesmo com a página esquecida", () => {
    expect(faseTerminou(pomodoro(), T0 + 24 * MIN)).toBe(false);
    expect(faseTerminou(pomodoro(), T0 + 25 * MIN)).toBe(true);
    expect(minutosDeFoco(pomodoro(), T0 + 300 * MIN)).toBe(25);
    expect(mostrador(pomodoro(), T0 + 300 * MIN)).toBe("00:00");
  });

  it("a pausa não conta como foco", () => {
    let f = proximaFase(pomodoro(), T0 + 30 * MIN);
    expect(f.fase).toBe("pausa");
    expect(mostrador(f, T0 + 31 * MIN)).toBe("04:00");
    expect(minutosDeFoco(f, T0 + 35 * MIN)).toBe(25);
    f = proximaFase(f, T0 + 35 * MIN);
    expect(minutosDeFoco(f, T0 + 45 * MIN)).toBe(35);
  });

  it("pausa longa a cada 4 focos completos", () => {
    let f: Foco = pomodoro();
    let agora = T0;
    const longas: boolean[] = [];
    for (let i = 0; i < 5; i++) {
      agora += 25 * MIN;
      f = proximaFase(f, agora);
      longas.push(pausaEhLonga(f));
      f = proximaFase(f, agora);
    }
    expect(longas).toEqual([false, false, false, true, false]);
    expect(minutosDeFoco(f, agora)).toBe(125);
  });
});

it("formata o relógio", () => {
  expect([0, 65, 3665].map(formatarRelogio)).toEqual(["00:00", "01:05", "1:01:05"]);
});
