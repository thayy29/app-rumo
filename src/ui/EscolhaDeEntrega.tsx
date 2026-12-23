import { Text, View } from 'react-native';

import { FASE, FASES, type Fase } from '@/base';

import { Cartao, Rotulo } from './componentes';
import { Numero } from './estudio';
import { useTelaBaixa } from './telaBaixa';
import { Toque } from './Toque';
import { espaco, raio, tipo } from './tokens';
import { useCores } from './useCores';

const COLUNAS: { titulo: string; fases: readonly Fase[] }[] = [
  { titulo: 'Produção', fases: FASES.slice(0, 5) },
  { titulo: 'Mix e final', fases: FASES.slice(5) },
];

// As 10 entregas numa tela só: produção à esquerda, mix e final à direita. O que a escolhida
// entrega aparece embaixo, para quem nunca viu o método reconhecer onde a música está.
export function EscolhaDeEntrega({ valor, aoEscolher }: { valor: Fase; aoEscolher: (f: Fase) => void }) {
  const c = useCores();
  const baixa = useTelaBaixa();
  return (
    <View style={{ gap: espaco.l }}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Primeira entrega que falta" style={{ flexDirection: 'row', gap: espaco.m }}>
        {COLUNAS.map((col) => (
          <View key={col.titulo} style={{ flex: 1, gap: baixa ? 8 : 10 }}>
            <Rotulo>{col.titulo}</Rotulo>
            {col.fases.map((f) => {
              const ativa = f === valor;
              return (
                <Toque
                  key={f}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: ativa }}
                  accessibilityLabel={`${FASE[f].numero}, ${FASE[f].nome}: ${FASE[f].entrega}`}
                  onPress={() => aoEscolher(f)}
                  estilo={({ apertado }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: espaco.s,
                    minHeight: baixa ? 44 : 48,
                    paddingHorizontal: 8,
                    borderRadius: raio.campo,
                    borderWidth: 1.5,
                    borderColor: ativa ? c.ponto : 'transparent',
                    backgroundImage: ativa ? undefined : c.face,
                    boxShadow: ativa || apertado ? c.dentro : c.sobe,
                  })}
                >
                  <Numero aceso={ativa}>{FASE[f].numero}</Numero>
                  <Text numberOfLines={1} style={[tipo.subtitulo, { color: c.texto, flex: 1, fontWeight: ativa ? '600' : '400' }]}>
                    {FASE[f].nome}
                  </Text>
                </Toque>
              );
            })}
          </View>
        ))}
      </View>
      <Cartao estilo={{ gap: 2, paddingVertical: baixa ? 8 : 14 }}>
        <Text style={[tipo.nota, { color: c.apoio }]}>O que falta em {FASE[valor].nome}</Text>
        <Text style={[tipo.subtitulo, { color: c.texto }]}>{FASE[valor].entrega}</Text>
      </Cartao>
    </View>
  );
}
