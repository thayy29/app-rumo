import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { StyleSheet, Text, View } from 'react-native';

import { ALTURA_MENU } from './aba';
import { somar, useMargens } from './margens';
import { Simbolo, type NomeSimbolo } from './Simbolo';
import { Toque } from './Toque';
import { espaco, raio, tipo } from './tokens';
import { useCores, useTema } from './useCores';

export const ABAS: Record<string, { titulo: string; simbolo: NomeSimbolo }> = {
  hoje: { titulo: 'Hoje', simbolo: 'sun.max' },
  tracks: { titulo: 'Tracks', simbolo: 'music.note.list' },
  menu: { titulo: 'Mais', simbolo: 'square.grid.2x2' },
};

// Menu flutuante (t-dock): uma pílula de vidro sobre o conteúdo. O nome fica junto do ícone,
// para ninguém precisar adivinhar.
export function BarraDeAbas({ state, navigateToTab }: BottomTabBarProps) {
  const c = useCores();
  const { escuro } = useTema();
  const { base } = useMargens();
  return (
    <View
      accessibilityRole="tablist"
      style={{ position: 'absolute', left: espaco.l, right: espaco.l, bottom: somar(base, espaco.s) as number, height: ALTURA_MENU, borderRadius: raio.pilula, boxShadow: c.sobe }}
    >
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: raio.pilula, overflow: 'hidden' }]}>
        <BlurView intensity={40} tint={escuro ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: c.veu }]} />
      </View>
      <View style={{ flex: 1, flexDirection: 'row', gap: 4, padding: 6 }}>
        {state.routes.map((rota, i) => {
          const aba = ABAS[rota.name];
          if (!aba) return null;
          const ativa = state.index === i;
          const cor = ativa ? c.acaoTexto : c.apoio;
          return (
            <Toque
              key={rota.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
              accessibilityLabel={aba.titulo}
              onPress={() => {
                if (!ativa) navigateToTab(rota.key);
              }}
              estilo={() => ({
                flex: 1,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                borderRadius: raio.pilula,
                backgroundImage: ativa ? c.acaoFace : undefined,
              })}
            >
              <Simbolo name={aba.simbolo} size={20} tintColor={cor} weight="medium" />
              <Text style={[tipo.botao, { color: cor }]}>{aba.titulo}</Text>
            </Toque>
          );
        })}
      </View>
    </View>
  );
}
