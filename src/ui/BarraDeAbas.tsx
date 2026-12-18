import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Vidro } from './componentes';
import { somar, useMargens } from './margens';
import { Simbolo, type NomeSimbolo } from './Simbolo';
import { useCores } from './useCores';

export const ABAS: Record<string, { titulo: string; simbolo: NomeSimbolo }> = {
  hoje: { titulo: 'Hoje', simbolo: 'sun.max' },
  tracks: { titulo: 'Tracks', simbolo: 'music.note.list' },
  menu: { titulo: 'Mais', simbolo: 'square.grid.2x2' },
};

// Barra de abas do iOS: vidro, ícone sobre o rótulo, a aba atual na cor de ação.
export function BarraDeAbas({ state, navigateToTab }: BottomTabBarProps) {
  const c = useCores();
  const { base } = useMargens();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', paddingTop: 6, paddingBottom: somar(base, 4) as number }}>
      <Vidro style={{ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(84,84,88,0.65)' }} />
      {state.routes.map((rota, i) => {
        const aba = ABAS[rota.name];
        if (!aba) return null;
        const ativa = state.index === i;
        const cor = ativa ? c.acao : '#8E8E93';
        return (
          <Pressable
            key={rota.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
            accessibilityLabel={aba.titulo}
            onPress={() => {
              if (!ativa) navigateToTab(rota.key);
            }}
            style={({ pressed }) => ({ flex: 1, alignItems: 'center', gap: 2, minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
          >
            <Simbolo name={aba.simbolo} size={24} tintColor={cor} weight={ativa ? 'semibold' : 'regular'} />
            <Text style={{ fontSize: 10, lineHeight: 12, fontWeight: '500', letterSpacing: 0.1, color: cor }}>{aba.titulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
