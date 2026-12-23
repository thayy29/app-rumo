import { Text, View } from 'react-native';

import { COMO_FUNCIONA } from '@/base';

import { Numero } from './estudio';
import { espaco, tipo } from './tokens';
import { useCores } from './useCores';

export function ComoFunciona() {
  const c = useCores();
  return (
    <View style={{ alignSelf: 'stretch', gap: espaco.l }}>
      {COMO_FUNCIONA.map((p, i) => (
        <View key={p.titulo} style={{ flexDirection: 'row', gap: espaco.m }}>
          <Numero>{i + 1}</Numero>
          <View style={{ flex: 1 }}>
            <Text style={[tipo.corpoForte, { color: c.texto }]}>{p.titulo}</Text>
            <Text style={[tipo.subtitulo, { color: c.apoio }]}>{p.texto}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}
