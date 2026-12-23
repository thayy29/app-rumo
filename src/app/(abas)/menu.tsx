import { router, type Href } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Grupo, Secao, Tela } from '@/ui/componentes';
import { Chips, Separador, Topo } from '@/ui/estudio';
import { LogoTh } from '@/ui/LogoTh';
import { Simbolo, type NomeSimbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { escolherTema, useCores, useTema } from '@/ui/useCores';

type Item = { simbolo: NomeSimbolo; texto: string; apoio: string; href: Href };

// Aba Mais: tudo o que não é a próxima entrega mora aqui, longe do botão de começar.
// Agrupado por intenção, para não virar uma lista de decisões no Hoje.
export default function Menu() {
  const c = useCores();
  const { track } = useTrackAtiva();
  const { escolha } = useTema();

  const grupos: { titulo: string; itens: Item[] }[] = [
    {
      titulo: 'Esta track',
      itens: [
        { simbolo: 'list.bullet', texto: 'Trilha', apoio: 'As 10 entregas e as suas notas', href: '/trilha' },
        { simbolo: 'map', texto: 'Mapa de arranjo', apoio: 'Onde vai cada locator', href: '/mapa' },
        { simbolo: 'slider.horizontal.3', texto: 'Automações', apoio: 'Cardápio para a entrega Movimento', href: '/automacao' },
      ],
    },
    {
      titulo: 'Quando travar',
      itens: [
        { simbolo: 'lifepreserver', texto: 'Travei', apoio: 'O sintoma e o que fazer agora', href: '/travei' },
        { simbolo: 'questionmark.circle', texto: 'Método Rumo', apoio: 'As 10 entregas explicadas', href: '/guia' },
        { simbolo: 'waveform', texto: 'Onde estou?', apoio: 'Descubra a entrega pelo WAV', href: '/diagnostico' },
      ],
    },
    {
      titulo: 'Você',
      itens: [
        { simbolo: 'wrench.and.screwdriver', texto: 'Estúdio pronto', apoio: 'Template e kits, uma vez só', href: '/estudio' },
        { simbolo: 'trophy', texto: 'Conquistas', apoio: 'Níveis do Knob e tracks no ar', href: '/conquistas' },
      ],
    },
  ];

  return (
    <Tela>
      <Topo titulo="Mais" apoio={track ? `Ferramentas para ${track.nome}` : undefined} />
      {grupos.map((g) => (
        <Secao key={g.titulo} titulo={g.titulo}>
          <Grupo>
            {g.itens.map((it, i) => (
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
        </Secao>
      ))}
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
