import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { FASE, FASES } from '@/base';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Botao, Grupo, Tela } from '@/ui/componentes';
import { Numero, Separador, Topo } from '@/ui/estudio';
import { Simbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { useTelaBaixa } from '@/ui/telaBaixa';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Trilha (FR-023): as 10 entregas numa tela só. Tocar abre a entrega por dentro.
export default function Trilha() {
  const c = useCores();
  const baixa = useTelaBaixa();
  const { track, fase } = useTrackAtiva();
  if (!track) return null;
  const atual = fase === null ? FASES.length : FASES.indexOf(fase);

  return (
    <Tela
      rodape={
        fase ? (
          <Botao tipo="texto" simbolo="waveform" onPress={() => router.push('/diagnostico')}>
            Não sabe onde está? Importar o áudio
          </Botao>
        ) : undefined
      }
    >
      <Topo titulo="Trilha" apoio={`As 10 entregas de ${track.nome}`} aoVoltar={voltarOuHoje} />
      <Grupo>
        {FASES.map((f, i) => {
          const agora = i === atual;
          const feita = i < atual;
          return (
            <View key={f}>
              {i > 0 ? <Separador recuo={64} /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${FASE[f].numero}, ${FASE[f].nome}, ${agora ? 'agora' : feita ? 'feita' : 'depois'}`}
                onPress={() => router.push({ pathname: '/entrega', params: { fase: f } })}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espaco.m, minHeight: baixa ? 42 : 48, paddingHorizontal: 20, backgroundColor: pressed || agora ? c.linha : 'transparent' })}
              >
                <Numero aceso={agora}>{feita ? <Simbolo name="checkmark" size={15} tintColor={c.destaque} weight="semibold" /> : FASE[f].numero}</Numero>
                <Text style={[agora ? tipo.corpoForte : tipo.corpo, { color: agora || feita ? c.texto : c.apoio, flex: 1 }]}>{FASE[f].nome}</Text>
                <Text style={[tipo.nota, { color: agora ? c.texto : c.apoio }]}>{agora ? 'agora' : FASE[f].etapa}</Text>
                <Simbolo name="chevron.right" size={16} tintColor={c.apoio} weight="medium" />
              </Pressable>
            </View>
          );
        })}
      </Grupo>
    </Tela>
  );
}
