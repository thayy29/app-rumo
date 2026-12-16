// No app da tela inicial do iPhone (status bar translúcida), a área segura só existe no CSS:
// env() devolve a altura real do notch, da Dynamic Island e da barra de gestos.
export function useMargens(): { topo: number | string; base: number | string } {
  return { topo: 'env(safe-area-inset-top, 0px)', base: 'env(safe-area-inset-bottom, 0px)' };
}

export function somar(margem: number | string, extra: number): number | string {
  return typeof margem === 'number' ? margem + extra : `calc(${margem} + ${extra}px)`;
}
