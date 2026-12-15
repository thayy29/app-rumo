// Prazo do método: 10 dias por track. No fim do prazo, exporta como estiver.
export const DIAS_PRAZO = 10;
const DIA = 86_400_000;

// Dia da track, contando o dia da criação como 1.
export function diaDaTrack(criadaEm: number, agora: number): number {
  return Math.max(1, Math.floor((agora - criadaEm) / DIA) + 1);
}

export function prazoPassou(criadaEm: number, agora: number): boolean {
  return diaDaTrack(criadaEm, agora) > DIAS_PRAZO;
}
