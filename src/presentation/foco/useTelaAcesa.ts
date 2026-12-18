"use client";

import { useEffect } from "react";

/** Mantém a tela acesa enquanto `ativa` (onde o navegador permite). */
export function useTelaAcesa(ativa: boolean): void {
  useEffect(() => {
    if (!ativa || !("wakeLock" in navigator)) return;
    let cancelado = false;
    let trava: WakeLockSentinel | null = null;

    async function pedir() {
      if (document.visibilityState !== "visible") return;
      try {
        const nova = await navigator.wakeLock.request("screen");
        if (cancelado) void nova.release();
        else trava = nova;
      } catch {
        // Bateria fraca ou sem permissão: a tela apaga, mas o tempo continua certo.
      }
    }
    void pedir();
    // O navegador solta a trava quando a aba some; pede de novo na volta.
    document.addEventListener("visibilitychange", pedir);
    return () => {
      cancelado = true;
      document.removeEventListener("visibilitychange", pedir);
      void trava?.release();
    };
  }, [ativa]);
}
