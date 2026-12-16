import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { ESTILO, ESTILOS, FASE, FASES, type Estilo, type Fase } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { consultaFasesComModelo, criarTrack } from '@/features/track';
import { Botao, Rotulo, Tela } from '@/ui/componentes';
import { Chips, GradeDeFases, Passos, Topo } from '@/ui/estudio';
import { voltarOuHoje } from '@/ui/voltar';
import { raio, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';

// Nova track (FR-022 e FR-024) numa tela só: nome, estilo, BPM, destino e onde ela está.
export default function NovaTrack() {
  const c = useCores();
  const [nome, setNome] = useState('');
  const [estilo, setEstilo] = useState<Estilo>('deep');
  const [bpm, setBpm] = useState(ESTILO.deep.bpm.padrao);
  const [destino, setDestino] = useState<'pista' | 'streaming'>('pista');
  const params = useLocalSearchParams<{ fase?: string }>();
  const [fase, setFase] = useState<Fase>(() => (FASES.includes(params.fase as Fase) ? (params.fase as Fase) : 'groove'));
  const { data: comModelo } = useAoVivo(consultaFasesComModelo());

  function trocarEstilo(e: Estilo) {
    setEstilo(e);
    setBpm(ESTILO[e].bpm.padrao);
  }

  function criar() {
    criarTrack({ nome, estilo, bpm, destino, fase });
    // Volta à raiz da pilha: o Hoje da track nova não deve ter "voltar" para o formulário.
    if (router.canDismiss()) router.dismissAll();
    router.replace('/hoje');
  }

  const faixa = ESTILO[estilo].bpm;

  return (
    <Tela rodape={<Botao onPress={criar}>Criar a trilha</Botao>}>
      <Topo titulo="Nova track" apoio="Qual track vamos terminar?" aoVoltar={voltarOuHoje} />

      <View style={{ gap: 8 }}>
        <Rotulo>Nome</Rotulo>
        <TextInput
          value={nome}
          onChangeText={setNome}
          maxLength={60}
          returnKeyType="done"
          placeholder="Ex.: Sunset Groove"
          placeholderTextColor={c.apoio}
          accessibilityLabel="Nome da track"
          style={[tipo.corpo, { height: 52, borderRadius: raio.celula, backgroundColor: c.celula, color: c.texto, paddingHorizontal: 16, borderWidth: 1, borderColor: c.separador }]}
        />
      </View>

      <View style={{ gap: 8 }}>
        <Rotulo>Estilo</Rotulo>
        <Chips rotulo="Estilo" opcoes={ESTILOS.map((e) => ({ id: e, nome: ESTILO[e].nome }))} valor={estilo} aoEscolher={trocarEstilo} />
        <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: 4 }]}>{ESTILO[estilo].groove}</Text>
      </View>

      <View style={{ gap: 8 }}>
        <Rotulo>BPM</Rotulo>
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Passos rotulo="BPM" valor={bpm} aoMudar={setBpm} min={90} max={160} />
          <Text style={[tipo.nota, { color: c.apoio }]}>
            {ESTILO[estilo].nome} costuma ficar entre {faixa.min} e {faixa.max}
          </Text>
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Rotulo>Para onde</Rotulo>
        <Chips
          rotulo="Destino"
          opcoes={[
            { id: 'pista', nome: 'Pista (DJ)' },
            { id: 'streaming', nome: 'Streaming' },
          ]}
          valor={destino}
          aoEscolher={setDestino}
        />
      </View>

      <View style={{ gap: 8 }}>
        <Rotulo>Em que entrega ela está</Rotulo>
        <GradeDeFases valor={fase} aoEscolher={setFase} />
        {fase !== 'groove' ? (
          <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: 4 }]}>As entregas antes de {FASE[fase].nome} entram como feitas.</Text>
        ) : null}
        <Botao tipo="texto" onPress={() => router.push('/diagnostico')}>
          Não sabe? Descobrir pelo WAV
        </Botao>
        {comModelo.length > 0 ? (
          <Text style={[tipo.nota, { color: c.acao, paddingHorizontal: 4 }]}>
            Usando seus modelos em: {FASES.filter((f) => comModelo.some((m) => m.fase === f)).map((f) => FASE[f].nome).join(', ')}
          </Text>
        ) : null}
      </View>
    </Tela>
  );
}
