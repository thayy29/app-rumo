import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { useBancoPronto } from '@/data/preparar';
import { repararDiasDificeis } from '@/features/bloco';
import { useAtualizacaoWeb } from '@/platform/atualizar';
import '@/platform/notificacoes';
import { useProtegerDados } from '@/platform/protegerDados';
import { aplicarNaPagina } from '@/platform/temaGuardado';
import { Aviso } from '@/ui/componentes';
import { Dialogo } from '@/ui/Dialogo';
import { useFontes } from '@/ui/fontes';
import { Carregando } from '@/ui/LogoTh';
import { useCores, useTema } from '@/ui/useCores';

export default function RootLayout() {
  const c = useCores();
  const { escuro } = useTema();
  const fontesProntas = useFontes();
  // As migrações rodam antes de qualquer tela (ADR-002).
  const { pronto: success, erro: error } = useBancoPronto();
  useAtualizacaoWeb();
  useProtegerDados();
  // Uma vez por abertura, depois das migrações: desfaz dias difíceis que concluíram a tarefa inteira.
  useEffect(() => {
    if (success) repararDiasDificeis();
  }, [success]);

  useEffect(() => aplicarNaPagina(escuro ? 'dark' : 'light', c.fundo), [escuro, c]);

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: c.fundo }}>
        <Aviso tom="erro">Não consegui abrir seus dados, mas eles continuam guardados. Feche o app e abra de novo; não limpe os dados do navegador. ({error.message})</Aviso>
      </View>
    );
  }
  if (!success || !fontesProntas) return <Espera />;

  // Pilha na raiz; as abas (Hoje, Tracks, Mais) moram em (abas). Detalhes abrem por cima delas.
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style={escuro ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fundo } }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="inicio" options={{ animation: 'fade' }} />
        <Stack.Screen name="boas-vindas" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="nova-track" />
        <Stack.Screen name="(abas)" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="foco" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="entrega-feita" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="trilha" />
        <Stack.Screen name="entrega" />
        <Stack.Screen name="automacao" />
        <Stack.Screen name="mapa" />
        <Stack.Screen name="guia" />
        <Stack.Screen name="conquistas" />
        <Stack.Screen name="diagnostico" />
        <Stack.Screen name="travei" />
        <Stack.Screen name="guardar" />
        <Stack.Screen name="track" />
        <Stack.Screen name="problemas" />
        <Stack.Screen name="copia" />
        <Stack.Screen name="estudio" />
      </Stack>
      <Dialogo />
    </GestureHandlerRootView>
  );
}

// Só mostra o carregamento se a espera passar de 300 ms, para a tela não piscar.
function Espera() {
  const c = useCores();
  const [demorou, setDemorou] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setDemorou(true), 300);
    return () => clearTimeout(id);
  }, []);
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: c.fundo }}>{demorou ? <Carregando /> : null}</View>;
}
