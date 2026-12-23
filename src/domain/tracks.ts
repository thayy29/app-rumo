// Alternar entre tracks é livre; o que tem limite é quantas ficam em andamento, para começar
// não virar um jeito de não terminar. Guardada não é apagada: volta de onde parou.
export const LIMITE_EM_ANDAMENTO = 3;

type EstadoDaTrack = { terminadaEm: number | null; arquivadaEm: number | null };

export function separarTracks<T extends EstadoDaTrack>(tracks: T[]): { emAndamento: T[]; guardadas: T[]; noAr: T[] } {
  return {
    emAndamento: tracks.filter((t) => t.terminadaEm === null && t.arquivadaEm === null),
    guardadas: tracks.filter((t) => t.terminadaEm === null && t.arquivadaEm !== null),
    noAr: tracks.filter((t) => t.terminadaEm !== null),
  };
}

// Quem já tinha mais que o limite não perde nenhuma: só não abre outra sem guardar uma.
export function temVaga(emAndamento: number): boolean {
  return emAndamento < LIMITE_EM_ANDAMENTO;
}
