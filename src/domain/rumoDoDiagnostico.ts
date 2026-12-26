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

// O áudio mostra se a música tem forma, mas não se a automação e a mix já foram feitas: uma
// track arranjada e sem master soa igual nos dois casos. Daí em diante, quem sabe é a pessoa.
export const PENDENCIAS: readonly { fase: Fase; texto: string }[] = [
  { fase: 'movimento', texto: 'Automação' },
  { fase: 'premix', texto: 'Mixagem' },
  { fase: 'master', texto: 'Master' },
  { fase: 'lancamento', texto: 'Só publicar' },
];

export function precisaPerguntar(faseDoAudio: Fase): boolean {
  return FASES.indexOf(faseDoAudio) >= FASES.indexOf('movimento');
}

// "sunset_groove_v0.1 124bpm.wav" → "sunset groove"
export function nomePeloArquivo(arquivo: string): string {
  const semFim = arquivo.replace(/\.[a-z0-9]{2,5}$/i, '');
  const limpo = semFim
    .replace(/[_\s]+/g, ' ')
    .replace(/\b\d{2,3}\s?bpm\b/gi, '')
    .replace(/[\s-]+v\d+(\.\d+)*$/i, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s-]+|[\s-]+$/g, '');
  return (limpo || semFim.trim()).slice(0, 60);
}
