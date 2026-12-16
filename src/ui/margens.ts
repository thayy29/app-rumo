import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Margens da área segura (notch, Dynamic Island, barra de gestos). Na web: margens.web.ts.
export function useMargens(): { topo: number | string; base: number | string } {
  const i = useSafeAreaInsets();
  return { topo: i.top, base: i.bottom };
}

export function somar(margem: number | string, extra: number): number | string {
  return typeof margem === 'number' ? margem + extra : `calc(${margem} + ${extra}px)`;
}
