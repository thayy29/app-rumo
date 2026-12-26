import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { ESTILO, ESTILOS, FASE, FASES, type Estilo, type Fase } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { LIMITE_EM_ANDAMENTO, separarTracks, temVaga } from '@/domain/tracks';
import { guardarTrack } from '@/features/guardar';
import { consultaFasesComModelo, consultaTracks, criarTrack } from '@/features/track';
import { Botao, Campo, Rotulo, Tela } from '@/ui/componentes';
import { EscolhaDeEntrega } from '@/ui/EscolhaDeEntrega';
import { EscolhaParaGuardar } from '@/ui/EscolhaParaGuardar';
import { Chips, Passos, Topo } from '@/ui/estudio';
import { voltarOuHoje } from '@/ui/voltar';
import { tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';

// Nova track em dois passos numerados: 1) o que ela é (FR-022); 2) onde ela está (FR-024).
// Com três em andamento, antes deles vem a escolha de qual fica guardada.
export default function NovaTrack() {
  const c = useCores();
  const [passo, setPasso] = useState<1 | 2>(1);
  const [estilo, setEstilo] = useState<Estilo>('deep');
  const [bpm, setBpm] = useState(ESTILO.deep.bpm.padrao);
  const [destino, setDestino] = useState<'pista' | 'streaming'>('pista');
  const params = useLocalSearchParams<{ fase?: string; nome?: string }>();
  const [digitado, setNome] = useState<string | null>(null);
  const nome = digitado ?? params.nome ?? ''; // o áudio importado já sugere o nome
  // A escolha feita aqui vale mais; sem ela, vale a entrega que o diagnóstico devolveu.
  const [escolhida, setFase] = useState<Fase | null>(null);
  const fase = escolhida ?? (FASES.includes(params.fase as Fase) ? (params.fase as Fase) : 'groove');
  const { data: tracks } = useAoVivo(consultaTracks());
  const { emAndamento } = separarTracks(tracks);
  const cheio = !temVaga(emAndamento.length);
  const [paraGuardar, setParaGuardar] = useState<string | null>(null);
  const [escolheu, setEscolheu] = useState(false);
  const { data: comModelo } = useAoVivo(consultaFasesComModelo());

  function trocarEstilo(e: Estilo) {
    setEstilo(e);
    setBpm(ESTILO[e].bpm.padrao);
  }

  async function criar() {
    // Só agora: desistir no meio do formulário não guarda nada.
    if (cheio && paraGuardar) await guardarTrack(paraGuardar);
    criarTrack({ nome, estilo, bpm, destino, fase });
    // Volta à raiz da pilha: o Hoje da track nova não deve ter "voltar" para o formulário.
    if (router.canDismiss()) router.dismissAll();
    router.replace('/hoje');
  }

  const faixa = ESTILO[estilo].bpm;

  if (cheio && !escolheu) {
    return (
      <Tela
        key="guardar"
        rodape={
          <Botao onPress={() => setEscolheu(true)} desabilitado={!paraGuardar}>
            {paraGuardar ? 'Continuar' : 'Escolha uma para guardar'}
          </Botao>
        }
      >
        <Topo titulo="Qual fica guardada?" apoio={`Cabem ${LIMITE_EM_ANDAMENTO} tracks em andamento.`} aoVoltar={voltarOuHoje} />
        <EscolhaParaGuardar tracks={emAndamento} valor={paraGuardar} aoEscolher={setParaGuardar} />
      </Tela>
    );
  }

  if (passo === 2) {
    const usandoModelo = FASES.filter((f) => comModelo.some((m) => m.fase === f)).map((f) => FASE[f].nome);
    return (
      <Tela
        key="onde"
        rodape={
          <Botao onPress={criar}>
            Começar em {FASE[fase].numero} · {FASE[fase].nome}
          </Botao>
        }
      >
        <Topo titulo="Onde está?" apoio="Escolha a primeira entrega que ainda falta." aoVoltar={() => setPasso(1)} passo="Passo 2 de 2" />
        <Botao
          tipo="texto"
          simbolo="waveform"
          onPress={() => {
            setFase(null);
            router.push({ pathname: '/diagnostico', params: { para: 'nova' } });
          }}
        >
          Não sabe? Importar o áudio
        </Botao>
        <EscolhaDeEntrega valor={fase} aoEscolher={setFase} />
        {usandoModelo.length > 0 ? <Text style={[tipo.nota, { color: c.destaque, paddingHorizontal: 4 }]}>Usando seus modelos em: {usandoModelo.join(', ')}</Text> : null}
      </Tela>
    );
  }

  return (
    <Tela key="track" rodape={<Botao onPress={() => setPasso(2)}>Continuar</Botao>}>
      <Topo titulo="Nova track" apoio="Qual track vamos terminar?" aoVoltar={cheio ? () => setEscolheu(false) : voltarOuHoje} passo="Passo 1 de 2" />

      {params.fase ? null : (
        <Botao tipo="texto" simbolo="waveform" onPress={() => router.push({ pathname: '/diagnostico', params: { para: 'nova' } })}>
          Já começou? Importar o áudio
        </Botao>
      )}

      <View style={{ gap: 8 }}>
        <Rotulo>Nome</Rotulo>
        <Campo
          value={nome}
          onChangeText={setNome}
          maxLength={60}
          returnKeyType="done"
          placeholder="Ex.: Sunset Groove"
          accessibilityLabel="Nome da track"
        />
      </View>

      <View style={{ gap: 8 }}>
        <Rotulo>Estilo</Rotulo>
        <Chips rotulo="Estilo" opcoes={ESTILOS.map((e) => ({ id: e, nome: ESTILO[e].nome }))} valor={estilo} aoEscolher={trocarEstilo} />
      </View>

      <View style={{ gap: 8 }}>
        <Rotulo>
          BPM · {ESTILO[estilo].nome} fica entre {faixa.min} e {faixa.max}
        </Rotulo>
        <View style={{ alignItems: 'center' }}>
          <Passos rotulo="BPM" valor={bpm} aoMudar={setBpm} min={90} max={160} />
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
    </Tela>
  );
}
