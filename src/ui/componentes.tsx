import { BlurView } from 'expo-blur';
import { type ComponentRef, type ReactNode, type Ref, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Simbolo, type NomeSimbolo } from '@/ui/Simbolo';

import { useDentroDeAba } from './aba';
import { somar, useMargens } from './margens';
import { espaco, raio, tipo, type Cores } from './tokens';
import { useCores } from './useCores';

function useEstilos() {
  const c = useCores();
  return useMemo(() => ({ c, s: criar(c) }), [c]);
}

// ---------- estrutura da tela ----------

// Material translúcido do iOS: desfoca o que passa por baixo (barras do topo e do rodapé).
export function Vidro({ style }: { style: ViewStyle }) {
  const { c } = useEstilos();
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: c.vidro }]} />
    </View>
  );
}

// Tela padrão: o conteúdo rola por baixo de duas barras de vidro, a da área segura do topo
// (status bar, notch, Dynamic Island) e a do rodapé com as ações. Nada fica colado no topo.
export function Tela({
  children,
  rodape,
  rolar = true,
  refRolagem,
}: {
  children: ReactNode;
  rodape?: ReactNode;
  rolar?: boolean;
  refRolagem?: Ref<ComponentRef<typeof ScrollView>>;
}) {
  const { c } = useEstilos();
  const margens = useMargens();
  const { topo } = margens;
  // Dentro das abas, a barra de abas cuida da área segura de baixo.
  const base = useDentroDeAba() ? 0 : margens.base;
  const [alturaRodape, setAlturaRodape] = useState(0);
  const conteudo = { paddingHorizontal: espaco.l, gap: espaco.l } as const;
  const respiroTopo = somar(topo, espaco.m);
  const respiroBase = rodape ? alturaRodape + espaco.l : somar(base, espaco.xl);
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: c.fundo }}>
      {rolar ? (
        <ScrollView
          ref={refRolagem}
          style={{ flex: 1 }}
          contentContainerStyle={[conteudo, { flexGrow: 1, paddingTop: respiroTopo as number, paddingBottom: respiroBase as number }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[conteudo, { flex: 1, paddingTop: respiroTopo as number, paddingBottom: respiroBase as number }]}>{children}</View>
      )}
      {/* Barra da área segura do topo: o conteúdo some sob o vidro, não sob a status bar. */}
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: topo as number }}>
        <Vidro style={{}} />
      </View>
      {rodape ? (
        <View
          onLayout={(e) => setAlturaRodape(e.nativeEvent.layout.height)}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            paddingHorizontal: espaco.l,
            paddingTop: espaco.m,
            paddingBottom: somar(base, espaco.s) as number,
            gap: espaco.xs,
          }}
        >
          <Vidro style={{ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.separador }} />
          {rodape}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

// ---------- texto ----------

export function Destaque({ children }: { children: ReactNode }) {
  const { c } = useEstilos();
  return <Text style={{ color: c.texto, fontWeight: '600' }}>{children}</Text>;
}

// Texto de apoio no topo das telas: uma frase curta e direta, sem balão nem mascote.
export function Fala({ children }: { children: ReactNode; expressao?: string; tamanho?: number; valor?: number; cor?: string }) {
  const { c } = useEstilos();
  return <Text style={[tipo.corpo, { color: c.apoio }]}>{children}</Text>;
}

// Cabeçalho de seção, como nas listas agrupadas do iOS.
export function Rotulo({ children }: { children: ReactNode }) {
  const { c } = useEstilos();
  return <Text style={[tipo.secao, { color: c.apoio, paddingHorizontal: espaco.l, marginBottom: -espaco.s }]}>{children}</Text>;
}

// ---------- botões ----------

export function Botao({
  children,
  onPress,
  tipo: variante = 'principal',
  desabilitado = false,
  rotuloAcessivel,
}: {
  children: ReactNode;
  onPress: () => void;
  tipo?: 'principal' | 'texto';
  desabilitado?: boolean;
  rotuloAcessivel?: string;
}) {
  const { c, s } = useEstilos();
  const principal = variante === 'principal';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotuloAcessivel}
      accessibilityState={{ disabled: desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [principal ? s.botaoPrincipal : s.botaoTexto, desabilitado && { opacity: 0.35 }, pressed && { opacity: principal ? 0.82 : 0.5 }]}
    >
      <Text style={[tipo.corpoForte, { color: principal ? c.acaoTexto : c.link, fontWeight: principal ? '600' : '400' }]}>{children}</Text>
    </Pressable>
  );
}

// Botão redondo de vidro (voltar, menu), como os controles flutuantes do iOS.
export function BotaoCircular({ simbolo, rotulo, onPress }: { simbolo: NomeSimbolo; rotulo: string; onPress: () => void }) {
  const { c, s } = useEstilos();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={rotulo} onPress={onPress} hitSlop={6} style={({ pressed }) => [s.circular, pressed && { opacity: 0.6 }]}>
      <Simbolo name={simbolo} size={18} weight="semibold" tintColor={c.texto} />
    </Pressable>
  );
}

// ---------- blocos de conteúdo ----------

// Lista agrupada (inset grouped): fundo cinza, cantos de 12 e separadores finos.
export function Grupo({ children, estilo }: { children: ReactNode; estilo?: ViewStyle }) {
  const { s } = useEstilos();
  return <View style={[s.grupo, estilo]}>{children}</View>;
}

export function Cartao({ children, estilo }: { children: ReactNode; estilo?: ViewStyle }) {
  const { s } = useEstilos();
  return <View style={[s.cartao, estilo]}>{children}</View>;
}

export function Barra({ porcento, cor }: { porcento: number; cor?: string }) {
  const { c } = useEstilos();
  const p = Math.max(0, Math.min(100, porcento));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: p }}
      style={{ height: 4, borderRadius: 2, backgroundColor: c.linha, overflow: 'hidden' }}
    >
      <View style={{ width: `${p}%`, height: '100%', borderRadius: 2, backgroundColor: cor ?? c.acao }} />
    </View>
  );
}

// ---------- estilos ----------

function criar(c: Cores) {
  return StyleSheet.create({
    botaoPrincipal: { height: 50, borderRadius: raio.botao, backgroundColor: c.acao, alignItems: 'center', justifyContent: 'center', paddingHorizontal: espaco.xl },
    botaoTexto: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: espaco.m },
    circular: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(118,118,128,0.24)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    grupo: { backgroundColor: c.celula, borderRadius: raio.grupo, overflow: 'hidden' },
    cartao: { backgroundColor: c.celula, borderRadius: raio.cartao, padding: espaco.l },
  });
}
