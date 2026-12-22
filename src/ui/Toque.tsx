import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { curva, tempo } from './tokens';

const PressableAnimado = Animated.createAnimatedComponent(Pressable);
const pousar = cubicBezier(...curva.pousar);

export type BotaoRef = ComponentRef<typeof Pressable>;

type Estado = { apertado: boolean; emCima: boolean };

// O toque da marca: sobe 2 px com o mouse em cima, afunda na hora e volta devagar, sem quicar.
// Quem usa decide a cor e a sombra de cada estado; o movimento é sempre este.
export function Toque({
  estilo,
  children,
  disabled,
  ref,
  ...resto
}: Omit<PressableProps, 'style' | 'children'> & { estilo: (e: Estado) => StyleProp<ViewStyle>; children: ReactNode; ref?: Ref<BotaoRef> }) {
  const calmo = useReducedMotion();
  const [apertado, setApertado] = useState(false);
  const [emCima, setEmCima] = useState(false);
  const e = { apertado: apertado && !disabled, emCima: emCima && !disabled };
  return (
    <PressableAnimado
      {...resto}
      ref={ref}
      disabled={disabled}
      onPressIn={() => setApertado(true)}
      onPressOut={() => setApertado(false)}
      onHoverIn={() => setEmCima(true)}
      onHoverOut={() => setEmCima(false)}
      style={[
        estilo(e),
        {
          transform: [{ translateY: e.emCima && !e.apertado ? -2 : 0 }, { scale: e.apertado ? 0.97 : 1 }],
          transitionProperty: 'transform',
          transitionDuration: calmo ? 0 : e.apertado ? tempo.toque : tempo.pouso,
          transitionTimingFunction: pousar,
        },
      ]}
    >
      {children}
    </PressableAnimado>
  );
}
