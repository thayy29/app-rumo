import { router, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { TEM_COPIA } from '@/platform/copia';
import { Grupo, Secao, Tela } from '@/ui/componentes';
import { Chips, Separador, Topo } from '@/ui/estudio';
import { LogoTh } from '@/ui/LogoTh';
import { Simbolo, type NomeSimbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { escolherTema, useCores, useTema } from '@/ui/useCores';

type Item = { simbolo: NomeSimbolo; texto: string; apoio: string; href: Href };

// Aba Mais: só o que não é de uma track. As ferramentas de cada entrega ficam dentro dela.
export default function Menu() {
  const c = useCores();
  const { escolha } = useTema();

  const itens: Item[] = [
    { simbolo: 'questionmark.circle', texto: 'Como o Rumo funciona', apoio: 'Os três passos e as regras', href: '/guia' },
    { simbolo: 'wrench.and.screwdriver', texto: 'Estúdio pronto', apoio: 'Template e kits, uma vez só', href: '/estudio' },
    { simbolo: 'trophy', texto: 'Conquistas', apoio: 'Seu nível e as tracks no ar', href: '/conquistas' },
    ...(TEM_COPIA ? [{ simbolo: 'square.and.arrow.down', texto: 'Cópia do progresso', apoio: 'Salvar ou recuperar', href: '/copia' } satisfies Item] : []),
  ];

  return (
    <Tela>
      <Topo titulo="Mais" />
          <Grupo>
            {itens.map((it, i) => (
              <View key={it.texto}>
                {i > 0 ? <Separador recuo={56} /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${it.texto}. ${it.apoio}`}
                  onPress={() => router.push(it.href)}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espaco.m, minHeight: 54, paddingVertical: 10, paddingHorizontal: 20, backgroundColor: pressed ? c.linha : 'transparent' })}
                >
                  <Simbolo name={it.simbolo} size={22} tintColor={c.texto} />
                  <View style={{ flex: 1 }}>
                    <Text style={[tipo.corpo, { color: c.texto }]}>{it.texto}</Text>
                    <Text style={[tipo.nota, { color: c.apoio }]}>{it.apoio}</Text>
                  </View>
                  <Simbolo name="chevron.right" size={16} tintColor={c.controle} weight="medium" />
                </Pressable>
              </View>
            ))}
          </Grupo>
      <Secao titulo="Aparência">
        <Chips
          rotulo="Aparência"
          opcoes={[
            { id: 'sistema', nome: 'Sistema' },
            { id: 'light', nome: 'Claro' },
            { id: 'dark', nome: 'Escuro' },
          ]}
          valor={escolha ?? 'sistema'}
          aoEscolher={(t) => escolherTema(t === 'sistema' ? null : t)}
        />
      </Secao>
      {/* A th assina o app; a versão confirma no celular que a atualização chegou. */}
      <View style={{ alignItems: 'center', gap: espaco.m, paddingTop: espaco.l }}>
        <LogoTh tamanho={32} />
        {process.env.EXPO_PUBLIC_VERSAO ? <Text style={[tipo.nota, { color: c.apoio }]}>versão {process.env.EXPO_PUBLIC_VERSAO}</Text> : null}
      </View>
    </Tela>
  );
}
