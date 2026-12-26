import { router, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { FASE, type Fase } from '@/base';

import { Botao, BotaoCircular, Cartao, Destaque, Grupo } from './componentes';
import { Numero, Separador } from './estudio';
import { Simbolo, type NomeSimbolo } from './Simbolo';
import { useTelaBaixa } from './telaBaixa';
import { espaco, tipo } from './tokens';
import { useCores } from './useCores';

// A ferramenta que um passo cita, a um toque de quem está lendo esse passo.
type Atalho = { passo: number; texto: string; simbolo: NomeSimbolo; href: Href };
const ATALHOS: Partial<Record<Fase, readonly Atalho[]>> = {
  groove: [
    { passo: 0, texto: 'Não tem template? Prepare aqui', simbolo: 'wrench.and.screwdriver', href: '/estudio' },
    { passo: 2, texto: 'Não tem os kits? Prepare aqui', simbolo: 'wrench.and.screwdriver', href: '/estudio' },
  ],
  esqueleto: [{ passo: 3, texto: 'Abrir o mapa de arranjo', simbolo: 'map', href: '/mapa' }],
  movimento: [
    { passo: 2, texto: 'Abrir o cardápio de automações', simbolo: 'slider.horizontal.3', href: '/automacao' },
    { passo: 3, texto: 'Anotar os problemas', simbolo: 'list.bullet', href: '/problemas' },
  ],
  premix: [{ passo: 0, texto: 'Ver os problemas da v0.1', simbolo: 'list.bullet', href: '/problemas' }],
};

export function AtalhoDoPasso({ fase, passo }: { fase: Fase; passo: number }) {
  const atalho = ATALHOS[fase]?.find((a) => a.passo === passo);
  if (!atalho) return null;
  return (
    <Botao tipo="texto" simbolo={atalho.simbolo} onPress={() => router.push(atalho.href)}>
      {atalho.texto}
    </Botao>
  );
}

// Todos os passos de uma entrega, para ler antes de começar. O passo que usa uma ferramenta do
// Rumo abre a ferramenta.
export function PassosDaEntrega({ fase }: { fase: Fase }) {
  const c = useCores();
  const baixa = useTelaBaixa();
  return (
    <Grupo>
      {FASE[fase].passos.map((p, i) => {
        const atalho = ATALHOS[fase]?.find((a) => a.passo === i);
        return (
          <View key={p}>
            {i > 0 ? <Separador recuo={64} /> : null}
            <Pressable
              disabled={!atalho}
              accessibilityRole={atalho ? 'button' : undefined}
              accessibilityLabel={atalho ? `Passo ${i + 1}: ${p}. ${atalho.texto}` : undefined}
              onPress={atalho ? () => router.push(atalho.href) : undefined}
              style={({ pressed }) => ({ flexDirection: 'row', gap: 12, minHeight: 44, paddingVertical: baixa ? 3 : 6, paddingHorizontal: 20, alignItems: 'center', opacity: pressed ? 0.6 : 1 })}
            >
              <Numero>{i + 1}</Numero>
              <Text style={[tipo.subtitulo, { color: atalho ? c.destaque : c.texto, flex: 1 }]}>{p}</Text>
              {atalho ? <Simbolo name="chevron.right" size={16} weight="medium" tintColor={c.destaque} /> : null}
            </Pressable>
          </View>
        );
      })}
    </Grupo>
  );
}

// Durante o bloco, um passo por vez: a tela inteira cabe e só existe uma coisa a fazer.
// Depois do último passo vem o "pronto quando", para conferir antes de terminar.
export function PassoAPasso({ fase, prontoQuando, indice, aoMudar }: { fase: Fase; prontoQuando: string | null; indice: number; aoMudar: (i: number) => void }) {
  const c = useCores();
  const baixa = useTelaBaixa();
  const { passos } = FASE[fase];
  const total = passos.length;
  const conferindo = indice >= total;
  return (
    <Cartao estilo={{ gap: baixa ? 2 : espaco.s, paddingVertical: baixa ? 8 : 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BotaoCircular simbolo="chevron.left" rotulo="Passo anterior" tamanho={44} desabilitado={indice === 0} onPress={() => aoMudar(indice - 1)} />
        <Text style={[tipo.secao, { color: c.apoio }]}>{conferindo ? 'Confira antes de terminar' : `Passo ${indice + 1} de ${total}`}</Text>
        <BotaoCircular simbolo="chevron.right" rotulo="Próximo passo" tamanho={44} desabilitado={conferindo} onPress={() => aoMudar(indice + 1)} />
      </View>
      <View accessibilityLiveRegion="polite" style={{ minHeight: 50, justifyContent: 'center' }}>
        <Text style={[tipo.corpo, { color: c.texto, textAlign: 'center' }]}>
          {conferindo ? (
            <>
              <Destaque>Pronto quando: </Destaque>
              {prontoQuando ?? FASE[fase].entrega}
            </>
          ) : (
            passos[indice]
          )}
        </Text>
      </View>
      {conferindo ? null : <AtalhoDoPasso fase={fase} passo={indice} />}
    </Cartao>
  );
}
