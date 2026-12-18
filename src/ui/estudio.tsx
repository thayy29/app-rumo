import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FASE, FASES, type Fase } from '@/base';

import { Simbolo } from './Simbolo';
import { corDaFase, espaco, raio, tipo } from './tokens';
import { useCores } from './useCores';

// Componentes do estúdio (ADR-020): fases com cor, seletores e linhas de tarefa.

// As 8 fases como as faixas de uma DAW: feitas cheias, a atual acesa, as próximas apagadas.
export function TiraDeFases({ atual, terminada = false }: { atual: Fase; terminada?: boolean }) {
  const c = useCores();
  const i = FASES.indexOf(atual);
  return (
    <View accessible accessibilityLabel={terminada ? 'Track terminada' : `Entrega ${i + 1} de ${FASES.length}: ${FASE[atual].nome}`} style={{ flexDirection: 'row', gap: 4 }}>
      {FASES.map((f, j) => {
        const feita = terminada || j < i;
        const agora = !terminada && j === i;
        return (
          <View
            key={f}
            style={{
              flex: agora ? 2.2 : 1,
              height: 8,
              borderRadius: 4,
              backgroundColor: feita || agora ? corDaFase[f] : c.celula2,
              opacity: feita ? 0.55 : 1,
            }}
          />
        );
      })}
    </View>
  );
}

// Rótulo da entrega: um ponto na cor dela e "Entrega 3 de 10 · Esqueleto", sem caixa alta.
export function EtiquetaFase({ fase, texto }: { fase: Fase; texto?: string }) {
  const c = useCores();
  const cor = corDaFase[fase];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: cor }} />
      <Text style={[tipo.subtitulo, { color: c.apoio, fontWeight: '500' }]}>
        {texto ?? `Entrega ${FASE[fase].numero} de ${FASES.length} · ${FASE[fase].nome}`}
      </Text>
    </View>
  );
}

// Controle segmentado, como no iOS: as opções dividem a largura e a escolhida fica em relevo.
export function Chips<T extends string>({
  opcoes,
  valor,
  aoEscolher,
  rotulo,
}: {
  opcoes: readonly { id: T; nome: string; cor?: string }[];
  valor: T;
  aoEscolher: (id: T) => void;
  rotulo: string;
}) {
  const c = useCores();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={rotulo}
      style={{ flexDirection: 'row', backgroundColor: 'rgba(118,118,128,0.24)', borderRadius: 10, padding: 2, gap: 2 }}
    >
      {opcoes.map((o) => {
        const ativo = o.id === valor;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: ativo }}
            onPress={() => aoEscolher(o.id)}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: 40,
              borderRadius: 8,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 6,
              backgroundColor: ativo ? '#636366' : 'transparent',
              opacity: pressed && !ativo ? 0.6 : 1,
            })}
          >
            <Text numberOfLines={1} style={[tipo.subtitulo, { color: c.texto, fontWeight: ativo ? '600' : '400' }]}>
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
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={sinal < 0 ? `Diminuir ${rotulo}` : `Aumentar ${rotulo}`}
      onPress={() => aoMudar(Math.max(min, Math.min(max, valor + sinal)))}
      style={({ pressed }) => ({ width: 46, height: 46, borderRadius: 23, backgroundColor: c.celula2, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
    >
      <Simbolo name={sinal < 0 ? 'minus' : 'plus'} size={22} tintColor={c.texto} weight="medium" />
    </Pressable>
  );
  return (
    <View accessible accessibilityLabel={`${rotulo}: ${valor}`} style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.l }}>
      {botao(-1)}
      <Text style={{ color: c.texto, fontSize: 30, fontWeight: '700', fontVariant: ['tabular-nums'], minWidth: 90, textAlign: 'center' }}>
        {valor}
        {sufixo ? <Text style={[tipo.subtitulo, { color: c.apoio }]}> {sufixo}</Text> : null}
      </Text>
      {botao(1)}
    </View>
  );
}

// Uma tarefa na trilha: o círculo marca feita; o resto mostra o que é.
export function LinhaTarefa({
  texto,
  detalhe,
  feita,
  cor,
  aoMarcar,
  marcador = 'check',
  direita,
  somenteLeitura = false,
}: {
  texto: string;
  detalhe?: string | null;
  feita: boolean;
  cor: string;
  aoMarcar: () => void;
  marcador?: 'check' | 'escolha';
  direita?: ReactNode;
  somenteLeitura?: boolean;
}) {
  const c = useCores();
  const rotulo = marcador === 'escolha' ? (feita ? 'Tirar da track' : 'Escolher para a track') : feita ? 'Desmarcar' : 'Marcar como feita';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: espaco.m, paddingVertical: 12, paddingHorizontal: espaco.l }}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: feita, disabled: somenteLeitura }}
        accessibilityLabel={somenteLeitura ? `${feita ? 'Feita' : 'Pendente'}: ${texto}` : `${rotulo}: ${texto}`}
        hitSlop={10}
        disabled={somenteLeitura}
        onPress={aoMarcar}
        style={{
          width: 26,
          height: 26,
          borderRadius: marcador === 'escolha' ? 7 : 13,
          borderWidth: 2,
          borderColor: feita ? cor : c.linha,
          backgroundColor: feita ? cor : 'transparent',
          opacity: somenteLeitura ? 0.6 : 1,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 1,
        }}
      >
        {feita ? <Simbolo name="checkmark" size={13} weight="bold" tintColor={c.acaoTexto} /> : null}
      </Pressable>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[tipo.subtitulo, { color: feita && marcador === 'check' ? c.apoio : c.texto, textDecorationLine: feita && marcador === 'check' ? 'line-through' : 'none' }]}>{texto}</Text>
        {detalhe ? <Text style={[tipo.nota, { color: c.apoio }]}>{detalhe}</Text> : null}
      </View>
      {direita}
    </View>
  );
}

// Separador fino, recuado como nas listas do iOS.
export function Separador({ recuo = 52 }: { recuo?: number }) {
  const c = useCores();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.separador, marginLeft: recuo }} />;
}

// Topo das telas secundárias, como a navegação do iOS: "‹ Voltar" e um título grande.
export function Topo({ titulo, apoio, aoVoltar }: { titulo: string; apoio?: string; aoVoltar?: () => void }) {
  const c = useCores();
  return (
    <View style={{ gap: 2, paddingTop: aoVoltar ? 0 : espaco.s }}>
      {aoVoltar ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        hitSlop={8}
        onPress={aoVoltar}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', minHeight: 44, marginLeft: -6, opacity: pressed ? 0.5 : 1 })}
      >
        <Simbolo name="chevron.left" size={24} weight="medium" tintColor={c.link} />
        <Text style={[tipo.corpo, { color: c.link }]}>Voltar</Text>
      </Pressable>
      ) : null}
      <Text accessibilityRole="header" style={[tipo.tituloGrande, { color: c.texto }]} numberOfLines={1}>
        {titulo}
      </Text>
      {apoio ? (
        <Text style={[tipo.subtitulo, { color: c.apoio }]} numberOfLines={1}>
          {apoio}
        </Text>
      ) : null}
    </View>
  );
}

// Seletor das 10 entregas em grade 5 × 2: cabe na largura de qualquer iPhone sem rolar,
// com alvos de 44 pt. O nome da entrega escolhida aparece embaixo.
export function GradeDeFases({ valor, aoEscolher }: { valor: Fase; aoEscolher: (f: Fase) => void }) {
  const c = useCores();
  return (
    <View style={{ gap: espaco.s }}>
      <View accessibilityRole="radiogroup" accessibilityLabel="Entrega atual" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FASES.map((f) => {
          const ativo = f === valor;
          return (
            <Pressable
              key={f}
              accessibilityRole="radio"
              accessibilityState={{ checked: ativo }}
              accessibilityLabel={`${FASE[f].numero}, ${FASE[f].nome}`}
              onPress={() => aoEscolher(f)}
              style={({ pressed }) => ({
                flexBasis: '18%',
                flexGrow: 1,
                height: 44,
                borderRadius: raio.celula,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: ativo ? corDaFase[f] : c.celula,
                borderWidth: 1,
                borderColor: ativo ? corDaFase[f] : c.separador,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Text style={[tipo.corpoForte, { color: ativo ? c.acaoTexto : c.texto, fontVariant: ['tabular-nums'] }]}>{FASE[f].numero}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[tipo.subtitulo, { color: corDaFase[valor], fontWeight: '700', paddingHorizontal: 4 }]}>
        {FASE[valor].nome} <Text style={[tipo.nota, { color: c.apoio, fontWeight: '400' }]}>· {FASE[valor].etapa} · {FASE[valor].entrega}</Text>
      </Text>
    </View>
  );
}
