import { Pressable, Text, View } from 'react-native';

import { FASE, type Fase } from '@/base';

import { Grupo } from './componentes';
import { Numero, Separador } from './estudio';
import { espaco, tipo } from './tokens';
import { useCores } from './useCores';

// As tracks em andamento, para escolher qual dá lugar a outra.
export function EscolhaParaGuardar({ tracks, valor, aoEscolher }: { tracks: { id: string; nome: string; faseAtual: Fase }[]; valor: string | null; aoEscolher: (id: string) => void }) {
  const c = useCores();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Track para guardar" style={{ gap: espaco.m }}>
      <Grupo>
        {tracks.map((t, i) => {
          const ativa = t.id === valor;
          const { numero, nome } = FASE[t.faseAtual];
          return (
            <View key={t.id}>
              {i > 0 ? <Separador recuo={64} /> : null}
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ checked: ativa }}
                accessibilityLabel={`${t.nome}, entrega ${numero} de 10, ${nome}`}
                onPress={() => aoEscolher(t.id)}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espaco.m, paddingVertical: 12, paddingHorizontal: 20, backgroundColor: pressed || ativa ? c.linha : 'transparent' })}
              >
                <Numero aceso={ativa}>{numero}</Numero>
                <View style={{ flex: 1 }}>
                  <Text style={[tipo.corpoForte, { color: c.texto }]} numberOfLines={1}>
                    {t.nome}
                  </Text>
                  <Text style={[tipo.nota, { color: ativa ? c.texto : c.apoio }]}>Entrega {numero} de 10 · {nome}</Text>
                </View>
              </Pressable>
            </View>
          );
        })}
      </Grupo>
      <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: espaco.xs }]}>Nada se perde: ela fica em Tracks › Guardadas e volta de onde parou.</Text>
    </View>
  );
}
