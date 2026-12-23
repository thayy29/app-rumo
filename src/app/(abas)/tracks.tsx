import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ESTILO, FASE } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { LIMITE_EM_ANDAMENTO, separarTracks, temVaga } from '@/domain/tracks';
import { retomarTrack } from '@/features/guardar';
import { consultaTodasAsTracks, escolherTrack } from '@/features/track';
import { Botao, Grupo, Secao, Tela } from '@/ui/componentes';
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
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: atual }}
                accessibilityLabel={`${t.nome}, ${terminada ? 'no ar' : `entrega ${info.numero} de 10, ${info.nome}`}${atual ? ', aberta no Hoje' : ''}`}
                onPress={() => abrir(t.id)}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espaco.m, minHeight: 68, paddingVertical: 10, paddingHorizontal: 20, backgroundColor: pressed ? c.linha : 'transparent' })}
              >
                <Numero>{terminada ? <Simbolo name="checkmark" size={15} weight="semibold" tintColor={c.apoio} /> : info.numero}</Numero>
                <View style={{ flex: 1 }}>
                  <Text style={[tipo.corpo, { color: c.texto, fontWeight: atual ? '600' : '400' }]} numberOfLines={1}>
                    {t.nome}
                  </Text>
                  <Text style={[tipo.nota, { color: c.apoio }]} numberOfLines={1}>
                    {terminada ? `${ESTILO[t.estilo].nome} · no ar` : `Entrega ${info.numero} de 10 · ${info.nome}`}
                  </Text>
                </View>
                {atual ? <Simbolo name="checkmark" size={20} weight="semibold" tintColor={c.destaque} /> : <Simbolo name="chevron.right" size={16} weight="medium" tintColor={c.controle} />}
              </Pressable>
            </View>
          );
        })}
      </Grupo>
    );
  }

  return (
    <Tela
      rodape={
        <>
          <Botao onPress={() => router.push('/nova-track')}>Nova track</Botao>
          <Botao tipo="texto" onPress={() => router.push({ pathname: '/diagnostico', params: { para: 'nova' } })}>
            Já tenho uma track: onde estou?
          </Botao>
        </>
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
    </Tela>
  );
}
