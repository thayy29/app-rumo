import { useEffect, useRef, useState } from 'react';
import { Easing, useReducedMotion } from 'react-native-reanimated';

import { curva, tempo } from './tokens';

export const fluir = Easing.bezierFn(...curva.fluir);

// Um valor que atravessa até o novo destino na curva da marca, sem quicar. Com "reduzir
// movimento" ligado, chega direto. Serve para desenho em SVG, onde a transição de estilo não chega.
export function useValorSuave(destino: number, inicio = destino, duracao: number = tempo.travessia): number {
  const calmo = useReducedMotion();
  const [valor, setValor] = useState(inicio);
  const atual = useRef(inicio);
  useEffect(() => {
    const de = atual.current;
    if (calmo || de === destino) return;
    let quadro = 0;
    let t0 = 0;
    const passo = (t: number) => {
      t0 ||= t;
      const p = Math.min(1, (t - t0) / duracao);
      atual.current = de + (destino - de) * fluir(p);
      setValor(atual.current);
      if (p < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [destino, calmo, duracao]);
  return calmo ? destino : valor;
}

// Milissegundos desde que apareceu, a cada quadro, até "ate" (Infinity para o que se repete).
export function useRelogio(ate: number, ativo = true): number {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    if (!ativo) return;
    let quadro = 0;
    let t0 = 0;
    const passo = (t: number) => {
      t0 ||= t;
      setMs(Math.min(ate, t - t0));
      if (t - t0 < ate) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [ate, ativo]);
  return ms;
}
