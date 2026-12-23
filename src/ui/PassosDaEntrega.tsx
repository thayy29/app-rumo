import { router, type Href } from 'expo-router';
import { Text, View } from 'react-native';

import { FASE, type Fase } from '@/base';

import { Botao, BotaoCircular, Cartao, Destaque, Grupo } from './componentes';
import { Numero, Separador } from './estudio';
import type { NomeSimbolo } from './Simbolo';
import { useTelaBaixa } from './telaBaixa';
import { espaco, tipo } from './tokens';
import { useCores } from './useCores';

// A ferramenta que os passos citam, a um toque de quem está lendo.
const ATALHO: Partial<Record<Fase, { texto: string; simbolo: NomeSimbolo; href: Href }>> = {
  groove: { texto: 'Sem template ou kits? Prepare aqui', simbolo: 'wrench.and.screwdriver', href: '/estudio' },
  esqueleto: { texto: 'Abrir o mapa de arranjo', simbolo: 'map', href: '/mapa' },
  movimento: { texto: 'Abrir o cardápio de automações', simbolo: 'slider.horizontal.3', href: '/automacao' },
};

export function AtalhoDaEntrega({ fase }: { fase: Fase }) {
  const atalho = ATALHO[fase];
  if (!atalho) return null;
  return (
    <Botao tipo="texto" simbolo={atalho.simbolo} onPress={() => router.push(atalho.href)}>
      {atalho.texto}
    </Botao>
  );
}

// Todos os passos de uma entrega, para ler antes de começar.
export function PassosDaEntrega({ fase }: { fase: Fase }) {
  const c = useCores();
  const baixa = useTelaBaixa();
  return (
    <Grupo>
      {FASE[fase].passos.map((p, i) => (
        <View key={p}>
          {i > 0 ? <Separador recuo={64} /> : null}
          <View style={{ flexDirection: 'row', gap: 12, paddingVertical: baixa ? 3 : 6, paddingHorizontal: 20, alignItems: 'center' }}>
            <Numero>{i + 1}</Numero>
            <Text style={[tipo.subtitulo, { color: c.texto, flex: 1 }]}>{p}</Text>
          </View>
        </View>
      ))}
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
  const temAtalho = ATALHO[fase] !== undefined && !conferindo;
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
      {temAtalho ? <AtalhoDaEntrega fase={fase} /> : null}
    </Cartao>
  );
}
