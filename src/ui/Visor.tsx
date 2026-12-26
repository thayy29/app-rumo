import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { tipo } from './tokens';
import { useTelaBaixa } from './telaBaixa';
import { useCores } from './useCores';

// Visor (t-visor): vidro escuro nos dois temas, só para som e tempo. Um por tela.
export function Visor({ children, legenda }: { children: ReactNode; legenda?: [string, string] }) {
  const c = useCores();
  const baixa = useTelaBaixa();
  return (
    <View style={{ borderRadius: 24, paddingVertical: baixa ? 10 : 16, paddingHorizontal: 18, backgroundImage: c.visorFace, boxShadow: c.visorSombra }}>
      {children}
      {legenda ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: baixa ? 6 : 12 }}>
          <Text numberOfLines={1} style={[tipo.mono, { color: c.sobreVisorApoio, flexShrink: 1 }]}>{legenda[0]}</Text>
          <Text style={[tipo.mono, { color: c.sobreVisorApoio }]}>{legenda[1]}</Text>
        </View>
      ) : null}
    </View>
  );
}

const LARGURA = 300;
const ALTURA = 72; // do desenho; na tela baixa ele é achatado
const PASSO = 5;

type Trecho = { tamanho: number; energia: number };

// Barras da onda como dois caminhos de SVG: o que já passou e o que falta.
function barras(trechos: readonly Trecho[], x: number, real: boolean) {
  const total = trechos.reduce((s, t) => s + t.tamanho, 0) || 1;
  let acesas = '';
  let apagadas = '';
  let i = 0;
  let fim = trechos[0]?.tamanho ?? total;
  for (let px = 4; px <= LARGURA - 4; px += PASSO) {
    const pos = ((px - 4) / (LARGURA - 8)) * total;
    while (pos > fim && i < trechos.length - 1) fim += trechos[++i]!.tamanho;
    // Variação fixa por posição, para parecer áudio e desenhar sempre igual.
    const grao = real ? 1 : 0.62 + 0.38 * Math.abs(Math.sin(px * 1.7) * Math.cos(px * 0.45));
    const meia = Math.max(2, ((trechos[i]?.energia ?? 0.5) * grao * (ALTURA - 8)) / 2);
    const barra = `M${px} ${ALTURA / 2 - meia}V${ALTURA / 2 + meia}`;
    if (px <= x) acesas += barra;
    else apagadas += barra;
  }
  return { acesas, apagadas };
}

export const COLUNAS_DA_ONDA = Math.floor((LARGURA - 8) / PASSO) + 1;

// real: os trechos vêm de um áudio, então cada barra é o som como ele é.
// A onda do Rumo é o arranjo da própria track: cada trecho tem a energia da seção dele.
// A parte acesa é o que já passou; o cursor mostra onde você está.
export function Onda({ trechos, fracao, cursor = true, real = false }: { trechos: readonly Trecho[]; fracao: number; cursor?: boolean; real?: boolean }) {
  const c = useCores();
  const baixa = useTelaBaixa();
  const x = 4 + Math.max(0, Math.min(1, fracao)) * (LARGURA - 8);
  const { acesas, apagadas } = barras(trechos, x, real);
  return (
    <Svg width="100%" height={baixa ? 40 : ALTURA} viewBox={`0 0 ${LARGURA} ${ALTURA}`} preserveAspectRatio="none" accessibilityElementsHidden importantForAccessibility="no">
      {apagadas ? <Path d={apagadas} stroke={c.luzApagada} strokeWidth={2} strokeLinecap="round" /> : null}
      {acesas ? <Path d={acesas} stroke={c.luz} strokeWidth={2} strokeLinecap="round" /> : null}
      {cursor ? (
        <>
          <Path d={`M${x} 3V${ALTURA}`} stroke={c.sobreVisor} strokeWidth={1.4} />
          <Circle cx={x} cy={3} r={3} fill={c.sobreVisor} />
        </>
      ) : null}
    </Svg>
  );
}
