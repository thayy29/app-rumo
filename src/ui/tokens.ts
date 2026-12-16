// Tema de estúdio (ADR-020): escuro sempre, como uma DAW, com uma cor por fase da track.
// Inspirado no Ableton sem copiar a marca. Cor literal fora daqui reprova na revisão (ADR-010).
const estudio = {
  // Fundos em camadas, como o modo escuro do iOS: preto, depois cinzas agrupados.
  fundo: '#000000',
  celula: '#1C1C1E',
  celula2: '#2C2C2E',
  texto: '#FFFFFF',
  apoio: 'rgba(235,235,245,0.6)',
  terciario: 'rgba(235,235,245,0.3)',
  linha: 'rgba(120,120,128,0.36)',
  separador: 'rgba(84,84,88,0.6)',
  // Uma cor de ação só (laranja do sistema), usada com parcimônia.
  acao: '#FF9F0A',
  acaoTexto: '#1A1000',
  link: '#FF9F0A',
  destaque: '#FF9F0A',
  destaqueTinta: '#FFB340',
  tinta: 'rgba(255,159,10,0.16)',
  selecao: 'rgba(255,159,10,0.14)',
  halo: 'rgba(255,159,10,0.10)',
  // Material translúcido das barras (sobre o conteúdo que rola).
  vidro: 'rgba(22,22,24,0.72)',
  // Knob, o mascote: um potenciômetro com rosto.
  mascote: '#2C2C2E',
  mascote2: '#E5E5EA',
  mascoteOlho: '#1C1C1E',
  bochecha: 'rgba(255,55,95,0.4)',
  sombra: '#000000',
  alerta: '#FF453A',
};

export const cores = { estudio } as const;

// Uma cor por entrega, como as cores de clip numa DAW. Produção em tons quentes e lilás,
// mixagem em verdes e azuis, finalização em amarelo e branco.
export const corDaFase = {
  groove: '#BF5AF2',
  drop: '#0A84FF',
  esqueleto: '#FF9F0A',
  movimento: '#FF375F',
  premix: '#5E5CE6',
  ganho: '#30D158',
  grave: '#66D4CF',
  espaco: '#64D2FF',
  master: '#FFD60A',
  lancamento: '#E5E5EA',
} as const;

type Paleta = { [K in keyof typeof estudio]: string };
export type Cores = Paleta;

export const raio = { celula: 10, grupo: 12, cartao: 16, botao: 14 } as const;
export const espaco = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 28 } as const;

// Escala de texto do iOS, com o entreletra que a Apple usa em cada tamanho.
export const tipo = {
  tituloGrande: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: 0.37 },
  titulo1: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: 0.36 },
  titulo2: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: 0.35 },
  corpo: { fontSize: 17, lineHeight: 22, fontWeight: '400', letterSpacing: -0.41 },
  corpoForte: { fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.41 },
  subtitulo: { fontSize: 15, lineHeight: 20, fontWeight: '400', letterSpacing: -0.24 },
  secao: { fontSize: 13, lineHeight: 18, fontWeight: '400', letterSpacing: -0.08, textTransform: 'uppercase' },
  nota: { fontSize: 13, lineHeight: 18, fontWeight: '400', letterSpacing: -0.08 },
} as const;
