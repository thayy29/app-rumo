// Identidade th v2.0 (ADR-021): claro com Cobalto, escuro Noite. Os valores são os do documento
// da marca; aqui só muda a forma, de variável CSS para objeto. Cor literal fora daqui reprova
// na revisão (ADR-010).
const claro = {
  fundo: '#E7E8EA',
  superficie: '#F7F8F9', // item selecionado
  face: 'linear-gradient(155deg, #F2F3F5, #E2E4E7)', // peça em relevo (Seixo)
  texto: '#101216',
  apoio: '#555A62',
  linha: '#CBD0D6', // divisória decorativa
  controle: '#717780', // contorno de campo e controle
  acao: '#2B55F5',
  acaoFace: 'linear-gradient(180deg, #3A62F7, #2B55F5)',
  acaoPressionada: '#1F45D6',
  acaoTexto: '#FFFFFF',
  destaque: '#1F45D6', // link e texto em destaque
  ponto: '#2B55F5', // luz, ponteiro, marcador
  erro: '#B3261E',
  sucesso: '#1B6E3C',
  alerta: '#7A5200',
  // Visor: vidro escuro nos dois temas, só onde há música ou tempo.
  visorFace: 'linear-gradient(165deg, #1C1D21, #0A0B0D 70%)',
  visorSombra: 'inset 0px 0px 0px 1px rgba(255,255,255,0.07), inset 0px 3px 8px #000000, 0px 1px 0px rgba(255,255,255,0.95)',
  luz: '#7F9BFF',
  luzApagada: '#5C616C',
  sobreVisor: '#F6F7FA',
  sobreVisorApoio: '#A9AEB8',
  veu: 'rgba(240,242,245,0.72)', // menu flutuante
  topo: 'rgba(231,232,234,0.8)', // área segura do topo
  rodape: 'linear-gradient(180deg, rgba(231,232,234,0), #E7E8EA 24px)', // o conteúdo some sob as ações
  fundoDialogo: 'rgba(20,20,20,0.5)',
  // Knob: o botão giratório da marca, com rosto.
  knob1: '#FAFBFC',
  knob2: '#DADDE1',
  knobSombra: '4px 7px 14px rgba(70,80,100,0.32), -3px -3px 8px rgba(255,255,255,0.95)',
  ouro1: '#F3D48A',
  ouro2: '#D9A83C',
  ouroTinta: '#101216',
  // Luz e sombra Seixo: a luz vem sempre de cima, à esquerda.
  sobe: 'inset 0px 1px 0px rgba(255,255,255,0.95), 0px 0px 0px 0.75px rgba(40,50,66,0.09), 4px 7px 16px rgba(84,96,116,0.24), -4px -4px 12px rgba(255,255,255,0.8)',
  sobeMais: 'inset 0px 1px 0px rgba(255,255,255,0.95), 0px 0px 0px 0.75px rgba(40,50,66,0.09), 6px 12px 26px rgba(84,96,116,0.28), -5px -5px 14px rgba(255,255,255,0.9)',
  dentro: 'inset 0px 0px 0px 0.75px rgba(40,50,66,0.07), inset 2px 3px 7px rgba(84,96,116,0.24), inset -2px -2px 6px rgba(255,255,255,0.85)',
  aperta: 'inset 3px 4px 9px rgba(20,24,34,0.22), inset -2px -2px 6px rgba(255,255,255,0.4)',
  brilho: 'inset 0px 1px 0px rgba(255,255,255,0.24), 0px 7px 14px -7px rgba(30,40,80,0.55)',
  acaoAperta: 'inset 3px 4px 9px rgba(0,0,0,0.3)',
};

export type Cores = typeof claro;

const escuro: Cores = {
  fundo: '#0F1423',
  superficie: '#26304B',
  face: 'linear-gradient(155deg, #1D2540, #141A2D)',
  texto: '#F4F5F7',
  apoio: '#A6B0C9',
  linha: '#2E3853',
  controle: '#7683A6',
  acao: '#E9EDF7',
  acaoFace: 'linear-gradient(180deg, #FFFFFF, #E9EDF7)',
  acaoPressionada: '#CDD5E8',
  acaoTexto: '#111829',
  destaque: '#8FA8FF',
  ponto: '#8FA8FF',
  erro: '#FF8A80',
  sucesso: '#6FD195',
  alerta: '#E8B84A',
  visorFace: 'linear-gradient(165deg, #141B31, #070A14 70%)',
  visorSombra: 'inset 0px 0px 0px 1px rgba(255,255,255,0.07), inset 0px 3px 8px #000000, 0px 1px 0px rgba(255,255,255,0.1)',
  luz: '#8FA8FF',
  luzApagada: '#525C78',
  sobreVisor: '#F6F7FA',
  sobreVisorApoio: '#A6B0C9',
  veu: 'rgba(38,48,75,0.72)',
  topo: 'rgba(15,20,35,0.8)',
  rodape: 'linear-gradient(180deg, rgba(15,20,35,0), #0F1423 24px)',
  fundoDialogo: 'rgba(20,20,20,0.5)',
  knob1: '#2E3853',
  knob2: '#141A2D',
  knobSombra: '4px 7px 16px rgba(0,0,0,0.55)',
  ouro1: '#F3D48A',
  ouro2: '#C9962F',
  ouroTinta: '#101216',
  sobe: 'inset 0px 1px 0px rgba(255,255,255,0.1), 0px 0px 0px 0.75px rgba(255,255,255,0.05), 4px 8px 18px rgba(0,0,0,0.42)',
  sobeMais: 'inset 0px 1px 0px rgba(255,255,255,0.1), 0px 0px 0px 0.75px rgba(255,255,255,0.05), 6px 14px 28px rgba(0,0,0,0.52)',
  dentro: 'inset 0px 0px 0px 0.75px rgba(255,255,255,0.05), inset 2px 3px 8px rgba(0,0,0,0.5)',
  aperta: 'inset 3px 4px 10px rgba(0,0,0,0.5)',
  brilho: 'inset 0px 1px 0px rgba(255,255,255,0.24), 0px 6px 14px -6px rgba(0,0,0,0.6)',
  acaoAperta: 'inset 3px 4px 9px rgba(0,0,0,0.3)',
};

export const cores = { claro, escuro } as const;

export const raio = { campo: 18, cartao: 28, painel: 36, pilula: 999 } as const;
export const espaco = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 } as const;
// Distância mínima entre peças com sombra, para uma não cobrir a outra.
export const RESPIRO = 18;

// As duas curvas da marca: a que atravessa a tela e a que responde ao toque. Nunca quicam.
export const curva = { fluir: [0.45, 0.05, 0.2, 1], pousar: [0.2, 0.65, 0.15, 1] } as const;
export const tempo = { toque: 140, rapido: 200, pouso: 520, filtro: 560, travessia: 820, abertura: 1900 } as const;

// Famílias carregadas em fontes.ts. Tilt Neon só a partir de 28 px e sem negrito.
const TITULO = 'TiltNeon';
const TEXTO = 'GoogleSansFlex';
const MONO = 'GoogleSansCode';

export const tipo = {
  capa: { fontFamily: TITULO, fontSize: 68, lineHeight: 74, fontWeight: '400', letterSpacing: -1 },
  tituloGrande: { fontFamily: TITULO, fontSize: 36, lineHeight: 40, fontWeight: '400', letterSpacing: -0.5 },
  titulo1: { fontFamily: TITULO, fontSize: 28, lineHeight: 33, fontWeight: '400', letterSpacing: -0.3 },
  titulo2: { fontFamily: TEXTO, fontSize: 22, lineHeight: 29, fontWeight: '600' },
  corpo: { fontFamily: TEXTO, fontSize: 17, lineHeight: 25, fontWeight: '400' },
  corpoForte: { fontFamily: TEXTO, fontSize: 17, lineHeight: 25, fontWeight: '600' },
  subtitulo: { fontFamily: TEXTO, fontSize: 16, lineHeight: 23, fontWeight: '400' },
  botao: { fontFamily: TEXTO, fontSize: 16, lineHeight: 20, fontWeight: '500' },
  secao: { fontFamily: TEXTO, fontSize: 14, lineHeight: 20, fontWeight: '500' },
  nota: { fontFamily: TEXTO, fontSize: 14, lineHeight: 20, fontWeight: '400' },
  mono: { fontFamily: MONO, fontSize: 14, lineHeight: 21, fontWeight: '400' },
  relogio: { fontFamily: MONO, fontSize: 64, lineHeight: 72, fontWeight: '400', letterSpacing: -2 },
} as const;
