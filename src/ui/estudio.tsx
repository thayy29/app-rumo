import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { FASE, FASES, type Fase } from '@/base';

import { BotaoCircular, Etiqueta } from './componentes';
import { Simbolo } from './Simbolo';
import { curva, espaco, raio, tempo, tipo } from './tokens';
import { useCores } from './useCores';

// Componentes do estúdio: entregas, seletores e linhas de tarefa, sobre as peças Seixo (ADR-021).

// Etiqueta da entrega: "Entrega 3 de 10 · Esqueleto". O número diz onde a track está.
export function EtiquetaFase({ fase, texto }: { fase: Fase; texto?: string }) {
  return <Etiqueta>{texto ?? `Entrega ${FASE[fase].numero} de ${FASES.length} · ${FASE[fase].nome}`}</Etiqueta>;
}

// Número de uma entrega ou de um passo, em baixo-relevo. Aceso quando é o de agora.
export function Numero({ children, aceso = false }: { children: ReactNode; aceso?: boolean }) {
  const c = useCores();
  return (
    <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: aceso ? c.acao : undefined, boxShadow: aceso ? undefined : c.dentro }}>
      <Text style={[tipo.mono, { color: aceso ? c.acaoTexto : c.texto, fontWeight: '500' }]}>{children}</Text>
    </View>
  );
}

const pousar = cubicBezier(...curva.pousar);

// Filtro (t-seg): 2 a 4 opções no mesmo trilho; a seleção desliza até a escolhida.
export function Chips<T extends string>({
  opcoes,
  valor,
  aoEscolher,
  rotulo,
}: {
  opcoes: readonly { id: T; nome: string }[];
  valor: T;
  aoEscolher: (id: T) => void;
  rotulo: string;
}) {
  const c = useCores();
  const calmo = useReducedMotion();
  const [largura, setLargura] = useState(0);
  const cada = (largura - 10 - (opcoes.length - 1) * 4) / opcoes.length;
  const i = opcoes.findIndex((o) => o.id === valor);
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={rotulo}
      onLayout={(e) => setLargura(e.nativeEvent.layout.width)}
      style={{ flexDirection: 'row', borderRadius: raio.pilula, padding: 5, gap: 4, boxShadow: c.dentro }}
    >
      {largura > 0 && i >= 0 ? (
        <Animated.View
          style={{
            position: 'absolute',
            top: 5,
            bottom: 5,
            left: 5,
            width: cada,
            borderRadius: raio.pilula,
            backgroundColor: c.superficie,
            boxShadow: c.sobe,
            transform: [{ translateX: i * (cada + 4) }],
            transitionProperty: 'transform',
            transitionDuration: calmo ? 0 : tempo.filtro,
            transitionTimingFunction: pousar,
          }}
        />
      ) : null}
      {opcoes.map((o) => {
        const ativo = o.id === valor;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: ativo }}
            onPress={() => aoEscolher(o.id)}
            style={{ flex: 1, minHeight: 44, borderRadius: raio.pilula, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}
          >
            <Text numberOfLines={1} style={[tipo.botao, { color: ativo ? c.texto : c.apoio }]}>
              {o.nome}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Número com - e +, para o BPM.
export function Passos({ valor, aoMudar, min, max, rotulo, sufixo }: { valor: number; aoMudar: (v: number) => void; min: number; max: number; rotulo: string; sufixo?: string }) {
  const c = useCores();
  const botao = (sinal: -1 | 1) => (
    <BotaoCircular
      simbolo={sinal < 0 ? 'minus' : 'plus'}
      rotulo={sinal < 0 ? `Diminuir ${rotulo}` : `Aumentar ${rotulo}`}
      onPress={() => aoMudar(Math.max(min, Math.min(max, valor + sinal)))}
    />
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.l }}>
      {botao(-1)}
      <Text accessibilityLabel={`${rotulo}: ${valor}`} accessibilityLiveRegion="polite" style={[tipo.mono, { color: c.texto, fontSize: 34, lineHeight: 42, minWidth: 96, textAlign: 'center' }]}>
        {valor}
        {sufixo ? <Text style={[tipo.subtitulo, { color: c.apoio }]}> {sufixo}</Text> : null}
      </Text>
      {botao(1)}
    </View>
  );
}

// O círculo que marca algo como feito.
export function Marca({ feita, rotulo, aoMarcar, somenteLeitura = false }: { feita: boolean; rotulo: string; aoMarcar: () => void; somenteLeitura?: boolean }) {
  const c = useCores();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: feita, disabled: somenteLeitura }}
      accessibilityLabel={rotulo}
      hitSlop={10}
      disabled={somenteLeitura}
      onPress={aoMarcar}
      style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: feita ? c.acao : c.controle, backgroundColor: feita ? c.acao : 'transparent', opacity: somenteLeitura ? 0.6 : 1, alignItems: 'center', justifyContent: 'center' }}
    >
      {feita ? <Simbolo name="checkmark" size={15} weight="bold" tintColor={c.acaoTexto} /> : null}
    </Pressable>
  );
}

// Uma tarefa da entrega: o círculo marca feita; o resto mostra o que é.
export function LinhaTarefa({ texto, detalhe, feita, aoMarcar, direita, somenteLeitura }: { texto: string; detalhe?: string | null; feita: boolean; aoMarcar: () => void; direita?: ReactNode; somenteLeitura?: boolean }) {
  const c = useCores();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m, paddingVertical: 10, paddingHorizontal: 20 }}>
      <Marca feita={feita} rotulo={texto} aoMarcar={aoMarcar} somenteLeitura={somenteLeitura} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[tipo.subtitulo, { color: feita ? c.apoio : c.texto, textDecorationLine: feita ? 'line-through' : 'none' }]}>{texto}</Text>
        {detalhe ? <Text style={[tipo.nota, { color: c.apoio }]}>{detalhe}</Text> : null}
      </View>
      {direita}
    </View>
  );
}

// Divisória decorativa entre linhas de um grupo.
export function Separador({ recuo = 20 }: { recuo?: number }) {
  const c = useCores();
  return <View style={{ height: 1, backgroundColor: c.linha, opacity: 0.6, marginLeft: recuo, marginRight: 20 }} />;
}

// Topo das telas: voltar, título e etapa na mesma linha, para sobrar tela para o conteúdo.
export function Topo({ titulo, apoio, aoVoltar, passo }: { titulo: string; apoio?: string; aoVoltar?: () => void; passo?: string }) {
  const c = useCores();
  return (
    <View style={{ gap: espaco.s }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
        {aoVoltar ? <BotaoCircular simbolo="chevron.left" rotulo="Voltar" tamanho={44} onPress={aoVoltar} /> : null}
        <Text accessibilityRole="header" numberOfLines={1} style={[aoVoltar ? tipo.titulo1 : tipo.tituloGrande, { color: c.texto, flex: 1 }]}>
          {titulo}
        </Text>
        {passo ? <Etiqueta>{passo}</Etiqueta> : null}
      </View>
      {apoio ? (
        <Text style={[tipo.subtitulo, { color: c.apoio }]} numberOfLines={2}>
          {apoio}
        </Text>
      ) : null}
    </View>
  );
}
