// Prazo do método: 10 dias de trabalho por track. Quem alterna entre músicas não perde dias
// nas que estão paradas: só conta o dia em que houve bloco nela.
export const DIAS_PRAZO = 10;

const dia = (em: number) => new Date(em).toDateString();

// Em que dia de trabalho a track está. Hoje já conta, mesmo antes do primeiro bloco.
export function diaDaTrack(blocosEm: number[], agora: number): number {
  return new Set([...blocosEm, agora].map(dia)).size;
}

export function prazoPassou(blocosEm: number[], agora: number): boolean {
  return diaDaTrack(blocosEm, agora) > DIAS_PRAZO;
}
