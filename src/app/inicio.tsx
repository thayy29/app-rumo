import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Botao, Tela } from '@/ui/componentes';
import { Knob } from '@/ui/Knob';
import { Marca } from '@/ui/Marca';
import { tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';

// Início: o Knob, a marca e a promessa. Sem cadastro (ADR-003).
export default function Inicio() {
  const c = useCores();

  return (
    <Tela
      rodape={
        <>
          <Botao onPress={() => router.push('/nova-track')}>Começar uma track</Botao>
          <Botao tipo="texto" onPress={() => router.push('/diagnostico')}>
            Já tenho uma track: onde estou?
          </Botao>
          <Botao tipo="texto" onPress={() => router.push('/estudio')}>
            Preparar o estúdio (uma vez só)
          </Botao>
          <Text style={[tipo.nota, { color: c.apoio, textAlign: 'center', marginTop: 6 }]}>Sem cadastro. Seus dados ficam só no seu celular.</Text>
        </>
      }
    >

      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        <Knob tamanho={132} expressao="feliz" valor={0.8} />
        <View style={{ alignItems: 'center', gap: 12 }}>
          <Marca altura={56} />
          <Text style={[tipo.corpo, { color: c.apoio, textAlign: 'center' }]}>
            Termine suas tracks em 10 entregas,{'\n'}uma sessão de 25 minutos por vez.
          </Text>
        </View>
      </View>
    </Tela>
  );
}
