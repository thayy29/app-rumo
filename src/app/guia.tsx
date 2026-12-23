import { Text, View } from 'react-native';

import { REGRAS } from '@/base';
import { Grupo, Secao, Tela } from '@/ui/componentes';
import { ComoFunciona } from '@/ui/ComoFunciona';
import { Separador, Topo } from '@/ui/estudio';
import { tipo } from '@/ui/tokens';
import { useTelaBaixa } from '@/ui/telaBaixa';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Como o Rumo funciona: os três passos do Início e as regras anti-perfeição.
export default function Guia() {
  const c = useCores();
  const baixa = useTelaBaixa();
  return (
    <Tela>
      <Topo titulo="Como funciona" apoio="Da ideia ao SoundCloud, em 10 entregas." aoVoltar={voltarOuHoje} />
      <ComoFunciona />
      <Secao titulo="Regras para terminar">
        <Grupo>
          {REGRAS.map((r, i) => (
            <View key={r}>
              {i > 0 ? <Separador /> : null}
              <Text style={[tipo.subtitulo, { color: c.texto, paddingVertical: baixa ? 4 : 9, paddingHorizontal: 20 }]}>{r}</Text>
            </View>
          ))}
        </Grupo>
      </Secao>
    </Tela>
  );
}
