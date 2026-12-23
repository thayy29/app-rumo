import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ESTILO, FASE } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import type { Track } from '@/data/schema';
import { apagarTrack, guardarTrack } from '@/features/guardar';
import { consultaTodasAsTracks, editarTrack, rotaSemTrackAberta } from '@/features/track';
import { confirmar } from '@/platform/confirmar';
import { Botao, Campo, Rotulo, Tela } from '@/ui/componentes';
import { Passos, Topo } from '@/ui/estudio';
import { espaco } from '@/ui/tokens';
import { voltarOuHoje } from '@/ui/voltar';

// Opções de uma track: renomear, mudar o BPM, guardar ou apagar.
export default function OpcoesDaTrack() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data: tracks } = useAoVivo(consultaTodasAsTracks());
  const track = tracks.find((t) => t.id === id);
  if (!id) return <Redirect href="/tracks" />;
  return track ? <Opcoes key={track.id} track={track} /> : null;
}

function Opcoes({ track }: { track: Track }) {
  const [nome, setNome] = useState(track.nome);
  const [bpm, setBpm] = useState(track.bpm);
  const noAr = track.terminadaEm !== null;
  const guardada = track.arquivadaEm !== null;
  const mudou = nome.trim() !== track.nome || bpm !== track.bpm;

  function salvar() {
    editarTrack(track.id, { nome, bpm });
    voltarOuHoje();
  }

  async function guardar() {
    await guardarTrack(track.id);
    voltarOuHoje();
  }

  async function apagar() {
    const sim = await confirmar({
      titulo: `Apagar ${track.nome}?`,
      mensagem: noAr ? 'Ela sai do Rumo e das suas conquistas. Não dá para desfazer.' : 'As entregas, as notas e o que você anotou nela somem do Rumo. O projeto no Ableton não muda. Não dá para desfazer.',
      confirmar: 'Apagar track',
      destrutivo: true,
    });
    if (!sim) return;
    await apagarTrack(track.id);
    if (router.canDismiss()) router.dismissAll();
    router.replace(rotaSemTrackAberta() === '/inicio' ? '/inicio' : '/tracks');
  }

  return (
    <Tela
      rodape={
        <Botao onPress={salvar} desabilitado={!mudou || !nome.trim()}>
          Salvar
        </Botao>
      }
    >
      <Topo titulo="Opções da track" apoio={`${ESTILO[track.estilo].nome} · ${noAr ? 'no ar' : `entrega ${FASE[track.faseAtual].numero} de 10`}`} aoVoltar={voltarOuHoje} />
      <View style={{ gap: espaco.s }}>
        <Rotulo>Nome</Rotulo>
        <Campo value={nome} onChangeText={setNome} maxLength={60} returnKeyType="done" accessibilityLabel="Nome da track" />
      </View>
      <View style={{ gap: espaco.s }}>
        <Rotulo>BPM</Rotulo>
        <View style={{ alignItems: 'center' }}>
          <Passos rotulo="BPM" valor={bpm} aoMudar={setBpm} min={90} max={160} />
        </View>
      </View>
      <View style={{ gap: espaco.l, marginTop: espaco.xl }}>
        {!noAr && !guardada ? (
          <Botao tipo="secundario" onPress={guardar}>
            Guardar para depois
          </Botao>
        ) : null}
        <Botao tipo="perigo" onPress={apagar}>
          Apagar track
        </Botao>
      </View>
    </Tela>
  );
}
