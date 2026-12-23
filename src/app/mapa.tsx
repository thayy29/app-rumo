import { Text, View } from 'react-native';

import { ESTILO, SECAO } from '@/base';
import { minutosESegundos } from '@/domain/arranjo';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Tela } from '@/ui/componentes';
import { Topo } from '@/ui/estudio';
import { Sanfona } from '@/ui/Sanfona';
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
      <Sanfona
        linhas={mapa.secoes.map((s) => ({
          id: s.nome,
          esquerda: <Text style={[tipo.mono, { color: c.destaque, fontSize: 16, width: 32 }]}>{s.compassoInicial}</Text>,
          titulo: s.nome,
          direita: `${s.compassos} comp. · ${minutosESegundos(s.inicioSeg)}`,
          corpo: (
            <>
              <Text style={[tipo.subtitulo, { color: c.texto }]}>{SECAO[s.nome].papel}</Text>
              <Text style={[tipo.nota, { color: c.apoio }]}>Como reconhecer: {SECAO[s.nome].comoReconhecer}</Text>
            </>
          ),
        }))}
      />
      <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: espaco.xs }]}>O número é o compasso. No Arrangement, crie nele um locator (Create › Add Locator) com o nome da seção.</Text>
    </Tela>
  );
}
