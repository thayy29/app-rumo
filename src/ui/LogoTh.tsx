import { useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { fluir, useRelogio } from './movimento';
import { tempo } from './tokens';
import { useCores } from './useCores';

// th Onda, a marca de quem fez o Rumo: um traço só, do t ao h, que também é uma onda de som.
// Os caminhos vêm do documento da identidade; não redesenhar.
const CHEIO =
  'M36.28 42.69L37.11 42.59L37.65 42.45L38.44 42.15L39.17 41.74L39.83 41.22L40.41 40.62L40.74 40.17L41.15 39.44L41.45 38.65L41.59 38.11L41.69 37.28L41.67 36.44L41.53 35.62L41.27 34.82L41.03 34.31L40.58 33.60L40.22 33.17L39.83 32.78L39.40 32.42L38.93 32.11L38.44 31.85L37.92 31.63L37.38 31.47L36.84 31.36L36.00 31.30L25.70 31.30L25.69 19.42L25.64 18.86L25.53 18.32L25.37 17.78L25.03 17.01L24.74 16.53L24.41 16.08L23.83 15.48L23.40 15.12L22.93 14.81L22.44 14.55L21.92 14.33L21.38 14.17L20.84 14.06L20.28 14.01L19.72 14.01L18.89 14.11L18.35 14.25L17.56 14.55L17.07 14.81L16.60 15.12L16.17 15.48L15.78 15.87L15.42 16.30L15.11 16.77L14.85 17.26L14.63 17.78L14.47 18.32L14.36 18.86L14.30 19.70L14.30 31.30L10.70 31.30L9.86 31.36L9.32 31.47L8.78 31.63L8.01 31.97L7.53 32.26L6.87 32.78L6.29 33.38L5.96 33.83L5.55 34.56L5.33 35.08L5.11 35.89L5.01 36.72L5.03 37.56L5.11 38.11L5.33 38.92L5.67 39.69L5.96 40.17L6.48 40.83L6.87 41.22L7.53 41.74L8.01 42.03L8.52 42.27L9.05 42.45L9.59 42.59L10.14 42.67L10.70 42.70L14.30 42.70L14.30 63.80L14.33 65.45L14.47 67.35L14.62 68.52L14.89 69.97L15.35 71.74L15.82 73.11L16.38 74.44L16.83 75.35L17.53 76.57L18.31 77.74L18.56 78.08L19.45 79.17L20.26 80.04L21.13 80.85L22.22 81.74L23.38 82.55L24.95 83.47L26.23 84.09L27.19 84.48L28.92 85.05L30.33 85.41L31.44 85.62L33.28 85.86L34.85 85.97L36.39 86.00L38.15 85.97L40.05 85.83L41.56 85.62L43.03 85.33L44.08 85.05L45.45 84.61L47.14 83.92L48.41 83.28L49.62 82.55L50.44 81.99L51.55 81.13L52.74 80.04L53.69 79.01L54.69 77.74L55.47 76.57L56.17 75.35L56.62 74.44L57.18 73.11L57.65 71.74L58.03 70.33L58.38 68.52L58.56 67.02L58.67 65.45L58.70 63.80L58.70 53.56L58.73 52.22L58.80 51.27L58.91 50.42L59.05 49.66L59.23 48.96L59.45 48.32L59.69 47.72L59.96 47.17L60.26 46.66L60.59 46.18L60.94 45.74L61.33 45.33L61.74 44.94L62.18 44.59L62.66 44.26L63.17 43.96L63.72 43.69L64.32 43.45L64.96 43.23L65.66 43.05L66.42 42.91L67.27 42.80L68.22 42.73L69.50 42.70L70.78 42.73L71.73 42.80L72.58 42.91L73.34 43.05L74.04 43.23L74.68 43.45L75.28 43.69L75.83 43.96L76.34 44.26L76.82 44.59L77.26 44.94L77.67 45.33L78.06 45.74L78.41 46.18L78.74 46.66L79.04 47.17L79.31 47.72L79.55 48.32L79.77 48.96L79.95 49.66L80.09 50.42L80.20 51.27L80.27 52.22L80.30 53.56L80.31 80.58L80.36 81.14L80.47 81.68L80.63 82.22L80.85 82.74L81.26 83.47L81.78 84.13L82.17 84.52L82.83 85.04L83.56 85.45L84.08 85.67L84.89 85.89L85.44 85.97L86.00 86.00L86.84 85.94L87.65 85.75L88.44 85.45L89.17 85.04L89.62 84.71L90.22 84.13L90.58 83.70L91.03 82.99L91.27 82.48L91.45 81.95L91.64 81.14L91.70 80.30L91.70 53.39L91.65 51.55L91.56 50.28L91.38 48.78L91.03 46.97L90.75 45.92L90.31 44.55L89.62 42.86L88.98 41.59L88.47 40.73L87.69 39.56L86.69 38.29L85.59 37.12L84.71 36.31L83.78 35.56L82.62 34.75L81.41 34.02L80.14 33.38L78.81 32.82L77.44 32.35L76.03 31.97L74.56 31.68L72.72 31.44L71.15 31.33L69.61 31.30L67.85 31.33L66.28 31.44L64.78 31.62L62.97 31.97L61.56 32.35L60.19 32.82L59.23 33.21L58.70 33.46L58.69 19.42L58.64 18.86L58.53 18.32L58.27 17.52L58.03 17.01L57.74 16.53L57.41 16.08L57.03 15.67L56.40 15.12L55.93 14.81L55.44 14.55L54.92 14.33L54.11 14.11L53.28 14.01L52.72 14.01L52.16 14.06L51.62 14.17L51.08 14.33L50.56 14.55L50.07 14.81L49.38 15.29L48.97 15.67L48.59 16.08L48.26 16.53L47.97 17.01L47.73 17.52L47.47 18.32L47.36 18.86L47.31 19.42L47.30 63.74L47.27 65.08L47.20 66.03L47.09 66.88L46.95 67.64L46.77 68.34L46.55 68.98L46.31 69.58L46.04 70.13L45.74 70.64L45.41 71.12L45.06 71.56L44.67 71.97L44.26 72.36L43.82 72.71L43.34 73.04L42.83 73.34L42.28 73.61L41.68 73.85L41.04 74.07L40.34 74.25L39.58 74.39L38.73 74.50L37.78 74.57L36.50 74.60L35.22 74.57L34.27 74.50L33.42 74.39L32.66 74.25L31.96 74.07L31.32 73.85L30.72 73.61L30.17 73.34L29.66 73.04L29.18 72.71L28.74 72.36L28.33 71.97L27.94 71.56L27.59 71.12L27.26 70.64L26.96 70.13L26.69 69.58L26.45 68.98L26.23 68.34L26.05 67.64L25.91 66.88L25.80 66.03L25.73 65.08L25.70 63.74L25.70 42.70Z';
const ONDA =
  'M20 19.7L20 63.8L20 65.3L20.1 66.6L20.3 67.8L20.5 68.9L20.8 69.9L21.1 71L21.5 71.9L21.9 72.8L22.4 73.7L23 74.5L23.6 75.3L24.3 76L25 76.7L25.8 77.3L26.6 77.9L27.5 78.4L28.4 78.8L29.3 79.2L30.4 79.5L31.4 79.8L32.5 80L33.7 80.2L35 80.3L36.5 80.3L38 80.3L39.3 80.2L40.5 80L41.6 79.8L42.6 79.5L43.7 79.2L44.6 78.8L45.5 78.4L46.4 77.9L47.2 77.3L48 76.7L48.7 76L49.4 75.3L50 74.5L50.6 73.7L51.1 72.8L51.5 71.9L51.9 71L52.2 69.9L52.5 68.9L52.7 67.8L52.9 66.6L53 65.3L53 63.8L53 53.5L53 52L53.1 50.7L53.3 49.5L53.5 48.4L53.8 47.4L54.1 46.3L54.5 45.4L54.9 44.5L55.4 43.6L56 42.8L56.6 42L57.3 41.3L58 40.6L58.8 40L59.6 39.4L60.5 38.9L61.4 38.5L62.3 38.1L63.4 37.8L64.4 37.5L65.5 37.3L66.7 37.1L68 37L69.5 37L71 37L72.3 37.1L73.5 37.3L74.6 37.5L75.6 37.8L76.7 38.1L77.6 38.5L78.5 38.9L79.4 39.4L80.2 40L81 40.6L81.7 41.3L82.4 42L83 42.8L83.6 43.6L84.1 44.5L84.5 45.4L84.9 46.3L85.2 47.4L85.5 48.4L85.7 49.5L85.9 50.7L86 52L86 53.5L86 80.3';
const HASTE = 'M53 53.5L53 19.7';
const BARRA = 'M10.7 37L36 37';

const pontos = ONDA.slice(1).split('L').map((p) => p.split(' ').map(Number) as [number, number]);
const passos = pontos.slice(1).map((p, i) => Math.hypot(p[0] - pontos[i]![0], p[1] - pontos[i]![1]));
const TAMANHO_ONDA = passos.reduce((a, b) => a + b, 0);

// Onde está o ponto depois de andar uma fração da onda (0 no t, 1 no h).
function naOnda(fracao: number): { x: number; y: number } {
  let falta = Math.max(0, Math.min(1, fracao)) * TAMANHO_ONDA;
  for (let i = 0; i < passos.length; i++) {
    const [ax, ay] = pontos[i]!;
    const [bx, by] = pontos[i + 1]!;
    if (falta <= passos[i]!) {
      const k = falta / passos[i]!;
      return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k };
    }
    falta -= passos[i]!;
  }
  const [x, y] = pontos[pontos.length - 1]!;
  return { x, y };
}

const TRACO = { fill: 'none', strokeWidth: 11.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function LogoTh({ tamanho = 40 }: { tamanho?: number }) {
  const c = useCores();
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 100 100" accessibilityRole="image" accessibilityLabel="th">
      <Path d={CHEIO} fill={c.texto} fillRule="evenodd" />
    </Svg>
  );
}

// Quando a abertura começou, nesta visita. A navegação pode montar a tela duas vezes seguidas;
// guardando a hora, a segunda continua o desenho em vez de pular para o fim.
let comecouEm = 0;

// Abertura: o ponto desenha a onda uma vez por visita, sem segurar a tela.
export function LogoThAbertura({ tamanho = 40 }: { tamanho?: number }) {
  const c = useCores();
  const calmo = useReducedMotion();
  const [ja] = useState(() => Date.now() - (comecouEm ||= Date.now()));
  const anima = !calmo && ja < tempo.abertura;
  const ms = ja + useRelogio(tempo.abertura, anima);
  if (!anima || ms >= tempo.abertura) return <LogoTh tamanho={tamanho} />;

  const parte = (duracao: number, espera: number) => fluir(Math.max(0, Math.min(1, (ms - espera) / duracao)));
  const linha = (d: string, tamanhoDaLinha: number, p: number) =>
    p > 0 ? <Path d={d} {...TRACO} stroke={c.texto} strokeDasharray={[tamanhoDaLinha, tamanhoDaLinha * 2]} strokeDashoffset={tamanhoDaLinha * (1 - p)} /> : null;
  const p = parte(1500, 0);
  const ponta = naOnda(p);
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 100 100" style={{ overflow: 'visible' }} accessibilityRole="image" accessibilityLabel="th">
      {linha(BARRA, 25.3, parte(620, 1080))}
      {linha(HASTE, 33.8, parte(620, 900))}
      {linha(ONDA, TAMANHO_ONDA, p)}
      <Circle cx={ponta.x} cy={ponta.y} r={5 + 3.5 * p} fill={c.ponto} opacity={ms < 1500 ? 1 : 1 - (ms - 1500) / 400} />
    </Svg>
  );
}

// Carregando: a luz percorre a onda. Com menos movimento, fica parada.
export function Carregando({ tamanho = 64 }: { tamanho?: number }) {
  const c = useCores();
  const calmo = useReducedMotion();
  const ms = useRelogio(Infinity, !calmo);
  const p = calmo ? 0.5 : fluir((ms % 1900) / 1900);
  const luz = TAMANHO_ONDA * 0.26;
  const ponta = naOnda(p);
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 100 100" accessibilityRole="progressbar" accessibilityLabel="Carregando">
      <Path d={`${ONDA}${HASTE}${BARRA}`} {...TRACO} stroke={c.linha} />
      <Path d={ONDA} {...TRACO} stroke={c.texto} strokeDasharray={[luz, TAMANHO_ONDA * 2]} strokeDashoffset={luz - TAMANHO_ONDA * p} />
      {calmo ? null : <Circle cx={ponta.x} cy={ponta.y} r={7.5} fill={c.ponto} />}
    </Svg>
  );
}
