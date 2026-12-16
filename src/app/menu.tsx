import { router, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Grupo, Tela } from '@/ui/componentes';
import { Separador, Topo } from '@/ui/estudio';
import { Simbolo, type NomeSimbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

type Item = { simbolo: NomeSimbolo; texto: string; apoio: string; href: Href; cor: string };

// Menu único: tudo o que não é a próxima entrega mora aqui, longe do botão de começar.
// Agrupado por intenção, para não virar uma lista de decisões no Hoje.
export default function Menu() {
  const c = useCores();
  const { track } = useTrackAtiva();

  const grupos: { titulo: string; itens: Item[] }[] = [
    {
      titulo: 'ESTA TRACK',
      itens: [
        { simbolo: 'list.bullet', texto: 'Trilha', apoio: 'As 10 entregas e as suas notas', href: '/trilha', cor: '#0A84FF' },
        { simbolo: 'map', texto: 'Mapa de arranjo', apoio: 'Onde vai cada locator', href: '/mapa', cor: '#FF9F0A' },
        { simbolo: 'slider.horizontal.3', texto: 'Automações', apoio: 'Cardápio para a entrega Movimento', href: '/automacao', cor: '#FF375F' },
      ],
    },
    {
      titulo: 'QUANDO TRAVAR',
      itens: [
        { simbolo: 'lifepreserver', texto: 'Travei', apoio: 'O sintoma e o que fazer agora', href: '/travei', cor: '#FF453A' },
        { simbolo: 'questionmark.circle', texto: 'Método Rumo', apoio: 'Entregas, seções e regras', href: '/guia', cor: '#5E5CE6' },
        { simbolo: 'waveform', texto: 'Onde estou?', apoio: 'Diagnóstico pelo WAV', href: '/diagnostico', cor: '#30D158' },
      ],
    },
    {
      titulo: 'VOCÊ',
      itens: [
        { simbolo: 'wrench.and.screwdriver', texto: 'Estúdio pronto', apoio: 'Template, kits e progressões, uma vez só', href: '/estudio', cor: '#8E8E93' },
        { simbolo: 'trophy', texto: 'Conquistas', apoio: 'Níveis do Knob e tracks no ar', href: '/conquistas', cor: '#FFD60A' },
        { simbolo: 'music.note.list', texto: 'Minhas tracks', apoio: 'Trocar de track ou começar outra', href: '/tracks', cor: '#BF5AF2' },
      ],
    },
  ];

  return (
    <Tela>
      <Topo titulo="Menu" apoio={track?.nome} aoVoltar={voltarOuHoje} />
      {grupos.map((g) => (
        <View key={g.titulo} style={{ gap: 6 }}>
          <Text style={[tipo.secao, { color: c.apoio, paddingHorizontal: espaco.l }]}>{g.titulo}</Text>
          <Grupo>
            {g.itens.map((it, i) => (
              <View key={it.texto}>
                {i > 0 ? <Separador recuo={58} /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityHint={it.apoio}
                  // Troca o menu pela tela escolhida: voltar dela leva ao Hoje, não ao menu.
                  onPress={() => router.replace(it.href)}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: espaco.m, minHeight: 48, paddingHorizontal: espaco.l, backgroundColor: pressed ? c.celula2 : 'transparent' })}
                >
                  <View style={{ width: 30, height: 30, borderRadius: 7, backgroundColor: it.cor, alignItems: 'center', justifyContent: 'center' }}>
                    <Simbolo name={it.simbolo} size={18} tintColor="#FFFFFF" weight="medium" />
                  </View>
                  <Text style={[tipo.corpo, { color: c.texto, flex: 1 }]}>{it.texto}</Text>
                  <Simbolo name="chevron.right" size={16} tintColor={c.terciario} weight="medium" />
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
