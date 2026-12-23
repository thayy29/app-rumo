import { router } from 'expo-router';
import { Text, useWindowDimensions, View } from 'react-native';

import { Botao, Tela } from '@/ui/componentes';
import { Numero } from '@/ui/estudio';
import { Knob } from '@/ui/Knob';
import { LogoThAbertura } from '@/ui/LogoTh';
import { espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';

// O app inteiro em três passos, para quem chega sem ninguém explicar.
const COMO_FUNCIONA = [
  { titulo: 'Conte da sua track', texto: 'Estilo, BPM e o que já está pronto.' },
  { titulo: 'Faça uma entrega por vez', texto: 'O Rumo diz o próximo passo; você faz no Ableton, em blocos de 25 minutos.' },
  { titulo: 'Coloque no ar', texto: 'Na décima entrega, a track está no SoundCloud.' },
];

// Início: a th assina, o Knob recebe e o nome diz o produto. Sem cadastro (ADR-003).
export default function Inicio() {
  const c = useCores();
  const baixa = useWindowDimensions().height < 740;

  return (
    <Tela
      rodape={
        <>
          <Botao onPress={() => router.push('/nova-track')}>Começar</Botao>
          <Botao tipo="texto" onPress={() => router.push('/estudio')}>
            Antes, preparar o estúdio (opcional)
          </Botao>
          <Text style={[tipo.nota, { color: c.apoio, textAlign: 'center', marginTop: 6 }]}>Sem cadastro. Seus dados ficam só no seu celular.</Text>
        </>
      }
    >
      <View style={{ alignItems: 'center' }}>
        <LogoThAbertura />
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: baixa ? espaco.m : espaco.xl }}>
        <Knob tamanho={baixa ? 72 : 120} expressao="feliz" valor={0.8} />
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Text accessibilityRole="header" style={[tipo.capa, { color: c.texto }]}>
            Rumo
          </Text>
          <Text style={[tipo.corpo, { color: c.apoio, textAlign: 'center' }]}>
            Termine as tracks que você começa.
          </Text>
        </View>
        <View style={{ alignSelf: 'stretch', gap: espaco.l }}>
          {COMO_FUNCIONA.map((p, i) => (
            <View key={p.titulo} style={{ flexDirection: 'row', gap: espaco.m }}>
              <Numero>{i + 1}</Numero>
              <View style={{ flex: 1 }}>
                <Text style={[tipo.corpoForte, { color: c.texto }]}>{p.titulo}</Text>
                <Text style={[tipo.subtitulo, { color: c.apoio }]}>{p.texto}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </Tela>
  );
}
