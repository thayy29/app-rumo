import { BlurView } from 'expo-blur';
import { type ComponentRef, type ReactNode, type Ref, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';

import { Simbolo, type NomeSimbolo } from '@/ui/Simbolo';

import { ALTURA_MENU, useDentroDeAba } from './aba';
import { somar, useMargens } from './margens';
import { Toque, type BotaoRef } from './Toque';
import { useTelaBaixa } from './telaBaixa';
import { espaco, raio, RESPIRO, tipo } from './tokens';
import { useCores, useTema } from './useCores';

// Componentes Seixo da identidade th (ADR-021). Relevo para fora no que se toca ou se destaca;
// para dentro em trilhos, campos e etiquetas.

// ---------- estrutura da tela ----------

// Tela padrão: o conteúdo rola por baixo da área segura do topo e das ações do rodapé.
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
  const c = useCores();
  const { escuro } = useTema();
  const margens = useMargens();
  const { topo } = margens;
  // Nas abas, sobra espaço embaixo para o menu flutuante.
  const base = useDentroDeAba() ? somar(margens.base, ALTURA_MENU + espaco.s) : margens.base;
  const [alturaRodape, setAlturaRodape] = useState(0);
  const baixa = useTelaBaixa();
  const conteudo = { paddingHorizontal: espaco.l, gap: baixa ? espaco.m : RESPIRO, width: '100%', maxWidth: 560, alignSelf: 'center' } as const;
  const respiroTopo = somar(topo, baixa ? espaco.s : espaco.l);
  const respiroBase = rodape ? alturaRodape + espaco.s : somar(base, espaco.xl);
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
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: topo as number, overflow: 'hidden' }}>
        <BlurView intensity={40} tint={escuro ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: c.topo }]} />
      </View>
      {rodape ? (
        <View
          pointerEvents="box-none"
          onLayout={(e) => setAlturaRodape(e.nativeEvent.layout.height)}
          style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: espaco.xl, paddingBottom: somar(base, espaco.m) as number, backgroundImage: c.rodape }}
        >
          <View style={{ gap: espaco.s, paddingHorizontal: espaco.l, width: '100%', maxWidth: 560, alignSelf: 'center' }}>{rodape}</View>
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

// ---------- texto ----------

export function Destaque({ children }: { children: ReactNode }) {
  const c = useCores();
  return <Text style={{ color: c.texto, fontWeight: '600' }}>{children}</Text>;
}

// Texto de apoio no topo das telas: uma frase curta e direta.
export function Fala({ children }: { children: ReactNode }) {
  const c = useCores();
  return <Text style={[tipo.corpo, { color: c.apoio }]}>{children}</Text>;
}

// Título de um grupo ou nome de um campo, sempre visível acima dele.
export function Rotulo({ children }: { children: ReactNode }) {
  const c = useCores();
  return <Text style={[tipo.secao, { color: c.apoio, paddingHorizontal: espaco.xs }]}>{children}</Text>;
}

export function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View style={{ gap: espaco.s }}>
      <Rotulo>{titulo}</Rotulo>
      {children}
    </View>
  );
}

// Etiqueta (t-tag): informação curta, em baixo-relevo.
export function Etiqueta({ children }: { children: ReactNode }) {
  const c = useCores();
  return (
    <View style={{ minHeight: 30, justifyContent: 'center', paddingHorizontal: 13, borderRadius: raio.pilula, boxShadow: c.dentro }}>
      <Text style={[tipo.nota, { color: c.texto }]}>{children}</Text>
    </View>
  );
}

// ---------- botões ----------

type TipoBotao = 'principal' | 'secundario' | 'texto' | 'perigo';

// Um principal por tela. Secundário para apoio; texto para ações leves; perigo para apagar: a tinta da
// marca, que não se confunde com o azul de seguir (a identidade não tem vermelho).
export function Botao({
  children,
  onPress,
  tipo: variante = 'principal',
  simbolo,
  expandido,
  desabilitado = false,
  rotuloAcessivel,
  refBotao,
}: {
  children: ReactNode;
  onPress: () => void;
  tipo?: TipoBotao;
  simbolo?: NomeSimbolo;
  expandido?: boolean;
  desabilitado?: boolean;
  rotuloAcessivel?: string;
  refBotao?: Ref<BotaoRef>;
}) {
  const c = useCores();
  const cor = desabilitado ? c.apoio : { principal: c.acaoTexto, secundario: c.texto, texto: c.destaque, perigo: c.fundo }[variante];
  return (
    <Toque
      ref={refBotao}
      accessibilityRole="button"
      accessibilityLabel={rotuloAcessivel}
      accessibilityState={{ disabled: desabilitado, expanded: expandido }}
      disabled={desabilitado}
      onPress={onPress}
      estilo={({ apertado, emCima }) => [
        { minHeight: variante === 'texto' ? 44 : 52, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: variante === 'texto' ? 14 : 24, borderRadius: raio.pilula },
        desabilitado
          ? { borderWidth: 1.5, borderStyle: 'dashed', borderColor: c.controle }
          : variante === 'principal'
            ? { backgroundColor: c.acaoPressionada, backgroundImage: apertado || emCima ? undefined : c.acaoFace, boxShadow: apertado ? c.acaoAperta : c.brilho }
            : variante === 'perigo'
              ? { backgroundColor: c.texto, opacity: apertado ? 0.8 : 1 }
            : variante === 'texto'
              ? { boxShadow: apertado ? c.dentro : undefined }
              : { backgroundImage: c.face, boxShadow: apertado ? c.aperta : emCima ? c.sobeMais : c.sobe },
      ]}
    >
      {simbolo ? <Simbolo name={simbolo} size={20} tintColor={cor} weight="medium" /> : null}
      <Text style={[tipo.botao, { color: cor, textAlign: 'center', flexShrink: 1 }]}>{children}</Text>
    </Toque>
  );
}

// Botão de ícone (voltar, somar), sempre com nome acessível.
export function BotaoCircular({ simbolo, rotulo, onPress, tamanho = 52, desabilitado = false }: { simbolo: NomeSimbolo; rotulo: string; onPress: () => void; tamanho?: number; desabilitado?: boolean }) {
  const c = useCores();
  return (
    <Toque
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      estilo={({ apertado, emCima }) => ({
        width: tamanho,
        height: tamanho,
        borderRadius: raio.pilula,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundImage: c.face,
        opacity: desabilitado ? 0.35 : 1,
        boxShadow: apertado ? c.aperta : emCima ? c.sobeMais : c.sobe,
      })}
    >
      <Simbolo name={simbolo} size={22} weight="medium" tintColor={c.texto} />
    </Toque>
  );
}

// ---------- blocos de conteúdo ----------

// Lista numa peça só. A sombra fica na casca; o corte dos cantos, no miolo.
export function Grupo({ children }: { children: ReactNode }) {
  const c = useCores();
  return (
    <View style={{ borderRadius: raio.cartao, backgroundImage: c.face, boxShadow: c.sobe }}>
      <View style={{ borderRadius: raio.cartao, overflow: 'hidden', paddingVertical: espaco.xs }}>{children}</View>
    </View>
  );
}

export function Cartao({ children, estilo }: { children: ReactNode; estilo?: ViewStyle }) {
  const c = useCores();
  return <View style={[{ borderRadius: raio.cartao, padding: 20, backgroundImage: c.face, boxShadow: c.sobe }, estilo]}>{children}</View>;
}

export function Barra({ porcento }: { porcento: number }) {
  const c = useCores();
  const p = Math.max(0, Math.min(100, porcento));
  return (
    <View accessible accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: p }} style={{ height: 12, borderRadius: 99, overflow: 'hidden', boxShadow: c.dentro }}>
      <View style={{ width: `${p}%`, height: '100%', borderRadius: 99, backgroundColor: c.ponto }} />
    </View>
  );
}

// Campo (t-field): contorno que se vê, cantos de 18 e texto de 16 px ou mais. Dentro de um cartão ou não.
export function Campo({ multiline, style, ...props }: TextInputProps) {
  const c = useCores();
  return (
    <TextInput
      {...props}
      multiline={multiline}
      placeholderTextColor={c.apoio}
      style={[
        tipo.subtitulo,
        { minHeight: multiline ? 88 : 54, borderRadius: raio.campo, borderWidth: 1.5, borderColor: c.controle, color: c.texto, paddingHorizontal: 18, boxShadow: c.dentro },
        multiline ? { paddingVertical: 14, textAlignVertical: 'top' } : null,
        style,
      ]}
    />
  );
}

// Aviso (t-note): o que aconteceu e o que dá para fazer. O texto explica mesmo sem a cor.
export function Aviso({ tom, titulo, children, acao }: { tom: 'alerta' | 'erro'; titulo?: string; children: ReactNode; acao?: { texto: string; onPress: () => void } }) {
  const c = useCores();
  const cor = tom === 'erro' ? c.texto : c.alerta;
  return (
    <View
      accessibilityRole="alert"
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, paddingVertical: 14, paddingLeft: 20, paddingRight: 12, borderRadius: raio.cartao, backgroundImage: c.face, boxShadow: c.sobe }}
    >
      <Simbolo name="alerta" size={22} tintColor={cor} weight="medium" />
      <Text style={[tipo.subtitulo, { color: c.texto, flexGrow: 1, flexShrink: 1, flexBasis: 150 }]}>
        {titulo ? <Text style={{ color: cor, fontWeight: '600' }}>{titulo} </Text> : null}
        {children}
      </Text>
      {acao ? (
        <Botao tipo="texto" onPress={acao.onPress}>
          {acao.texto}
        </Botao>
      ) : null}
    </View>
  );
}
