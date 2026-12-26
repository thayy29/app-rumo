import { useEffect } from 'react';

// Na web não há notificação com o app fechado. Durante o bloco, a tela fica acesa e um toque
// curto avisa o fim: dá para deixar o celular ao lado do computador e olhar só para o Ableton.
export function useTelaAcesa(ligada: boolean): void {
  useEffect(() => {
    if (!ligada || !navigator.wakeLock) return;
    let trava: WakeLockSentinel | null = null;
    let saiu = false;
    const pedir = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (t) => {
          if (saiu) void t.release();
          else trava = t;
        },
        () => undefined, // bateria fraca ou sem suporte: a tela apaga como sempre
      );
    };
    pedir();
    document.addEventListener('visibilitychange', pedir); // o navegador solta a trava ao sair do app
    return () => {
      saiu = true;
      document.removeEventListener('visibilitychange', pedir);
      void trava?.release().catch(() => undefined);
    };
  }, [ligada]);
}

let audio: AudioContext | null = null;

// O navegador só deixa tocar som depois de um toque: chamada em "Começar" e "Continuar".
export function prepararSom(): void {
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => undefined);
  } catch {
    audio = null;
  }
}

export function tocarFim(): void {
  if (!audio || audio.state !== 'running') return;
  const inicio = audio.currentTime;
  [523.25, 783.99].forEach((nota, i) => {
    const osc = audio!.createOscillator();
    const ganho = audio!.createGain();
    const t = inicio + i * 0.22;
    osc.frequency.value = nota;
    ganho.gain.setValueAtTime(0, t);
    ganho.gain.linearRampToValueAtTime(0.18, t + 0.02);
    ganho.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
    osc.connect(ganho).connect(audio!.destination);
    osc.start(t);
    osc.stop(t + 0.75);
  });
}
