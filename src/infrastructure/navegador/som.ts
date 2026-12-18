// Aviso sonoro curto, gerado na hora pelo navegador (sem arquivo de áudio).

let contexto: AudioContext | null = null;

/** Chamar num clique: os navegadores só liberam som depois de uma ação da pessoa. */
export function prepararSom(): void {
  try {
    contexto ??= new AudioContext();
    void contexto.resume().catch(() => undefined);
  } catch {
    contexto = null; // navegador sem suporte: segue em silêncio
  }
}

/** Duas notas suaves. Sem clique anterior na página, pode não tocar. */
export function tocarAviso(): void {
  prepararSom();
  if (!contexto) return;
  for (const [i, frequencia] of [659, 880].entries()) {
    const inicio = contexto.currentTime + i * 0.28;
    const nota = contexto.createOscillator();
    const volume = contexto.createGain();
    nota.frequency.value = frequencia;
    volume.gain.setValueAtTime(0.0001, inicio);
    volume.gain.exponentialRampToValueAtTime(0.25, inicio + 0.03);
    volume.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.6);
    nota.connect(volume).connect(contexto.destination);
    nota.start(inicio);
    nota.stop(inicio + 0.65);
  }
}
