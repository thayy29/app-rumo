import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { useBancoPronto } from '@/data/preparar';
import { repararDiasDificeis } from '@/features/bloco';
import { useAtualizacaoWeb } from '@/platform/atualizar';
import '@/platform/notificacoes';
import { useCores } from '@/ui/useCores';

export default function RootLayout() {
  const c = useCores();
  // As migrações rodam antes de qualquer tela (ADR-002).
  const { pronto: success, erro: error } = useBancoPronto();
  useAtualizacaoWeb();
  // Uma vez por abertura, depois das migrações: desfaz dias difíceis que concluíram a tarefa inteira.
  useEffect(() => {
    if (success) repararDiasDificeis();
  }, [success]);

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: c.fundo }}>
        <Text style={{ color: c.alerta, fontSize: 17 }}>Algo saiu do lugar ao preparar seus dados: {error.message}</Text>
      </View>
    );
  }
  if (!success) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: c.fundo }}>
        <ActivityIndicator />
      </View>
    );
  }

  // Pilha na raiz; as abas (Hoje, Tracks, Mais) moram em (abas). Detalhes abrem por cima delas.
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.fundo } }}>
        <Stack.Screen name="index" options={{ animation: 'none' }} />
        <Stack.Screen name="inicio" options={{ animation: 'fade' }} />
        <Stack.Screen name="boas-vindas" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="nova-track" />
        <Stack.Screen name="(abas)" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="foco" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="trilha" />
        <Stack.Screen name="automacao" />
        <Stack.Screen name="mapa" />
        <Stack.Screen name="guia" />
        <Stack.Screen name="conquistas" />
        <Stack.Screen name="diagnostico" />
        <Stack.Screen name="travei" />
        <Stack.Screen name="estudio" />
      </Stack>
    </>
  );
}
