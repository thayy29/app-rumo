import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { Upgrade } from '@/domain/nivel';

import { useValorSuave } from './movimento';
import { useCores } from './useCores';

export type Expressao = 'neutro' | 'feliz' | 'calmo';

const ABERTURA = 135; // gira de -135° a +135°, como um potenciômetro de verdade
const MARCAS = 31; // as 31 marcas do botão giratório th: 10 entregas de 3 marcas cada
const ORDEM: Upgrade[] = ['nenhum', 'anel', 'leds', 'ouro', 'fones', 'coroa'];
const CAIXA = 136;

function ponto(angulo: number, raio: number) {
  const rad = (angulo * Math.PI) / 180;
  return { x: 60 + Math.sin(rad) * raio, y: 60 - Math.cos(rad) * raio };
}

function arco(de: number, ate: number, raio: number) {
  const a = ponto(de, raio);
  const b = ponto(ate, raio);
  return `M${a.x} ${a.y}A${raio} ${raio} 0 ${ate - de > 180 ? 1 : 0} 1 ${b.x} ${b.y}`;
}

// Knob, o mascote: é o botão giratório da identidade th (t-dial) com rosto e pés (ADR-021).
// O ponteiro aponta o rumo: as marcas acesas mostram quanto da track já andou (valor de 0 a 1).
// O equipamento evolui com as tracks no ar: anel, luzes, tampa dourada, fones e coroa de VU meter.
export function Knob({
  tamanho = 64,
  expressao = 'neutro',
  valor = 0,
  upgrade = 'nenhum',
  gira = false,
}: {
  tamanho?: number;
  expressao?: Expressao;
  valor?: number;
  upgrade?: Upgrade;
  /** O ponteiro sai do zero e pousa no valor ao aparecer. */
  gira?: boolean;
}) {
  const c = useCores();
  const alvo = Math.max(0, Math.min(1, valor));
  const v = useValorSuave(alvo, gira ? 0 : alvo);
  const tem = (u: Upgrade) => ORDEM.indexOf(upgrade) >= ORDEM.indexOf(u);
  const angulo = -ABERTURA + 2 * ABERTURA * v;
  const ouro = tem('ouro');
  const olho = ouro ? c.ouroTinta : c.texto;
  const escala = tamanho / CAIXA;
  // Um id por Knob: com ids repetidos, o degradê some quando a outra tela está escondida.
  const idTampa = `tampa${useId().replace(/\W/g, '')}`;

  return (
    <View style={{ width: tamanho, height: tamanho }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {/* Sombra da tampa: fica fora do SVG para ser a mesma sombra Seixo das outras peças. */}
      <View
        style={{
          position: 'absolute',
          left: (8 + 60 - 40) * escala,
          top: (16 + 60 - 40) * escala,
          width: 80 * escala,
          height: 80 * escala,
          borderRadius: 40 * escala,
          boxShadow: c.knobSombra,
        }}
      />
      <Svg width={tamanho} height={tamanho} viewBox={`-8 -16 ${CAIXA} ${CAIXA}`}>
        <Defs>
          <LinearGradient id={idTampa} x1="0.15" y1="0" x2="0.85" y2="1">
            <Stop offset="0" stopColor={ouro ? c.ouro1 : c.knob1} />
            <Stop offset="1" stopColor={ouro ? c.ouro2 : c.knob2} />
          </LinearGradient>
        </Defs>
        {tem('coroa') ? (
          <G>
            {[8, 12, 16, 12, 8].map((h, i) => (
              <Rect key={i} x={60 + (i - 2) * 8 - 3} y={-h} width={6} height={h} rx={2} fill={i === 2 ? c.ponto : c.ouro2} />
            ))}
          </G>
        ) : null}
        {/* Pés, no vão de baixo onde o botão não tem marcas. */}
        <Rect x={43} y={97} width={13} height={10} rx={5} fill={c.controle} />
        <Rect x={64} y={97} width={13} height={10} rx={5} fill={c.controle} />
        {Array.from({ length: MARCAS }, (_, i) => {
          const a = -ABERTURA + i * 9;
          const acesa = v > 0 && i <= Math.round(v * (MARCAS - 1));
          if (tem('leds') && i % 3 === 0) {
            const p = ponto(a, 52);
            return <Circle key={i} cx={p.x} cy={p.y} r={3} fill={acesa ? c.ponto : c.linha} />;
          }
          return <Path key={i} d="M60 5V11" transform={`rotate(${a} 60 60)`} stroke={acesa ? c.ponto : c.linha} strokeWidth={2.4} strokeLinecap="round" />;
        })}
        {tem('anel') ? <Path d={arco(-ABERTURA, Math.max(-ABERTURA + 1, angulo), 45)} fill="none" stroke={c.ponto} strokeWidth={2.4} strokeLinecap="round" /> : null}
        <Circle cx={60} cy={60} r={41} fill={`url(#${idTampa})`} />
        <Path d="M60 26V35" transform={`rotate(${angulo} 60 60)`} stroke={ouro ? c.ouroTinta : c.ponto} strokeWidth={5} strokeLinecap="round" />
        {tem('fones') ? (
          <G>
            <Path d="M13 58C13 6 107 6 107 58" fill="none" stroke={c.controle} strokeWidth={5} strokeLinecap="round" />
            <Rect x={5} y={48} width={14} height={27} rx={7} fill={c.controle} />
            <Rect x={101} y={48} width={14} height={27} rx={7} fill={c.controle} />
          </G>
        ) : null}
        <Rosto expressao={expressao} tinta={olho} />
      </Svg>
    </View>
  );
}

function Rosto({ expressao, tinta }: { expressao: Expressao; tinta: string }) {
  const traco = { fill: 'none', stroke: tinta, strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  if (expressao === 'feliz') return <Path d="M45 60q4.5-6 9 0M66 60q4.5-6 9 0M52 68.5q8 8 16 0" {...traco} />;
  if (expressao === 'calmo') return <Path d="M45 59h9M66 59h9M55 70q5 3 10 0" {...traco} />;
  return (
    <G>
      <Ellipse cx={49.5} cy={58} rx={3.6} ry={4.6} fill={tinta} />
      <Ellipse cx={70.5} cy={58} rx={3.6} ry={4.6} fill={tinta} />
      <Path d="M54 69q6 5 12 0" {...traco} />
    </G>
  );
}
