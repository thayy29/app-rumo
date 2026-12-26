import type { TarefaBase } from './tipos';

// Uma tarefa por entrega: o que aparece no Hoje. Os passos ficam na entrega (fases.ts).
// A pessoa pode acrescentar tarefas dela em cada entrega, na Trilha.
export const TAREFAS_BASE: readonly TarefaBase[] = [
  { id: 'groove.loop', fase: 'groove', tipo: 'tarefa', texto: 'Montar o groove: kick, clap, hats e bass', prontoQuando: 'Os quatro tocam juntos em 8 compassos', versaoFeia: 'Só kick, hat e uma nota de bass por compasso' },
  { id: 'drop.loop', fase: 'drop', tipo: 'tarefa', texto: 'Fechar o loop do drop com acordes e hook', prontoQuando: 'O loop tem bateria, bass, acordes e hook', versaoFeia: 'Um acorde m7 segurado e um stab no ritmo do hat' },
  { id: 'esqueleto.arranjo', fase: 'esqueleto', tipo: 'tarefa', texto: 'Arranjar a música inteira ativando e desativando clipes', prontoQuando: 'Tem a duração completa e cada parte é diferente da vizinha', versaoFeia: 'Só INTRO, DROP e OUTRO' },
  { id: 'movimento.v01', fase: 'movimento', tipo: 'tarefa', texto: 'Dar movimento e enviar a v0.1 para 1 pessoa', prontoQuando: 'A v0.1 foi enviada e os problemas estão anotados', versaoFeia: 'Um riser antes do drop e exportar a v0.1 como está' },
  { id: 'premix.congelar', fase: 'premix', tipo: 'tarefa', texto: 'Corrigir os problemas, congelar o arranjo e exportar os stems', prontoQuando: 'A pasta STEMS tem um áudio de cada track e, juntos, eles soam como a música', versaoFeia: 'Corrigir só o primeiro problema e congelar' },
  { id: 'ganho.volumes', fase: 'ganho', tipo: 'tarefa', texto: 'Equilibrar os volumes a partir do kick', prontoQuando: 'Nada clipa e a mix tem pico entre -6 e -9 dB', versaoFeia: 'Só kick, bass e hook' },
  { id: 'grave.kick-bass', fase: 'grave', tipo: 'tarefa', texto: 'Separar kick e bass com EQ, mono e sidechain', prontoQuando: 'Kick e bass claros, inclusive no celular', versaoFeia: 'Sidechain com o preset do Compressor' },
  { id: 'espaco.grupos', fase: 'espaco', tipo: 'tarefa', texto: 'Dar espaço à mix com grupos e returns', prontoQuando: 'A mix soa larga e firme no centro', versaoFeia: 'Reverb num return só e abrir os pads' },
  { id: 'master.volume', fase: 'master', tipo: 'tarefa', texto: 'Fazer a master básica no volume do destino', prontoQuando: 'O volume está no alvo sem distorcer: -8 a -10 LUFS para pista e SoundCloud, -14 para streaming', versaoFeia: 'Só o Limiter: ceiling -1 dB e ganho até soar alto' },
  { id: 'lancamento.soundcloud', fase: 'lancamento', tipo: 'tarefa', texto: 'Exportar o WAV e subir no SoundCloud', prontoQuando: 'A track está no ar no SoundCloud', versaoFeia: 'Exportar com o padrão do Ableton e subir sem capa' },
];
