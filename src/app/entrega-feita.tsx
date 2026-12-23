import { Redirect, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { FASE, FASES, type Fase } from '@/base';
import { reabrirEntrega } from '@/features/track';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Botao, Cartao, Tela } from '@/ui/componentes';
import { Jornada } from '@/ui/Jornada';
import { KnobElastico } from '@/ui/KnobElastico';
import { espaco, tipo } from '@/ui/tokens';
import { useTelaBaixa } from '@/ui/telaBaixa';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Entre uma entrega e outra: diz o que acabou, quanto andou e o que vem. Sem ela, o Hoje
// trocava de entrega em silêncio.
export default function EntregaFeita() {
  const c = useCores();
  const baixa = useTelaBaixa();
  const { fase: param } = useLocalSearchParams<{ fase?: string }>();
  const { track, fase, proxima, progresso } = useTrackAtiva();
  const feita = FASES.find((f): f is Fase => f === param);

  if (!feita) return <Redirect href="/hoje" />;
  if (!track || !fase) return null;

  return (
    <Tela
      rodape={
        <>
          <Botao onPress={voltarOuHoje}>Ir para a entrega {FASE[fase].numero}</Botao>
          <Botao
            tipo="texto"
            onPress={() => {
              reabrirEntrega(track.id, feita);
              voltarOuHoje();
            }}
          >
            Ainda faltava algo: reabrir {FASE[feita].nome}
          </Botao>
        </>
      }
    >
      <View style={{ flex: 1, justifyContent: 'center', gap: baixa ? espaco.l : espaco.xxl }}>
        <KnobElastico maximo={156} valor={progresso} expressao="feliz" />
        <View style={{ alignItems: 'center', gap: baixa ? 6 : 14 }}>
          <Text accessibilityRole="header" style={[tipo.tituloGrande, { color: c.texto, textAlign: 'center' }]}>
            Entrega {FASE[feita].numero} feita
          </Text>
          <Text style={[tipo.corpo, { color: c.apoio, textAlign: 'center' }]}>
            {track.nome} já tem: {FASE[feita].entrega.charAt(0).toLowerCase() + FASE[feita].entrega.slice(1)}.
          </Text>
        </View>
        <Jornada fase={fase} />
        <Cartao estilo={{ gap: 4 }}>
          <Text style={[tipo.secao, { color: c.apoio }]}>Agora vem</Text>
          <Text style={[tipo.corpoForte, { color: c.texto }]}>{proxima?.texto}</Text>
          <Text style={[tipo.subtitulo, { color: c.apoio }]}>Pode ser hoje ou no próximo dia: o Rumo guarda o lugar.</Text>
        </Cartao>
      </View>
    </Tela>
  );
}
