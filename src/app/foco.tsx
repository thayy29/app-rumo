import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { FASE, type Fase as Entrega, prontoQuandoDe } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { passoDoDiaDificil } from '@/domain/fechamento';
import { acabou, formatar, fracaoCumprida, LIMITE_ONDE_PAREI, restanteMs } from '@/domain/timer';
import { consultaBlocoAberto, descartarBloco, fecharBloco, guardarPasso, maisUmBloco, MINUTOS, pausarOuRetomar } from '@/features/bloco';
import { escolherTrack, faseDaTrack } from '@/features/track';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { confirmar } from '@/platform/confirmar';
import { prepararSom, tocarFim, useTelaAcesa } from '@/platform/sessao';
import { Botao, BotaoCircular, Campo, Cartao, Destaque, Fala, Secao, Tela } from '@/ui/componentes';
import { EtiquetaFase } from '@/ui/estudio';
import { ondaDaTrack } from '@/ui/ondaDaTrack';
import { AtalhoDoPasso, PassoAPasso } from '@/ui/PassosDaEntrega';
import { espaco, RESPIRO, tipo } from '@/ui/tokens';
import { useTelaBaixa } from '@/ui/telaBaixa';
import { useCores } from '@/ui/useCores';
import { Onda, Visor } from '@/ui/Visor';
import { voltarOuHoje } from '@/ui/voltar';

type Fase = 'rodando' | 'fechando' | 'onde-parei';

// Foco (R4) e fechamento (R5) numa tela só: o timer corre; quando acaba, ou quando a pessoa
// toca em "Terminei", a mesma tela pergunta como foi. O tempo vem de carimbos (ADR-008).
export default function Foco() {
  const { data } = useAoVivo(consultaBlocoAberto());
  const b = data[0];
  const fechou = useRef(false); // quem fechou por aqui já decidiu o que vem

  // Sem bloco aberto (fechado ou descartado), volta para o Hoje.
  useEffect(() => {
    if (b) fechou.current = false;
    else if (!fechou.current) voltarOuHoje();
  }, [b]);

  // Cada bloco começa do zero nesta tela, também quando um emenda no outro.
  return b ? <Bloco key={b.id} b={b} aoFechar={() => (fechou.current = true)} /> : null;
}

type BlocoAberto = ReturnType<typeof consultaBlocoAberto>['_']['result'][number];

function Bloco({ b, aoFechar }: { b: BlocoAberto; aoFechar: () => void }) {
  const c = useCores();
  const baixa = useTelaBaixa();
  const { track } = useTrackAtiva();
  const [agora, setAgora] = useState(() => Date.now());
  const [fase, setFase] = useState<Fase>('rodando');
  const [nota, setNota] = useState('');
  const avisou = useRef(false);

  const pausado = b.pausadoEm !== null;
  const terminouTempo = acabou(b, agora);
  const faseAtual: Fase = fase === 'rodando' && terminouTempo ? 'fechando' : fase;

  useTelaAcesa(!pausado && faseAtual === 'rodando');

  // Relógio da tela: só anda enquanto o bloco corre. Quem manda no tempo é o banco.
  useEffect(() => {
    if (pausado || faseAtual !== 'rodando') return;
    const id = setInterval(() => setAgora(Date.now()), 250);
    return () => clearInterval(id);
  }, [b, pausado, faseAtual]);

  useEffect(() => {
    if (terminouTempo && !avisou.current) {
      avisou.current = true;
      tocarFim();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
  }, [terminouTempo]);

  // O bloco é de uma track: abrir o Foco traz essa track para o Hoje, para o tempo, o BPM e a
  // conclusão falarem da mesma música.
  const trackDoBloco = b.trackId;
  const trackAberta = track?.id;
  useEffect(() => {
    if (trackDoBloco && trackAberta && trackDoBloco !== trackAberta) escolherTrack(trackDoBloco);
  }, [trackDoBloco, trackAberta]);

  // Tarefa criada pela pessoa não tem passo a passo: os passos são os da entrega.
  const prontoQuando = prontoQuandoDe(b);
  const comPassos = b.modo === 'completo' && b.fase !== null && b.baseId !== null;

  // O que fazer neste bloco: o passo de volta (retomada), a versão feia ou a tarefa.
  const tarefa = b.texto ?? 'Sua tarefa';
  const passo = b.modo === 'retomada' && b.fase ? FASE[b.fase].retomada : b.modo === 'feia' ? passoDoDiaDificil({ texto: tarefa, versaoFeia: b.versaoFeia, ondeParei: b.ondeParei }) : tarefa;

  // Seta de voltar (R4): no timer, volta ao Hoje com o bloco rodando; no fechamento, volta uma etapa.
  function voltar() {
    if (faseAtual === 'onde-parei') return setFase('fechando');
    if (faseAtual === 'fechando' && !terminouTempo) return setFase('rodando');
    voltarOuHoje();
  }

  const topo = (
    <View style={{ flexDirection: 'row' }}>
      <BotaoCircular simbolo="chevron.left" rotulo={terminouTempo ? 'Voltar ao Hoje' : 'Voltar'} onPress={voltar} />
    </View>
  );

  async function terminei() {
    const trackId = b.trackId;
    aoFechar();
    const entrega: Entrega | null = await fecharBloco({ resposta: 'terminei' });
    // Completou uma entrega: mostra o avanço e o que vem. Depois da última, quem conclui é o Hoje.
    if (entrega && trackId && faseDaTrack(trackId) !== null) router.replace({ pathname: '/entrega-feita', params: { fase: entrega } });
    else voltarOuHoje();
  }

  async function continuar() {
    prepararSom();
    aoFechar();
    await maisUmBloco();
  }

  async function salvarOndeParei() {
    await fecharBloco({ resposta: 'continua', ondeParei: nota });
  }

  async function sair() {
    const sim = await confirmar({
      titulo: 'Sair sem contar?',
      mensagem: 'Esse bloco não vai contar. Use quando começou sem querer.',
      confirmar: 'Sair',
    });
    if (sim) await descartarBloco();
  }

  if (faseAtual === 'rodando') {
    const restante = restanteMs(b, agora);
    return (
      <Tela
        rodape={
          <View style={{ flexDirection: 'row', gap: RESPIRO }}>
            <Botao tipo="secundario" onPress={() => {
                prepararSom();
                void pausarOuRetomar();
              }}>
              {pausado ? 'Continuar' : 'Pausar'}
            </Botao>
            <View style={{ flex: 1 }}>
              <Botao onPress={() => setFase('fechando')}>Terminei</Botao>
            </View>
          </View>
        }
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <BotaoCircular simbolo="chevron.left" rotulo="Voltar ao Hoje" tamanho={44} onPress={voltar} />
          {b.fase ? <EtiquetaFase fase={b.fase} texto={b.modo === 'feia' ? 'Dia difícil · 10 min' : b.modo === 'retomada' ? 'Volta de 10 min' : undefined} /> : null}
        </View>
        <View style={{ flex: 1, justifyContent: 'center', gap: baixa ? 10 : espaco.l }}>
          <Text numberOfLines={4} style={[baixa ? tipo.corpoForte : tipo.titulo2, { color: c.texto, textAlign: 'center' }]}>{passo}</Text>
          {b.modo === 'feia' ? <Text style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]}>da tarefa: {tarefa}</Text> : null}
          {b.ondeParei ? (
            <Text style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]} numberOfLines={2}>
              Você tinha parado em: {b.ondeParei}
            </Text>
          ) : null}
          {/* O visor da sessão: o tempo e a onda do arranjo desta track, acesa até onde você chegou. */}
          <Visor legenda={[pausado ? 'pausado' : `${Math.round(fracaoCumprida(b, agora) * 100)}%`, track ? `${track.bpm} BPM` : '']}>
            <Text
              accessibilityRole="timer"
              accessibilityLabel={`${Math.ceil(restante / 60000)} minutos restantes${pausado ? ', pausado' : ''}`}
              style={[tipo.relogio, baixa ? { fontSize: 52, lineHeight: 58 } : null, { color: pausado ? c.sobreVisorApoio : c.sobreVisor, textAlign: 'center' }]}
            >
              {formatar(restante)}
            </Text>
            <Onda trechos={track ? ondaDaTrack(track).trechos : []} fracao={fracaoCumprida(b, agora)} />
          </Visor>
          {comPassos && b.fase ? (
            <PassoAPasso
              fase={b.fase}
              prontoQuando={prontoQuando}
              indice={Math.min(b.passo ?? 0, FASE[b.fase].passos.length)}
              aoMudar={(i) => b.tarefaId && guardarPasso(b.tarefaId, i)}
            />
          ) : b.modo === 'feia' && b.fase === 'premix' ? (
            <AtalhoDoPasso fase="premix" passo={0} />
          ) : b.modo === 'completo' ? null : (
            <Text style={[tipo.nota, { color: c.apoio, textAlign: 'center' }]}>Pode ficar feio. Feito conta mais que perfeito.</Text>
          )}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 24 }}>
          <Botao tipo="texto" onPress={() => router.push('/travei')}>
            Travei
          </Botao>
          <Botao tipo="texto" onPress={sair}>
            Sair sem contar
          </Botao>
        </View>
      </Tela>
    );
  }

  if (faseAtual === 'fechando') {
    return (
      <Tela
        rodape={
          <>
            <Botao onPress={terminei}>{b.modo === 'retomada' ? 'Fiz o passo de volta' : b.modo === 'feia' ? 'Fiz o dia difícil' : 'Sim, está pronto'}</Botao>
            {b.modo === 'completo' && terminouTempo ? (
              <Botao tipo="secundario" onPress={continuar}>
                Ainda não: mais {MINUTOS.completo} min
              </Botao>
            ) : null}
            <Botao tipo="texto" onPress={() => setFase('onde-parei')}>
              {b.modo !== 'completo' ? 'Ainda não terminei' : terminouTempo ? 'Parar por hoje e anotar onde parei' : 'Ainda não: anotar onde parei'}
            </Botao>
          </>
        }
      >
        {topo}
        <Fala>
          {terminouTempo ? 'Bloco feito.' : 'Boa.'} <Destaque>{b.modo === 'retomada' ? 'Você voltou.' : 'Está pronto?'}</Destaque>
        </Fala>
        <Cartao estilo={{ gap: 6, paddingVertical: 18 }}>
          <Text style={[tipo.secao, { color: c.apoio }]}>{b.modo === 'retomada' ? 'Passo de volta' : 'O que você ia fazer'}</Text>
          <Text style={[tipo.corpoForte, { color: c.texto }]}>{passo}</Text>
          {b.modo === 'completo' && prontoQuando ? <Text style={[tipo.subtitulo, { color: c.apoio }]}>Pronto quando: {prontoQuando}</Text> : null}
        </Cartao>
        <Text style={[tipo.subtitulo, { color: c.apoio }]}>
          {b.modo === 'retomada'
            ? 'A tarefa continua no Hoje. Se quiser, anote onde parou.'
            : b.modo === 'feia'
              ? 'O dia conta. A tarefa continua aberta: no próximo bloco você faz o resto, ou mais um dia difícil.'
              : 'Se não terminou, tudo bem: você anota onde parou e volta daí.'}
        </Text>
      </Tela>
    );
  }

  return (
    <Tela rodape={<Botao onPress={salvarOndeParei}>Salvar e sair</Botao>}>
      {topo}
      <Fala>
        <Destaque>Onde você parou?</Destaque> Uma linha basta.
      </Fala>
      <Secao titulo="Onde parei">
        <Campo
          value={nota}
          onChangeText={setNota}
          autoFocus
          maxLength={LIMITE_ONDE_PAREI}
          returnKeyType="done"
          onSubmitEditing={salvarOndeParei}
          placeholder="Ex.: falta o fill antes do DROP 2"
          accessibilityLabel="Onde você parou"
        />
        <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: espaco.xs }]}>Pode deixar em branco. Na volta, o app mostra isso primeiro.</Text>
      </Secao>
    </Tela>
  );
}
