import { useRef, type ReactNode } from 'react';
import { Pressable, Text } from 'react-native';
import Swipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { tipo } from './tokens';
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
    <Animated.View style={[{ width: LARGURA }, estilo]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Apagar ${nome}`} onPress={onPress} style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.erro, opacity: pressed ? 0.8 : 1 })}>
        <Text style={[tipo.botao, { color: c.fundo }]}>Apagar</Text>
      </Pressable>
    </Animated.View>
  );
}
