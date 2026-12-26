import type { IdRecurso, Recurso } from './tipos';

// Consulta curta, sem ordem. Cada entrega mostra só os recursos dela ("abra só quando pedir").
export const RECURSO: Record<IdRecurso, Recurso> = {
  kits: {
    id: 'kits',
    titulo: 'Kit fixo',
    itens: [
      '3 kits de bateria marcados com uma cor no Browser. Fora deles, não procure.',
      '3 progressões gravadas no template, prontas para usar.',
      'Kits clássicos: 909 e 808 no Simpler; percussão com congas, rim e shaker em swing 16.',
    ],
  },
  harmonia: {
    id: 'harmonia',
    titulo: 'Harmonia',
    itens: [
      'Progressões fixas: Am9 – Dm9 · Cm11 – Dm11 – Fm11 – Gm11 · Cm7 – F7 – Bbmaj7.',
      'Deep house: acorde m7 11/9; suba a terça e a quinta uma oitava.',
      'Grave: kick e bass soam melhor entre 30 e 55 Hz (notas D a A).',
    ],
  },
  hook: {
    id: 'hook',
    titulo: 'Hook',
    itens: [
      'É a frase curta que fica na cabeça: 1 ou 2 compassos. Em house, mais rítmico que melódico.',
      'Escolha 1 timbre: chord stab, organ stab, vocal chop, Rhodes ou percussão.',
      'Só notas do acorde ou da pentatônica menor. Ritmo antes da melodia: uma nota sincopada, depois mude 2 ou 3.',
      'Pergunta e resposta: o compasso 1 termina no ar, o 2 volta à tônica.',
      '20 minutos sem ideia? Use um stab no ritmo do hat.',
    ],
  },
  estrutura: {
    id: 'estrutura',
    titulo: 'Estrutura',
    itens: [
      'INTRO: kick e percussão · VERSO: entra bass e parte da harmonia · BUILD: sem kick e bass · DROP: tudo · BREAK: sem bateria · OUTRO: igual à intro.',
      'A 122 BPM, 16 compassos duram cerca de 30 segundos.',
      'Travou? Copie a estrutura da referência.',
    ],
  },
  tensao: {
    id: 'tensao',
    titulo: 'Tensão e liberação',
    itens: [
      'Tire o bass no build; 1 compasso de silêncio ou drum roll antes do drop.',
      'Risers, sweeps e filtro abrindo sobem a tensão.',
      'Crash no primeiro tempo de cada parte.',
      'Está repetitivo? Tire elementos em vez de adicionar.',
    ],
  },
  automacoes: {
    id: 'automacoes',
    titulo: 'Automações',
    itens: ['Abra o cardápio de automações. Escolha 3, cada uma num parâmetro e numa seção.'],
  },
  stems: {
    id: 'stems',
    titulo: 'Stems sem surpresa',
    itens: [
      'Não precisa consolidar os clipes: a exportação cria um áudio inteiro de cada track.',
      'Distorção e filtro que criam o som ficam. Compressor e EQ de limpeza saem.',
      'Grupo com efeito ou automação: não desfaça, use o áudio do grupo.',
      'Automação no master não entra nos stems: refaça na mix.',
      'Antes de exportar: Cmd+A, nenhuma track em solo e nomes claros.',
      'Na janela (Cmd+Shift+R): All Individual Tracks, com Include Return and Main Effects desligado.',
      'Ao importar, use o mesmo BPM e desligue o Warp.',
    ],
  },
  ganho: {
    id: 'ganho',
    titulo: 'Ganho e grupos',
    itens: [
      'Faders no zero; volume pelo ganho do clipe ou por um Utility.',
      'Picos de referência no drop: kick -6 · clap -9 · bass -9 · hook -10 · acordes -14 · pad -20 dB.',
      'A maioria das tracks fica a até 6 dB uma da outra.',
    ],
  },
  grave: {
    id: 'grave',
    titulo: 'Low end',
    itens: [
      'Se o bass sobrepõe o kick, corte no bass.',
      'Sidechain bass ← kick: cerca de 6 dB, release no tempo (ex.: 164 ms a 123 BPM).',
      'Kickstart 2 é o atalho: mais rápido, com curva fixa.',
    ],
  },
  espaco: {
    id: 'espaco',
    titulo: 'Espaço',
    itens: [
      'Compressão nos grupos: 2:1 a 3:1, redução de 1 a 3 dB.',
      'Saturação: +6 dB de drive, -6 dB de output.',
      'Reverb: hall no synth, room no pad, plate na percussão. Bass só em paralelo.',
      'Cuidado com 200–400 Hz nos pads: é onde a mix embola.',
    ],
  },
  master: {
    id: 'master',
    titulo: 'Master básica',
    itens: [
      'Cadeia: saturação leve (Roar ou Drum Buss) → EQ suave → Glue (até 4 dB) → Limiter.',
      'SoundCloud e pista: -8 a -10 LUFS, true peak -1 dB. Streaming: -14 LUFS.',
      'Meça com o Youlean no fim da cadeia, tocando o drop.',
    ],
  },
  soundcloud: {
    id: 'soundcloud',
    titulo: 'SoundCloud',
    itens: [
      'WAV 44,1 kHz, 24 bits, com dither. Antes, File › Collect All and Save.',
      'Capa quadrada em JPG ou PNG, de 800 × 800 para cima e até 2 MB. Sem imagens de terceiros.',
      'Título, nome artístico e gênero certos: dados errados atrasam.',
      'Conta grátis: até 2 horas de áudio no total.',
    ],
  },
};
