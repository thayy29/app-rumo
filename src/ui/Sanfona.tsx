import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Grupo } from './componentes';
import { Separador } from './estudio';
import { Simbolo } from './Simbolo';
import { useTelaBaixa } from './telaBaixa';
import { espaco, tipo } from './tokens';
import { useCores } from './useCores';

export type LinhaDaSanfona = { id: string; titulo: string; apoio?: string; esquerda?: ReactNode; direita?: string; corpo: ReactNode };

// Lista que cabe na tela: só os títulos, e uma linha aberta por vez. Abrir uma fecha a outra.
export function Sanfona({ linhas, inicial = null }: { linhas: LinhaDaSanfona[]; inicial?: string | null }) {
  const c = useCores();
  const baixa = useTelaBaixa();
  const [aberta, setAberta] = useState<string | null>(inicial);
  return (
    <Grupo>
      {linhas.map((l, i) => {
        const abriu = aberta === l.id;
        return (
          <View key={l.id}>
            {i > 0 ? <Separador recuo={l.esquerda ? 64 : 20} /> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m, paddingHorizontal: 20 }}>
              {l.esquerda}
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: abriu }}
                onPress={() => setAberta(abriu ? null : l.id)}
                style={({ pressed }) => ({ flex: 1, flexDirection: 'row', alignItems: 'center', gap: espaco.s, minHeight: baixa ? 42 : 46, paddingVertical: baixa ? 2 : 5, opacity: pressed ? 0.6 : 1 })}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[tipo.subtitulo, { color: c.texto, fontWeight: abriu ? '600' : '400' }]}>{l.titulo}</Text>
                  {l.apoio && !abriu ? (
                    <Text style={[tipo.nota, { color: c.apoio }]} numberOfLines={1}>
                      {l.apoio}
                    </Text>
                  ) : null}
                </View>
                {l.direita ? <Text style={[tipo.mono, { color: c.apoio }]}>{l.direita}</Text> : null}
                <Simbolo name={abriu ? 'chevron.up' : 'chevron.down'} size={16} weight="medium" tintColor={c.apoio} />
              </Pressable>
            </View>
            {abriu ? <View style={{ paddingLeft: l.esquerda ? 64 : 20, paddingRight: 20, paddingBottom: 12, gap: 4 }}>{l.corpo}</View> : null}
          </View>
        );
      })}
    </Grupo>
  );
}
