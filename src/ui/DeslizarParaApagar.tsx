import { useRef, type ReactNode } from 'react';
import { Text } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Toque } from './Toque';
import { raio, tipo } from './tokens';
import { useCores } from './useCores';

const LARGURA = 96;

// Só uma linha fica aberta: abrir outra fecha a anterior, como no Mail e no Notas.
let aberta: SwipeableMethods | null = null;

// Deslizar a linha para a esquerda mostra Apagar. Quem chama confirma antes de apagar de vez.
export function DeslizarParaApagar({ nome, aoApagar, children }: { nome: string; aoApagar: () => void; children: ReactNode }) {
  const ref = useRef<SwipeableMethods>(null);
  return (
    <Swipeable
      ref={ref}
      friction={1.4}
      rightThreshold={LARGURA / 2}
      overshootRight={false}
      dragOffsetFromRight={16}
      onSwipeableWillOpen={() => {
        if (aberta && aberta !== ref.current) aberta.close();
        aberta = ref.current;
      }}
      onSwipeableClose={() => {
        if (aberta === ref.current) aberta = null;
      }}
      renderRightActions={(_, deslocamento, metodos) => (
        <Acao
          nome={nome}
          deslocamento={deslocamento}
          onPress={() => {
            metodos.close();
            aoApagar();
          }}
        />
      )}
    >
      {children}
    </Swipeable>
  );
}

function Acao({ nome, deslocamento, onPress }: { nome: string; deslocamento: SharedValue<number>; onPress: () => void }) {
  const c = useCores();
  // Entra junto com o dedo, encostada na linha, sem aparecer por baixo dela.
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: LARGURA + deslocamento.value }] }));
  return (
    <Animated.View style={[{ width: LARGURA, justifyContent: 'center' }, estilo]}>
      <Toque
        accessibilityRole="button"
        accessibilityLabel={`Apagar ${nome}`}
        onPress={onPress}
        estilo={({ apertado }) => ({ height: 44, width: LARGURA - 16, borderRadius: raio.pilula, alignItems: 'center', justifyContent: 'center', backgroundColor: c.texto, opacity: apertado ? 0.8 : 1 })}
      >
        <Text style={[tipo.botao, { color: c.fundo }]}>Apagar</Text>
      </Toque>
    </Animated.View>
  );
}
