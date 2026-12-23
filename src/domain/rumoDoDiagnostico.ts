import { FASES, type Fase } from '@/base';

// O que fazer com o resultado do WAV. Depende de qual música é o arquivo:
// - 'usar': é de uma track nova; a entrega encontrada preenche o formulário.
// - 'avancar': é da track aberta e o áudio está à frente do que o app marca.
// - 'ficar': é da track aberta, mas o áudio não passa da entrega atual; nada muda.
export type AcaoDoDiagnostico = 'usar' | 'avancar' | 'ficar';

export function acaoDoDiagnostico(e: { paraTrackNova: boolean; faseDaTrack: Fase | null; faseDoAudio: Fase }): AcaoDoDiagnostico {
  if (e.paraTrackNova || e.faseDaTrack === null) return 'usar';
  return FASES.indexOf(e.faseDoAudio) > FASES.indexOf(e.faseDaTrack) ? 'avancar' : 'ficar';
}
