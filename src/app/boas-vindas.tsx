import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { FASE } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { saudacao } from '@/domain/saudacao';
import { precisaRetomada } from '@/domain/trilha';
import { iniciarBloco, MINUTOS } from '@/features/bloco';
import { consultaTracks, consultaUltimoBloco, existeTrack, rotaSemTrackAberta } from '@/features/track';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Botao, Tela } from '@/ui/componentes';
import { EtiquetaFase } from '@/ui/estudio';
import { LogoThAbertura } from '@/ui/LogoTh';
import { KnobElastico } from '@/ui/KnobElastico';
import { tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';

// Boas-vindas: a primeira tela ao abrir o app com uma track em andamento. Antes da tarefa,
// lembra onde você estava e oferece um único caminho de volta. Ao navegar dentro do app,
// ela não aparece: só na abertura (index.tsx).
export default function BoasVindas() {
  const c = useCores();
  const { track, fase, proxima, progresso } = useTrackAtiva();
  const trackId = track?.id ?? '';
  const { data: ultimo } = useAoVivo(consultaUltimoBloco(trackId), [trackId]);
  const { data: tracks } = useAoVivo(consultaTracks());
  const [agora] = useState(() => new Date());

  if (!track) return existeTrack() ? null : <Redirect href={rotaSemTrackAberta()} />;

  // 3 dias ou mais longe: acolhe e propõe voltar com 10 minutos, sem contar os dias perdidos.
  const retomada = !!proxima && precisaRetomada(ultimo[0]?.em ?? null, agora.getTime());
  const outras = tracks.filter((t) => t.id !== track.id && t.terminadaEm === null).length;

  // Já no ar: não há de onde continuar, o próximo passo é outra música.
  const noAr = track.terminadaEm !== null;

  function continuar() {
    router.replace('/hoje');
  }

  async function voltarCom10() {
    if (!proxima || !track) return;
    await iniciarBloco({ trackId: track.id, tarefaId: proxima.id, modo: 'retomada' });
    router.replace('/foco');
  }

  const linha = noAr ? 'Esta track está no ar. Qual é a próxima?' : fase === null ? 'Todas as entregas feitas. Falta só confirmar que está no ar.' : retomada ? FASE[fase].retomada : proxima?.ondeParei ? `Você parou em: ${proxima.ondeParei}` : proxima?.texto;

  return (
    <Tela
      rolar={false}
      rodape={
        <>
          {retomada ? (
            <>
              <Botao onPress={voltarCom10}>Voltar com {MINUTOS.retomada} minutos</Botao>
              <Botao tipo="texto" onPress={continuar}>
                Ver a entrega de hoje
              </Botao>
            </>
          ) : (
            <Botao onPress={noAr ? () => router.push('/nova-track') : continuar}>{noAr ? 'Começar outra track' : 'Continuar de onde parei'}</Botao>
          )}
          {outras > 0 ? (
            <Botao tipo="texto" onPress={() => router.replace('/tracks')}>
              {outras === 1 ? 'Trabalhar na outra track' : `Trabalhar em outra track (${outras})`}
            </Botao>
          ) : null}
        </>
      }
    >
      <View style={{ alignItems: 'center' }}>
        <LogoThAbertura />
      </View>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 18 }}>
        <Text style={[tipo.corpo, { color: c.apoio, textAlign: 'center' }]}>{retomada ? 'Que bom te ver de volta.' : saudacao(agora.getHours())}</Text>
        <KnobElastico maximo={168} valor={progresso} expressao={retomada ? 'calmo' : 'feliz'} />
        <View style={{ alignItems: 'center', gap: 14, maxWidth: '100%' }}>
          <Text accessibilityRole="header" style={[tipo.tituloGrande, { color: c.texto, textAlign: 'center' }]} numberOfLines={2}>
            {track.nome}
          </Text>
          {fase ? <EtiquetaFase fase={fase} /> : null}
        </View>
        {linha ? (
          <Text style={[tipo.corpo, { color: c.apoio, textAlign: 'center', maxWidth: 320 }]} numberOfLines={3}>
            {linha}
          </Text>
        ) : null}
      </View>
    </Tela>
  );
}
