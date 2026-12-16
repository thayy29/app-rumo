import { router, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Grupo, Tela } from '@/ui/componentes';
import { Separador, Topo } from '@/ui/estudio';
import { Simbolo, type NomeSimbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

type Item = { simbolo: NomeSimbolo; texto: string; apoio: string; href: Href };

// Menu único: tudo o que não é a próxima entrega mora aqui, longe do botão de começar.
// Agrupado por intenção, para não virar uma lista de decisões no Hoje.
export default function Menu() {
  const c = useCores();
  const { track } = useTrackAtiva();

  const grupos: { titulo: string; itens: Item[] }[] = [
    {
      titulo: 'ESTA TRACK',
      itens: [
        { simbolo: 'list.bullet', texto: 'Trilha', apoio: 'As 10 entregas e as suas notas', href: '/trilha' },
        { simbolo: 'map', texto: 'Mapa de arranjo', apoio: 'Onde vai cada locator', href: '/mapa' },
        { simbolo: 'slider.horizontal.3', texto: 'Automações', apoio: 'Cardápio para a entrega Movimento', href: '/automacao' },
      ],
    },
    {
      titulo: 'QUANDO TRAVAR',
      itens: [
        { simbolo: 'lifepreserver', texto: 'Travei', apoio: 'O sintoma e o que fazer agora', href: '/travei' },
        { simbolo: 'questionmark.circle', texto: 'Método Rumo', apoio: 'Entregas, seções e regras', href: '/guia' },
        { simbolo: 'waveform', texto: 'Onde estou?', apoio: 'Diagnóstico pelo WAV', href: '/diagnostico' },
      ],
    },
    {
      titulo: 'VOCÊ',
      itens: [
        { simbolo: 'wrench.and.screwdriver', texto: 'Estúdio pronto', apoio: 'Template, kits e progressões, uma vez só', href: '/estudio' },
        { simbolo: 'trophy', texto: 'Conquistas', apoio: 'Níveis do Knob e tracks no ar', href: '/conquistas' },
        { simbolo: 'music.note.list', texto: 'Minhas tracks', apoio: 'Trocar de track ou começar outra', href: '/tracks' },
      ],
    },
  ];

  return (
    <Tela>
      <Topo titulo="Menu" apoio={track?.nome} aoVoltar={voltarOuHoje} />
      {grupos.map((g) => (
        <View key={g.titulo} style={{ gap: 6 }}>
          <Text style={[tipo.nota, { color: c.apoio, fontWeight: '700', letterSpacing: 0.6, paddingHorizontal: 4 }]}>{g.titulo}</Text>
          <Grupo>
            {g.itens.map((it, i) => (
              <View key={it.texto}>
                {i > 0 ? <Separador /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityHint={it.apoio}
                  // Troca o menu pela tela escolhida: voltar dela leva ao Hoje, não ao menu.
                  onPress={() => router.replace(it.href)}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espaco.m, paddingVertical: 8, paddingHorizontal: espaco.l, minHeight: 54, opacity: pressed ? 0.7 : 1 })}
                >
                  <View style={{ width: 26, alignItems: 'center' }}>
                    <Simbolo name={it.simbolo} size={18} tintColor={c.texto} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[tipo.corpoForte, { color: c.texto }]}>{it.texto}</Text>
                    <Text style={[tipo.nota, { color: c.apoio }]}>{it.apoio}</Text>
                  </View>
                  <Simbolo name="chevron.right" size={13} tintColor={c.apoio} />
                </Pressable>
              </View>
            ))}
          </Grupo>
        </View>
      ))}
      {process.env.EXPO_PUBLIC_VERSAO ? (
        <Text style={[tipo.nota, { color: c.apoio, textAlign: 'center', opacity: 0.6 }]}>versão {process.env.EXPO_PUBLIC_VERSAO}</Text>
      ) : null}
    </Tela>
  );
}
