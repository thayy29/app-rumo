import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { ESTILO, FASE } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { consultaTracks, escolherTrack } from '@/features/track';
import { Botao, Grupo, Tela } from '@/ui/componentes';
import { Separador, Topo } from '@/ui/estudio';
import { Simbolo } from '@/ui/Simbolo';
import { corDaFase, espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';

type Linha = ReturnType<typeof consultaTracks>['_']['result'][number];

// Aba Tracks (FR-030): a pessoa escolhe em qual track trabalhar agora. A escolhida abre no Hoje;
// as outras ficam paradas onde estavam, sem perder nada.
export default function Tracks() {
  const c = useCores();
  const { data: tracks } = useAoVivo(consultaTracks());
  const aberta = tracks[0]?.id;
  const emAndamento = tracks.filter((t) => t.terminadaEm === null);
  const noAr = tracks.filter((t) => t.terminadaEm !== null);

  function abrir(id: string) {
    escolherTrack(id);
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
              {i > 0 ? <Separador recuo={50} /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: atual }}
                accessibilityLabel={`${t.nome}, ${terminada ? 'no ar' : `entrega ${info.numero} de 10, ${info.nome}`}${atual ? ', aberta no Hoje' : ''}`}
                onPress={() => abrir(t.id)}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espaco.m, minHeight: 60, paddingVertical: 10, paddingHorizontal: espaco.l, backgroundColor: pressed ? c.celula2 : 'transparent' })}
              >
                <View style={{ width: 22, height: 22, borderRadius: 6, backgroundColor: terminada ? c.celula2 : corDaFase[t.faseAtual], alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: terminada ? c.apoio : '#000' }}>{terminada ? '✓' : info.numero}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[tipo.corpo, { color: c.texto, fontWeight: atual ? '600' : '400' }]} numberOfLines={1}>
                    {t.nome}
                  </Text>
                  <Text style={[tipo.nota, { color: c.apoio }]} numberOfLines={1}>
                    {terminada ? `${ESTILO[t.estilo].nome} · no ar` : `${info.nome} · ${ESTILO[t.estilo].nome} · ${t.bpm} BPM`}
                  </Text>
                </View>
                {atual ? <Simbolo name="checkmark" size={20} weight="semibold" tintColor={c.acao} /> : <Simbolo name="chevron.right" size={16} weight="medium" tintColor={c.terciario} />}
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
          <Botao tipo="texto" onPress={() => router.push('/diagnostico')}>
            Já tenho uma track: onde estou?
          </Botao>
        </>
      }
    >
      <Topo titulo="Tracks" apoio="A escolhida abre no Hoje." />
      {emAndamento.length > 0 ? (
        <View style={{ gap: 6 }}>
          <Text style={[tipo.secao, { color: c.apoio, paddingHorizontal: espaco.l }]}>EM ANDAMENTO</Text>
          {lista(emAndamento)}
        </View>
      ) : null}
      {noAr.length > 0 ? (
        <View style={{ gap: 6 }}>
          <Text style={[tipo.secao, { color: c.apoio, paddingHorizontal: espaco.l }]}>NO AR</Text>
          {lista(noAr)}
        </View>
      ) : null}
    </Tela>
  );
}
