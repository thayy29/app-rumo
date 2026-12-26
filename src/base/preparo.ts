import type { ItemPreparo } from './tipos';

// Estúdio pronto: feito uma vez, vale para todas as tracks. Decisão tomada antes é decisão
// que não cansa na hora de produzir.
export const PREPARO: readonly ItemPreparo[] = [
  { id: 'template', texto: 'Montar o template do Ableton', detalhe: 'Grupos KICK, DRUMS, BASS, HARMONY, HOOK e FX, cada um com uma cor, e a track REF com saída em Cue.' },
  { id: 'returns', texto: 'Criar os 2 returns', detalhe: 'A: reverb · B: delay (Echo em 1/8).' },
  { id: 'kits', texto: 'Escolher 3 kits de bateria', detalhe: 'Marque com uma cor no Browser. Fora deles, não procure.' },
  { id: 'progressoes', texto: 'Gravar 3 progressões de acordes', detalhe: 'Deixe na track de acordes do template.' },
  { id: 'master', texto: 'Deixar o master pronto', detalhe: 'Limiter com ceiling -1 dB e um medidor de LUFS (Youlean).' },
  { id: 'padrao', texto: 'Salvar como Default Set', detalhe: 'File › Save Live Set as Default Set: toda música nova já abre pronta.' },
  { id: 'capa', texto: 'Criar um modelo de capa', detalhe: 'Quadrada, com o seu nome artístico. Exporte em JPG de até 2 MB para o SoundCloud.' },
];
