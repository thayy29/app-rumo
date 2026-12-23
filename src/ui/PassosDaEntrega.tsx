import { router, type Href } from 'expo-router';
import { Text, View } from 'react-native';

import { FASE, type Fase } from '@/base';

import { Botao, Grupo, Secao } from './componentes';
import { Numero, Separador } from './estudio';
import type { NomeSimbolo } from './Simbolo';
import { espaco, tipo } from './tokens';
import { useCores } from './useCores';

// A ferramenta que os passos citam, a um toque de quem está lendo.
const ATALHO: Partial<Record<Fase, { texto: string; simbolo: NomeSimbolo; href: Href }>> = {
  groove: { texto: 'Não tem template nem kits? Prepare aqui', simbolo: 'wrench.and.screwdriver', href: '/estudio' },
  esqueleto: { texto: 'Abrir o mapa de arranjo', simbolo: 'map', href: '/mapa' },
  movimento: { texto: 'Abrir o cardápio de automações', simbolo: 'slider.horizontal.3', href: '/automacao' },
};

// O passo a passo numerado de uma entrega, igual no Hoje e no Foco.
export function PassosDaEntrega({ fase }: { fase: Fase }) {
  const c = useCores();
  const { passos } = FASE[fase];
  const atalho = ATALHO[fase];
  return (
    <Secao titulo="Passos no Ableton">
      <Grupo>
        {passos.map((p, i) => (
          <View key={p}>
            {i > 0 ? <Separador recuo={64} /> : null}
            <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 11, paddingHorizontal: 20, alignItems: 'flex-start' }}>
              <Numero>{i + 1}</Numero>
              <Text style={[tipo.corpo, { color: c.texto, flex: 1, paddingTop: 3 }]}>{p}</Text>
            </View>
          </View>
        ))}
      </Grupo>
      {atalho ? (
        <Botao tipo="texto" simbolo={atalho.simbolo} onPress={() => router.push(atalho.href)}>
          {atalho.texto}
        </Botao>
      ) : null}
      {passos.some((p) => p.includes('Cmd')) ? <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: espaco.xs }]}>No Windows, use Ctrl no lugar de Cmd.</Text> : null}
    </Secao>
  );
}
