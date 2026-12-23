import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Botao, Tela } from '@/ui/componentes';
import { ComoFunciona } from '@/ui/ComoFunciona';
import { KnobElastico } from '@/ui/KnobElastico';
import { LogoThAbertura } from '@/ui/LogoTh';
import { espaco, tipo } from '@/ui/tokens';
import { useTelaBaixa } from '@/ui/telaBaixa';
import { useCores } from '@/ui/useCores';

// Início: a th assina, o Knob recebe e o nome diz o produto. Sem cadastro (ADR-003).
export default function Inicio() {
  const c = useCores();
  const baixa = useTelaBaixa();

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
        <KnobElastico maximo={120} expressao="feliz" valor={0.8} />
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Text accessibilityRole="header" style={[baixa ? tipo.tituloGrande : tipo.capa, { color: c.texto }]}>
            Rumo
          </Text>
          <Text style={[tipo.corpo, { color: c.apoio, textAlign: 'center' }]}>
            Termine as tracks que você começa.
          </Text>
        </View>
        <ComoFunciona />
      </View>
    </Tela>
  );
}
