import { Text, View } from 'react-native';

import { SINTOMAS } from '@/base';
import { Fala, Destaque, Grupo, Tela } from '@/ui/componentes';
import { Separador, Topo } from '@/ui/estudio';
import { espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Travei: o sintoma e a ação pronta, para o momento em que se desiste. Sem julgamento.
export default function Travei() {
  const c = useCores();
  return (
    <Tela>
      <Topo titulo="Travei" apoio="Ache o que está acontecendo" aoVoltar={voltarOuHoje} />
      <Fala expressao="calmo">
        Travar faz parte. <Destaque>Escolha o que mais parece com agora</Destaque> e faça só a ação.
      </Fala>
      <Grupo>
        {SINTOMAS.map((s, i) => (
          <View key={s.sintoma}>
            {i > 0 ? <Separador /> : null}
            <View style={{ paddingVertical: 14, paddingHorizontal: espaco.l, gap: 4 }}>
              <Text style={[tipo.corpoForte, { color: c.texto }]}>{s.sintoma}</Text>
              <Text style={[tipo.subtitulo, { color: c.acao }]}>{s.acao}</Text>
            </View>
          </View>
        ))}
      </Grupo>
    </Tela>
  );
}
