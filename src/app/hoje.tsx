import { Redirect, router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { ESTILO, FASE, RECURSO } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import type { ModoBloco } from '@/data/schema';
import { DIAS_PRAZO, diaDaTrack, prazoPassou } from '@/domain/prazo';
import { precisaRetomada } from '@/domain/trilha';
import { consultaBlocoAberto, iniciarBloco, MINUTOS } from '@/features/bloco';
import { avancarPara, concluirTrack, consultaNotas, consultaUltimoBloco, existeTrack } from '@/features/track';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { confirmar } from '@/platform/confirmar';
import { Botao, Tela } from '@/ui/componentes';
import { EtiquetaFase } from '@/ui/estudio';
import { Mascote } from '@/ui/Mascote';
import { Simbolo } from '@/ui/Simbolo';
import { corDaFase, espaco, raio, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';

// Hoje (FR-006), enxuto para TDAH: uma entrega e um botão. Passos, limite e consulta ficam
// atrás de "detalhes"; trilha, mapa, guia e conquistas, no menu. Nada compete com o começar.
export default function Hoje() {
  const c = useCores();
  const { track, fase, proxima, progresso } = useTrackAtiva();
  const { data: abertos } = useAoVivo(consultaBlocoAberto());
  const emAndamento = abertos[0];
  const trackId = track?.id ?? '';
  const { data: ultimo } = useAoVivo(consultaUltimoBloco(trackId), [trackId]);
  const { data: notas } = useAoVivo(consultaNotas(trackId), [trackId]);
  const [pularRetomada, setPularRetomada] = useState(false);
  const [detalhes, setDetalhes] = useState(false);
  const [aprendizado, setAprendizado] = useState('');
  // Hora da abertura da tela: basta para retomada e prazo, que contam em dias.
  const [abertoEm] = useState(() => Date.now());

  // A consulta ao vivo pode chegar vazia no primeiro desenho: só manda ao Início se não há track mesmo.
  if (!track) return existeTrack() ? null : <Redirect href="/inicio" />;

  const cor = fase ? corDaFase[fase] : c.acao;
  const retomada = !pularRetomada && !!proxima && precisaRetomada(ultimo[0]?.em ?? null, abertoEm);
  const dia = diaDaTrack(track.criadaEm, abertoEm);
  // Fim do prazo: se ainda não chegou à master, oferece pular para ela e publicar como estiver.
  const forcarFim = prazoPassou(track.criadaEm, abertoEm) && fase !== null && fase !== 'master' && fase !== 'lancamento';

  async function comecar(modo: ModoBloco) {
    if (!proxima || !track) return;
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

  // Topo mínimo: qual track, em que dia do prazo, e a porta para todo o resto.
  const topo = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m }}>
      <View style={{ flex: 1 }}>
        <Text style={[tipo.subtitulo, { color: c.texto, fontWeight: '600' }]} numberOfLines={1}>
          {track.nome}
        </Text>
        <Text style={[tipo.nota, { color: c.apoio }]} numberOfLines={1}>
          {ESTILO[track.estilo].nome} · {track.bpm} BPM{fase ? ` · dia ${Math.min(dia, 99)} de ${DIAS_PRAZO}` : ''}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Menu: trilha, mapa, método, conquistas e tracks"
        hitSlop={8}
        onPress={() => router.push('/menu')}
        style={({ pressed }) => ({
          minHeight: 44,
          paddingHorizontal: 14,
          borderRadius: 22,
          backgroundColor: c.celula,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        <Simbolo name="line.3.horizontal" size={15} tintColor={c.texto} />
        <Text style={[tipo.nota, { color: c.texto, fontWeight: '700' }]}>Menu</Text>
      </Pressable>
    </View>
  );

  // O centro: o Knob mostra o progresso, a etiqueta diz a entrega e o título diz o que fazer.
  const centro = (titulo: string, etiqueta?: string, extra?: ReactNode) => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 18, paddingVertical: espaco.xl }}>
      <Mascote tamanho={96} valor={progresso} cor={cor} expressao={fase === null ? 'feliz' : retomada ? 'calmo' : 'neutro'} />
      {fase ? <EtiquetaFase fase={fase} texto={etiqueta} /> : null}
      <Text accessibilityRole="header" style={[tipo.titulo1, { color: c.texto, textAlign: 'center', fontSize: 30, lineHeight: 36 }]}>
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
        {centro(
          terminada ? 'Track no ar.' : 'Tudo feito.',
          undefined,
          <Text style={[tipo.corpo, { color: c.apoio, textAlign: 'center' }]}>
            {terminada ? 'Está no SoundCloud, e isso é o que conta.' : 'Confirme que a track está no SoundCloud para o Knob subir de nível.'}
          </Text>,
        )}
        {!terminada ? (
          <View style={{ gap: 6 }}>
            <Text style={[tipo.nota, { color: c.apoio, fontWeight: '700' }]}>1 aprendizado desta track (opcional)</Text>
            <TextInput
              value={aprendizado}
              onChangeText={setAprendizado}
              maxLength={300}
              multiline
              placeholder="Ex.: o arranjo andou quando eu desativei clipes em vez de criar sons"
              placeholderTextColor={c.apoio}
              accessibilityLabel="Aprendizado desta track"
              style={[tipo.subtitulo, { minHeight: 64, borderRadius: raio.celula, backgroundColor: c.celula, color: c.texto, padding: 12, textAlignVertical: 'top' }]}
            />
          </View>
        ) : track.aprendizado ? (
          <Text style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]}>Aprendizado: {track.aprendizado}</Text>
        ) : null}
      </Tela>
    );
  }

  if (!proxima) return null;

  const info = FASE[fase];
  const dificuldade = notas.find((n) => n.fase === fase)?.texto;
  const dica = info.dicas[track.estilo];

  const rodape = emAndamento ? (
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
      <Botao tipo="texto" onPress={() => comecar('feia')} rotuloAcessivel={`Versão feia em ${MINUTOS.feia} minutos: ${proxima.versaoFeia ?? ''}`}>
        Dia difícil? Versão feia · {MINUTOS.feia} min
      </Botao>
    </>
  );

  return (
    <Tela rodape={rodape}>
      {topo}
      {forcarFim && !emAndamento ? (
        <Pressable
          accessibilityRole="button"
          onPress={exportarAssimMesmo}
          style={({ pressed }) => ({ borderRadius: raio.celula, borderWidth: 1, borderColor: c.acao, padding: espaco.m, opacity: pressed ? 0.7 : 1 })}
        >
          <Text style={[tipo.subtitulo, { color: c.texto }]}>
            <Text style={{ color: c.acao, fontWeight: '700' }}>O prazo de {DIAS_PRAZO} dias passou. </Text>
            Exportar assim mesmo?
          </Text>
        </Pressable>
      ) : null}
      {centro(
        retomada ? info.retomada : proxima.texto,
        retomada ? 'Volta de 10 minutos' : undefined,
        <>
          {/* Onde parou é o único detalhe sempre visível: é o que destrava a volta. */}
          {proxima.ondeParei ? (
            <Text style={[tipo.subtitulo, { color: c.apoio, textAlign: 'center' }]}>
              <Text style={{ color: cor, fontWeight: '700' }}>Você parou em: </Text>
              {proxima.ondeParei}
            </Text>
          ) : null}
          {emAndamento ? <Text style={[tipo.subtitulo, { color: c.destaqueTinta, fontWeight: '600' }]}>Bloco em andamento</Text> : null}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: detalhes }}
              onPress={() => setDetalhes((d) => !d)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 12 }}
            >
              <Text style={[tipo.subtitulo, { color: c.apoio, fontWeight: '600' }]}>{detalhes ? 'Esconder detalhes' : 'Detalhes'}</Text>
              <Simbolo name={detalhes ? 'chevron.up' : 'chevron.down'} size={13} tintColor={c.apoio} />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => router.push('/travei')} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 }}>
              <Text style={[tipo.subtitulo, { color: c.apoio, fontWeight: '600' }]}>Travei</Text>
            </Pressable>
          </View>
        </>,
      )}
      {detalhes ? (
        <View style={{ backgroundColor: c.celula, borderRadius: raio.cartao, borderWidth: 1, borderColor: c.separador, padding: espaco.l, gap: 16 }}>
          <Bloco rotulo="Passos" cor={cor}>
            {info.passos.map((p, i) => (
              <Text key={p} style={[tipo.subtitulo, { color: c.texto }]}>
                <Text style={{ color: cor, fontWeight: '700' }}>{i + 1}. </Text>
                {p}
              </Text>
            ))}
          </Bloco>
          <Bloco rotulo="Limite" cor={cor} texto={info.limite} />
          {proxima.prontoQuando ? <Bloco rotulo="Pronto quando" cor={cor} texto={proxima.prontoQuando} /> : null}
          {proxima.versaoFeia ? <Bloco rotulo="Versão feia (10 min)" cor={cor} texto={proxima.versaoFeia} /> : null}
          {dificuldade ? <Bloco rotulo="Suas dificuldades aqui" cor={cor} texto={dificuldade} /> : null}
          {dica ? <Bloco rotulo={`Dica de ${ESTILO[track.estilo].nome}`} cor={cor} texto={dica} /> : null}
          {info.recursos.map((r) => (
            <Bloco key={r} rotulo={RECURSO[r].titulo} cor={cor}>
              {RECURSO[r].itens.map((it) => (
                <Text key={it} style={[tipo.nota, { color: c.texto }]}>
                  · {it}
                </Text>
              ))}
            </Bloco>
          ))}
          <Bloco rotulo="O que é esta entrega" cor={cor} texto={info.explicacao} />
        </View>
      ) : null}
    </Tela>
  );
}

function Bloco({ rotulo, cor, texto, children }: { rotulo: string; cor: string; texto?: string; children?: ReactNode }) {
  const c = useCores();
  return (
    <View style={{ gap: 4 }}>
      <Text style={[tipo.nota, { color: cor, fontWeight: '700' }]}>{rotulo}</Text>
      {texto ? <Text style={[tipo.subtitulo, { color: c.texto }]}>{texto}</Text> : null}
      {children}
    </View>
  );
}
