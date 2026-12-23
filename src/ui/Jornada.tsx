import { Text, View } from 'react-native';

import { ETAPAS, FASE, FASES, type Fase } from '@/base';

import { Simbolo } from './Simbolo';
import { Toque } from './Toque';
import { raio, tipo } from './tokens';
import { useCores } from './useCores';

// Jornada: as 10 entregas numeradas, separadas nas 3 etapas. Responde de relance o que já
// foi, onde você está e o que vem depois. fase null: tudo feito. Tocar abre a trilha.
export function Jornada({ fase, aoTocar }: { fase: Fase | null; aoTocar?: () => void }) {
  const c = useCores();
  const atual = fase === null ? FASES.length : FASES.indexOf(fase);
  const depois = FASES[atual + 1];
  const titulo = fase === null ? '10 de 10 entregas feitas' : `Entrega ${FASE[fase].numero} de ${FASES.length} · ${FASE[fase].nome}`;
  const apoio = fase === null ? 'Da ideia ao SoundCloud' : depois ? `${FASE[fase].etapa} · depois vem ${FASE[depois].nome}` : `${FASE[fase].etapa} · é a última`;

  const conteudo = (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {ETAPAS.map((e) => {
          const daEtapa = FASES.filter((f) => FASE[f].etapa === e);
          return (
            <View key={e} style={{ flex: daEtapa.length, flexDirection: 'row', gap: 5 }}>
              {daEtapa.map((f) => {
                const i = FASES.indexOf(f);
                const agora = i === atual;
                return (
                  <View
                    key={f}
                    style={{ flex: 1, height: 28, borderRadius: raio.pilula, alignItems: 'center', justifyContent: 'center', backgroundColor: agora ? c.acao : undefined, boxShadow: agora ? undefined : c.dentro }}
                  >
                    {i < atual ? (
                      <Simbolo name="checkmark" size={14} weight="bold" tintColor={c.destaque} />
                    ) : (
                      <Text style={[tipo.mono, { color: agora ? c.acaoTexto : c.apoio, fontWeight: '500' }]}>{FASE[f].numero}</Text>
                    )}
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Text style={[tipo.corpoForte, { color: c.texto }]}>{titulo}</Text>
          <Text style={[tipo.nota, { color: c.apoio }]}>{apoio}</Text>
        </View>
        {aoTocar ? <Simbolo name="chevron.right" size={18} weight="medium" tintColor={c.apoio} /> : null}
      </View>
    </View>
  );

  if (!aoTocar) {
    return (
      <View accessible accessibilityLabel={`${titulo}. ${apoio}`}>
        {conteudo}
      </View>
    );
  }
  return (
    <Toque accessibilityRole="button" accessibilityLabel={`${titulo}. ${apoio}. Ver a trilha`} onPress={aoTocar} estilo={({ apertado }) => ({ opacity: apertado ? 0.7 : 1 })}>
      {conteudo}
    </Toque>
  );
}
