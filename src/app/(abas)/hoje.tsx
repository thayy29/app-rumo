import { Redirect, router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';

import { ESTILO, FASE } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import type { ModoBloco } from '@/data/schema';
import { passoDoDiaDificil } from '@/domain/fechamento';
import { DIAS_PRAZO, diaDaTrack, prazoPassou } from '@/domain/prazo';
import { precisaRetomada } from '@/domain/trilha';
import { consultaBlocoAberto, iniciarBloco, MINUTOS } from '@/features/bloco';
import { avancarPara, concluirTrack, consultaDiasDeBloco, consultaUltimoBloco, existeTrack, rotaSemTrackAberta } from '@/features/track';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { confirmar } from '@/platform/confirmar';
import { prepararSom } from '@/platform/sessao';
import { Botao, Campo, Destaque, Secao, Tela } from '@/ui/componentes';
import { EtiquetaFase } from '@/ui/estudio';
import { Jornada } from '@/ui/Jornada';
import { KnobElastico } from '@/ui/KnobElastico';
import { Simbolo } from '@/ui/Simbolo';
import { tipo } from '@/ui/tokens';
import { useTelaBaixa } from '@/ui/telaBaixa';
import { useCores } from '@/ui/useCores';

// Hoje (FR-006), enxuto para TDAH: onde você está (a jornada), uma entrega e um botão. Passos,
// dicas e notas ficam dentro da entrega. Nada compete com o começar.
export default function Hoje() {
  const c = useCores();
  const baixa = useTelaBaixa();
  const { track, fase, proxima, progresso } = useTrackAtiva();
  const { data: abertos } = useAoVivo(consultaBlocoAberto());
  // O bloco aberto pode ser de outra track. Ele não prende: dá para voltar a ele ou começar aqui.
  const aberto = abertos[0];
  const emAndamento = aberto && aberto.trackId === track?.id ? aberto : undefined;
  const deOutra = aberto && !emAndamento ? (aberto.trackNome ?? 'outra track') : null;
  const trackId = track?.id ?? '';
  const { data: ultimo } = useAoVivo(consultaUltimoBloco(trackId), [trackId]);
  const { data: blocos } = useAoVivo(consultaDiasDeBloco(trackId), [trackId]);
  const [pularRetomada, setPularRetomada] = useState(false);
  const [aprendizado, setAprendizado] = useState('');
  // Hora em que o app veio para a frente: basta para retomada e prazo, que contam em dias.
  const [abertoEm, setAbertoEm] = useState(() => Date.now());
  useEffect(() => {
    const escuta = AppState.addEventListener('change', (e) => {
      if (e === 'active') setAbertoEm(Date.now());
    });
    return () => escuta.remove();
  }, []);

  // A consulta ao vivo pode chegar vazia no primeiro desenho: só manda ao Início se não há track mesmo.
  if (!track) return existeTrack() ? null : <Redirect href={rotaSemTrackAberta()} />;

  const retomada = !pularRetomada && !!proxima && precisaRetomada(ultimo[0]?.em ?? null, abertoEm);
  const blocosEm = blocos.map((x) => x.em ?? 0);
  const dia = diaDaTrack(blocosEm, abertoEm);
  // Fim do prazo: se ainda não chegou à master, oferece pular para ela e publicar como estiver.
  const forcarFim = prazoPassou(blocosEm, abertoEm) && fase !== null && fase !== 'master' && fase !== 'lancamento';

  async function comecar(modo: ModoBloco) {
    if (!proxima || !track) return;
    prepararSom();
    await iniciarBloco({ trackId: track.id, tarefaId: proxima.id, modo });
    router.push('/foco');
  }

  function concluir() {
    if (!track) return;
    const { antes, depois } = concluirTrack(track.id, aprendizado);
    router.push({ pathname: '/conquistas', params: { antes: String(antes), depois: String(depois) } });
  }

  async function exportarAssimMesmo() {
    if (!track) return;
    const sim = await confirmar({
      titulo: 'Exportar assim mesmo?',
      mensagem: 'As entregas até a mix contam como feitas e você vai direto para a master básica. Feito é melhor que perfeito.',
      confirmar: 'Ir para a master',
    });
    if (sim) avancarPara(track.id, 'master');
  }

  // Topo: o nome da track como título grande, que também troca de track (aba Tracks).
  const topo = (
    <View style={{ gap: 2 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${track.nome}. Trocar de track`}
        onPress={() => router.navigate('/tracks')}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', maxWidth: '100%', opacity: pressed ? 0.6 : 1 })}
      >
        <Text accessibilityRole="header" style={[tipo.tituloGrande, { color: c.texto, flexShrink: 1 }]} numberOfLines={1}>
          {track.nome}
        </Text>
        <View style={{ flexShrink: 0 }}>
          <Simbolo name="chevron.up.chevron.down" size={22} weight="medium" tintColor={c.apoio} />
        </View>
      </Pressable>
      <Text style={[tipo.subtitulo, { color: c.apoio }]} numberOfLines={1}>
        {ESTILO[track.estilo].nome} · <Text style={tipo.mono}>{track.bpm} BPM</Text>{fase ? dia > DIAS_PRAZO ? ` · mais de ${DIAS_PRAZO} dias` : ` · dia ${dia} de ${DIAS_PRAZO}` : ''}
      </Text>
    </View>
  );

  const jornada = <Jornada fase={fase} aoTocar={() => router.push('/trilha')} />;

  // O centro: o Knob mostra o progresso e o título diz o que fazer agora.
  const centro = (titulo: string, etiqueta?: string, extra?: ReactNode) => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: baixa ? 10 : 16 }}>
      <KnobElastico maximo={128} valor={progresso} gira expressao={fase === null ? 'feliz' : retomada ? 'calmo' : 'neutro'} />
      {fase && etiqueta ? <EtiquetaFase fase={fase} texto={etiqueta} /> : null}
      <Text accessibilityRole="header" numberOfLines={4} style={[baixa ? tipo.titulo2 : tipo.titulo1, { color: c.texto, textAlign: 'center' }]}>
        {titulo}
      </Text>
      {extra}
    </View>
  );

  // Todas as entregas feitas: confirmar o fim; depois, a track fica como no ar.
  if (fase === null) {
    const terminada = track.terminadaEm !== null;
    return (
      <Tela rodape={terminada ? <Botao onPress={() => router.push('/nova-track')}>Começar outra track</Botao> : <Botao onPress={concluir}>A track está no ar</Botao>}>
        {topo}
        {jornada}
        {centro(
          terminada ? 'Track no ar.' : 'Tudo feito.',
          undefined,
          <Text style={[tipo.corpo, { color: c.apoio, textAlign: 'center' }]}>
            {terminada ? 'Está no SoundCloud, e isso é o que conta.' : 'Confirme que a track está no SoundCloud para o Knob subir de nível.'}
          </Text>,
        )}
        {!terminada ? (
          <Secao titulo="1 aprendizado desta track (opcional)">
            <Campo
              value={aprendizado}
              onChangeText={setAprendizado}
              maxLength={300}
              multiline
              placeholder="Ex.: o arranjo andou quando eu desativei clipes em vez de criar sons"
              accessibilityLabel="Aprendizado desta track"
            />
          </Secao>
        ) : track.aprendizado ? (
          <Text style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]}>Aprendizado: {track.aprendizado}</Text>
        ) : null}
      </Tela>
    );
  }

  if (!proxima) return null;

  const info = FASE[fase];

  const acoes = emAndamento ? (
    <Botao onPress={() => router.push('/foco')}>Voltar ao bloco</Botao>
  ) : retomada ? (
    <>
      <Botao onPress={() => comecar('retomada')}>Voltar com {MINUTOS.retomada} min</Botao>
      <Botao tipo="texto" onPress={() => setPularRetomada(true)}>
        Prefiro a entrega de hoje
      </Botao>
    </>
  ) : (
    <>
      <Botao onPress={() => comecar('completo')}>Começar {MINUTOS.completo} min</Botao>
      {deOutra ? null : (
      <Botao tipo="texto" onPress={() => comecar('feia')} rotuloAcessivel={`Dia difícil em ${MINUTOS.feia} minutos: ${passoDoDiaDificil(proxima)}`}>
        Dia difícil? {proxima.ondeParei ? 'Mais um pedaço' : 'Versão curta'} · {MINUTOS.feia} min
      </Botao>
      )}
    </>
  );

  const rodape = (
    <>
      {acoes}
      {deOutra ? (
        <Botao tipo="texto" onPress={() => router.push('/foco')}>
          Voltar ao bloco de {deOutra}
        </Botao>
      ) : null}
    </>
  );

  // Primeira vez nesta track: diz onde o trabalho acontece e o que o botão faz.
  const primeiraVez = !aberto && !proxima.ondeParei && ultimo.length > 0 && ultimo[0]?.em === null;

  // Já andou nesta entrega: o bloco abre no passo em que ela ficou.
  const passo = proxima.baseId ? (proxima.passo ?? 0) : 0;
  const noPasso = passo >= info.passos.length ? 'Falta só conferir se está pronto.' : passo > 0 ? `Você está no passo ${passo + 1} de ${info.passos.length}.` : null;

  // Uma frase de contexto por vez, a que mais ajuda agora: a tela cabe e a pessoa lê.
  const contexto = emAndamento ? (
    <Text style={[tipo.subtitulo, { color: c.destaque, fontWeight: '600' }]}>Bloco em andamento</Text>
  ) : forcarFim ? (
    <Text style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]}>Você já trabalhou {DIAS_PRAZO} dias nesta track. Dá para exportar como está.</Text>
  ) : proxima.ondeParei ? (
    <Text numberOfLines={baixa ? 2 : 4} style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]}>
      <Destaque>Você parou em: </Destaque>
      {proxima.ondeParei}
    </Text>
  ) : noPasso ? (
    <Text style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]}>{noPasso}</Text>
  ) : deOutra ? (
    <Text numberOfLines={3} style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]}>
      Se começar aqui, o bloco de {deOutra} para, e ela fica na mesma entrega.
    </Text>
  ) : primeiraVez ? (
    <Text style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]}>Abra o Ableton e toque em Começar. O Rumo mostra um passo por vez.</Text>
  ) : null;

  return (
    <Tela rodape={rodape}>
      {topo}
      {jornada}
      {centro(
        retomada ? info.retomada : proxima.texto,
        retomada ? 'Volta de 10 minutos' : undefined,
        <>
          {contexto}
          {forcarFim && !emAndamento ? (
            <Botao tipo="secundario" onPress={exportarAssimMesmo}>
              Exportar assim mesmo
            </Botao>
          ) : (
            <Botao tipo="secundario" onPress={() => router.push({ pathname: '/entrega', params: { fase } })}>
              Ver os passos
            </Botao>
          )}
        </>,
      )}
    </Tela>
  );
}
