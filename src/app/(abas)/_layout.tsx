import { Tabs } from 'expo-router/js-tabs';

import { ContextoAba } from '@/ui/aba';
import { BarraDeAbas } from '@/ui/BarraDeAbas';
import { useCores } from '@/ui/useCores';

// Três abas, sempre à mão (ADR-007 revisto): Hoje é a entrega, Tracks troca de música,
// Mais guarda o método e as ferramentas. Telas de detalhe abrem por cima, sem a barra.
export default function LayoutAbas() {
  const c = useCores();
  return (
    <ContextoAba.Provider value>
      <Tabs
        tabBar={(props) => <BarraDeAbas {...props} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.fundo }, animation: 'fade' }}
      >
        <Tabs.Screen name="hoje" />
        <Tabs.Screen name="tracks" />
        <Tabs.Screen name="menu" />
      </Tabs>
    </ContextoAba.Provider>
  );
}
