import { Text, View } from 'react-native';

import { ESTILO, SECAO } from '@/base';
import { minutosESegundos } from '@/domain/arranjo';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Grupo, Rotulo, Tela } from '@/ui/componentes';
import { Separador, Topo } from '@/ui/estudio';
import { ondaDaTrack } from '@/ui/ondaDaTrack';
import { espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { Onda, Visor } from '@/ui/Visor';
import { voltarOuHoje } from '@/ui/voltar';

// Mapa de arranjo (FR-027, nível A da integração): onde criar cada locator no Ableton.
export default function Mapa() {
  const c = useCores();
  const { track } = useTrackAtiva();
  if (!track) return null;

  const { mapa, trechos } = ondaDaTrack(track);

  return (
    <Tela>
      <Topo titulo="Mapa de arranjo" apoio={`${ESTILO[track.estilo].nome} · ${track.bpm} BPM · ${track.destino}`} aoVoltar={voltarOuHoje} />

      <View accessible accessibilityLabel={`Arranjo: ${mapa.secoes.map((s) => `${s.nome} ${s.compassos} compassos`).join(', ')}`}>
        <Visor legenda={[`${mapa.compassos} compassos`, minutosESegundos(mapa.duracaoSeg)]}>
          <Onda trechos={trechos} fracao={1} cursor={false} />
        </Visor>
      </View>
      <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: 4 }]}>A altura mostra a energia de cada seção. É ponto de partida, não regra.</Text>

      <Rotulo>Locators</Rotulo>
      <Grupo>
        {mapa.secoes.map((s, i) => (
          <View key={s.nome}>
            {i > 0 ? <Separador /> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 20, gap: espaco.m }}>
              <Text style={[tipo.mono, { color: c.destaque, fontSize: 16, width: 42 }]}>{s.compassoInicial}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[tipo.corpoForte, { color: c.texto }]}>{s.nome}</Text>
                <Text style={[tipo.nota, { color: c.apoio }]}>
                  {s.compassos} compassos · {minutosESegundos(s.duracaoSeg)}
                </Text>
                <Text style={[tipo.nota, { color: c.texto, marginTop: 2 }]}>{SECAO[s.nome].papel}</Text>
              </View>
              <Text style={[tipo.mono, { color: c.apoio }]}>{minutosESegundos(s.inicioSeg)}</Text>
            </View>
          </View>
        ))}
      </Grupo>
      <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: 4 }]}>
        O número da esquerda é o compasso. No Arrangement, leve o cursor até ele e crie um locator (menu Create › Add Locator) com o nome da seção.
      </Text>
    </Tela>
  );
}
