import { MAPA_STREAMING, type Estilo, type Secao } from '@/base';
import { mapaDeArranjo, type MapaDeArranjo } from '@/domain/arranjo';

// Energia relativa de cada seção: é o que dá forma à onda do Rumo.
const ENERGIA: Record<Secao, number> = { INTRO: 0.35, VERSO: 0.55, BUILD: 0.75, 'DROP 1': 1, BREAK: 0.45, 'BUILD 2': 0.8, 'DROP 2': 1, OUTRO: 0.35 };

// O arranjo da track e a onda que o desenha. Streaming usa o mapa curto do guia (cerca de 2:45).
export function ondaDaTrack(track: { estilo: Estilo; bpm: number; destino: string }): { mapa: MapaDeArranjo; trechos: { tamanho: number; energia: number }[] } {
  const mapa = mapaDeArranjo(track.estilo, track.bpm, track.destino === 'streaming' ? MAPA_STREAMING : {});
  return { mapa, trechos: mapa.secoes.map((s) => ({ tamanho: s.compassos, energia: ENERGIA[s.nome] })) };
}
