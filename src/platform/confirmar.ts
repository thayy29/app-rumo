import { useSyncExternalStore } from 'react';

type Pergunta = { titulo: string; mensagem: string; confirmar: string; destrutivo?: boolean; soAviso?: boolean };

let aberta: { pergunta: Pergunta; resolver: (sim: boolean) => void } | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((o) => o());

// Pergunta de confirmação com duas opções. Quem desenha é o Dialogo (src/ui/Dialogo.tsx), igual
// no iPhone e na web. Uma pergunta nova responde "não" à anterior.
export function confirmar(pergunta: Pergunta): Promise<boolean> {
  aberta?.resolver(false);
  return new Promise((resolver) => {
    aberta = { pergunta, resolver };
    avisar();
  });
}

export function responder(sim: boolean): void {
  const atual = aberta;
  aberta = null;
  avisar();
  atual?.resolver(sim);
}

export function usePergunta(): Pergunta | null {
  const ler = () => aberta?.pergunta ?? null;
  return useSyncExternalStore((o) => {
    ouvintes.add(o);
    return () => ouvintes.delete(o);
  }, ler, ler);
}
