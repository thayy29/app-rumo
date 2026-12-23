import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ESTILO, FASE } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { LIMITE_EM_ANDAMENTO, separarTracks, temVaga } from '@/domain/tracks';
import { retomarTrack } from '@/features/guardar';
import { consultaTodasAsTracks, escolherTrack, rotaSemTrackAberta } from '@/features/track';
import { Botao, Grupo, Secao, Tela } from '@/ui/componentes';
import { confirmarApagar } from '@/ui/confirmarApagar';
import { DeslizarParaApagar } from '@/ui/DeslizarParaApagar';
import { Numero, Separador, Topo } from '@/ui/estudio';
import { Simbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';

type Linha = ReturnType<typeof consultaTodasAsTracks>['_']['result'][number];

// Aba Tracks (FR-030): a pessoa escolhe em qual track trabalhar agora. A escolhida abre no Hoje;
// as outras ficam paradas onde estavam, sem perder nada.
export default function Tracks() {
  const c = useCores();
  const { data: tracks } = useAoVivo(consultaTodasAsTracks());
  const { emAndamento, guardadas, noAr } = separarTracks(tracks);
  const aberta = tracks.find((t) => t.arquivadaEm === null)?.id;

  function abrir(id: string) {
    if (guardadas.some((t) => t.id === id)) {
      if (!temVaga(emAndamento.length)) {
        router.push({ pathname: '/guardar', params: { retomar: id } });
        return;
      }
      retomarTrack(id);
    } else escolherTrack(id);
    router.navigate('/hoje');
  }

  async function apagar(t: Linha) {
    if ((await confirmarApagar(t)) && rotaSemTrackAberta() === '/inicio') router.replace('/inicio');
  }

  function lista(itens: Linha[]) {
    return (
      <Grupo>
        {itens.map((t, i) => {
          const terminada = t.terminadaEm !== null;
          const atual = t.id === aberta;
          const info = FASE[t.faseAtual];
          return (
            <View key={t.id}>
              {i > 0 ? <Separador recuo={64} /> : null}
              <DeslizarParaApagar nome={t.nome} aoApagar={() => apagar(t)}>
              <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: atual ? c.linha : 'transparent' }}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: atual }}
                  accessibilityLabel={`${t.nome}, ${terminada ? 'no ar' : `entrega ${info.numero} de 10, ${info.nome}`}${atual ? ', aberta no Hoje' : ''}`}
                  onPress={() => abrir(t.id)}
                  style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: espaco.m, minHeight: 64, paddingVertical: 8, paddingLeft: 20, opacity: pressed ? 0.6 : 1 })}
                >
                  <Numero aceso={atual && !terminada}>{terminada ? <Simbolo name="checkmark" size={15} weight="semibold" tintColor={c.apoio} /> : info.numero}</Numero>
                  <View style={{ flex: 1 }}>
                    <Text style={[tipo.corpo, { color: c.texto, fontWeight: atual ? '600' : '400' }]} numberOfLines={1}>
                      {t.nome}
                    </Text>
                    <Text style={[tipo.nota, { color: atual ? c.texto : c.apoio }]} numberOfLines={1}>
                      {terminada ? `${ESTILO[t.estilo].nome} · no ar` : `${info.nome}${atual ? ' · aberta no Hoje' : ''}`}
                    </Text>
                  </View>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Opções de ${t.nome}`}
                  onPress={() => router.push({ pathname: '/track', params: { id: t.id } })}
                  style={({ pressed }) => ({ width: 56, minHeight: 64, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
                >
                  <Simbolo name="ellipsis" size={20} weight="medium" tintColor={c.apoio} />
                </Pressable>
              </View>
              </DeslizarParaApagar>
            </View>
          );
        })}
      </Grupo>
    );
  }

  return (
    <Tela
      rodape={
        <Botao onPress={() => router.push('/nova-track')}>Nova track</Botao>
      }
    >
      <Topo titulo="Tracks" apoio="Alterne pela etapa que quer fazer hoje." />
      {emAndamento.length > 0 ? (
        <Secao titulo={`Em andamento · ${emAndamento.length} de ${LIMITE_EM_ANDAMENTO}`}>{lista(emAndamento)}</Secao>
      ) : null}
      {guardadas.length > 0 ? (
        <Secao titulo="Guardadas · toque para retomar">{lista(guardadas)}</Secao>
      ) : null}
      {noAr.length > 0 ? (
        <Secao titulo="No ar">{lista(noAr)}</Secao>
      ) : null}
      {tracks.length > 0 ? <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: espaco.xs }]}>Deslize uma track para a esquerda para apagar.</Text> : null}
    </Tela>
  );
}
