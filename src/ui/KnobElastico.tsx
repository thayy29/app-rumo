import { useState } from 'react';
import { View } from 'react-native';

import { Mascote, type Expressao } from './Mascote';

const MENOR = 56; // menor que isso o rosto some: melhor dar o espaço ao texto

// O Knob fica com o que sobra da tela. Primeiro cabe o que a pessoa precisa ler e tocar; ele
// cresce até o tamanho máximo, encolhe em iPhone menor e sai quando não há lugar.
export function KnobElastico({ maximo, ...props }: { maximo: number; expressao?: Expressao; valor?: number; gira?: boolean }) {
  const [altura, setAltura] = useState(0);
  const tamanho = Math.min(maximo, Math.floor(altura));
  return (
    <View
      onLayout={(e) => setAltura(e.nativeEvent.layout.height)}
      style={{ flexGrow: 1, flexShrink: 1, flexBasis: 0, minHeight: 0, maxHeight: maximo, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' }}
    >
      {tamanho >= MENOR ? (
        <View style={{ position: 'absolute' }}>
          <Mascote {...props} tamanho={tamanho} />
        </View>
      ) : null}
    </View>
  );
}
