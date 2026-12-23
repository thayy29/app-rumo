import { Pressable, Text, View } from 'react-native';

import { ETAPAS, FASE, FASES, type Fase } from '@/base';

import { Grupo, Secao } from './componentes';
import { Numero, Separador } from './estudio';
import { espaco, tipo } from './tokens';
import { useCores } from './useCores';

// As 10 entregas por extenso: quem nunca viu o método escolhe pelo que já tem pronto,
// não por um número.
export function EscolhaDeEntrega({ valor, aoEscolher }: { valor: Fase; aoEscolher: (f: Fase) => void }) {
  const c = useCores();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Primeira entrega que falta" style={{ gap: espaco.xl }}>
      {ETAPAS.map((e) => (
        <Secao key={e} titulo={e}>
          <Grupo>
            {FASES.filter((f) => FASE[f].etapa === e).map((f, i) => {
              const ativa = f === valor;
              return (
                <View key={f}>
                  {i > 0 ? <Separador recuo={64} /> : null}
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked: ativa }}
                    accessibilityLabel={`${FASE[f].numero}, ${FASE[f].nome}: ${FASE[f].entrega}`}
                    onPress={() => aoEscolher(f)}
                    style={({ pressed }) => ({ flexDirection: 'row', gap: espaco.m, paddingVertical: 12, paddingHorizontal: 20, backgroundColor: pressed || ativa ? c.linha : 'transparent' })}
                  >
                    <Numero aceso={ativa}>{FASE[f].numero}</Numero>
                    <View style={{ flex: 1 }}>
                      <Text style={[tipo.corpoForte, { color: c.texto }]}>{FASE[f].nome}</Text>
                      <Text style={[tipo.nota, { color: ativa ? c.texto : c.apoio }]}>{FASE[f].entrega}</Text>
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </Grupo>
        </Secao>
      ))}
    </View>
  );
}
