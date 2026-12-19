import { Redirect, router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { ESTILO, FASE, RECURSO } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import type { ModoBloco } from '@/data/schema';
import { passoDoDiaDificil } from '@/domain/fechamento';
import { DIAS_PRAZO, diaDaTrack, prazoPassou } from '@/domain/prazo';
import { precisaRetomada } from '@/domain/trilha';
import { consultaBlocoAberto, iniciarBloco, MINUTOS } from '@/features/bloco';
import { avancarPara, concluirTrack, consultaNotas, consultaUltimoBloco, existeTrack } from '@/features/track';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { confirmar } from '@/platform/confirmar';
import { Botao, Grupo, Tela } from '@/ui/componentes';
import { EtiquetaFase, Separador } from '@/ui/estudio';
import { Mascote } from '@/ui/Mascote';
import { Simbolo, type NomeSimbolo } from '@/ui/Simbolo';
import { corDaFase, espaco, raio, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';

// Hoje (FR-006), enxuto para TDAH: uma entrega e um botão. Passos, limite e consulta ficam
// atrás de "Como fazer"; trilha, mapa, guia e conquistas, na aba Mais. Nada compete com o começar.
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

  // Topo: o nome da track como título grande, que também troca de track (aba Tracks).
  const topo = (
    <View style={{ gap: 2, paddingTop: espaco.s }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${track.nome}. Trocar de track`}
        onPress={() => router.navigate('/tracks')}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', maxWidth: '100%', opacity: pressed ? 0.6 : 1 })}
      >
        <Text accessibilityRole="header" style={[tipo.tituloGrande, { color: c.texto, flexShrink: 1 }]} numberOfLines={1}>
          {track.nome}
        </Text>
        <Simbolo name="chevron.up.chevron.down" size={20} weight="semibold" tintColor={c.apoio} />
      </Pressable>
      <Text style={[tipo.subtitulo, { color: c.apoio }]} numberOfLines={1}>
        {ESTILO[track.estilo].nome} · {track.bpm} BPM{fase ? ` · dia ${Math.min(dia, 99)} de ${DIAS_PRAZO}` : ''}
      </Text>
    </View>
  );

  // O centro: o Knob mostra o progresso, a etiqueta diz a entrega e o título diz o que fazer.
  const centro = (titulo: string, etiqueta?: string, extra?: ReactNode) => (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14, paddingVertical: espaco.l }}>
      <Mascote tamanho={88} valor={progresso} cor={cor} expressao={fase === null ? 'feliz' : retomada ? 'calmo' : 'neutro'} />
      {fase ? (
        <View>
          <EtiquetaFase fase={fase} texto={etiqueta} />
        </View>
      ) : null}
      <Text accessibilityRole="header" style={[tipo.titulo1, { color: c.texto, textAlign: 'center' }]}>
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
      <Botao tipo="texto" onPress={() => comecar('feia')} rotuloAcessivel={`Dia difícil em ${MINUTOS.feia} minutos: ${passoDoDiaDificil(proxima)}`}>
        Dia difícil? {proxima.ondeParei ? 'Mais um pedaço' : 'Versão feia'} · {MINUTOS.feia} min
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
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
            <Capsula simbolo={detalhes ? 'chevron.up' : 'chevron.down'} texto={detalhes ? 'Menos' : 'Como fazer'} ativo={detalhes} onPress={() => setDetalhes((d) => !d)} />
            <Capsula simbolo="lifepreserver" texto="Travei" onPress={() => router.push('/travei')} />
          </View>
        </>,
      )}
      {detalhes ? (
        <View style={{ gap: espaco.l }}>
          <Secao titulo="Passos">
            {info.passos.map((p, i) => (
              <View key={p}>
                {i > 0 ? <Separador recuo={50} /> : null}
                <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 11, paddingHorizontal: espaco.l, alignItems: 'flex-start' }}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: c.celula2, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                    <Text style={[tipo.nota, { color: c.texto, fontWeight: '600' }]}>{i + 1}</Text>
                  </View>
                  <Text style={[tipo.corpo, { color: c.texto, flex: 1 }]}>{p}</Text>
                </View>
              </View>
            ))}
          </Secao>
          <Secao titulo="Regras desta entrega">
            <Item rotulo="Pronto quando" texto={proxima.prontoQuando ?? info.entrega} />
            <Separador recuo={espaco.l} />
            <Item rotulo="Limite" texto={info.limite} />
            {proxima.versaoFeia ? (
              <>
                <Separador recuo={espaco.l} />
                <Item rotulo="Dia difícil (10 min)" texto={proxima.versaoFeia} />
              </>
            ) : null}
          </Secao>
          {dificuldade || dica ? (
            <Secao titulo="Para você">
              {dificuldade ? <Item rotulo="Suas dificuldades aqui" texto={dificuldade} /> : null}
              {dificuldade && dica ? <Separador recuo={espaco.l} /> : null}
              {dica ? <Item rotulo={`No ${ESTILO[track.estilo].nome}`} texto={dica} /> : null}
            </Secao>
          ) : null}
          {info.recursos.map((r) => (
            <Secao key={r} titulo={RECURSO[r].titulo}>
              {RECURSO[r].itens.map((it, i) => (
                <View key={it}>
                  {i > 0 ? <Separador recuo={espaco.l} /> : null}
                  <Text style={[tipo.subtitulo, { color: c.texto, paddingVertical: 11, paddingHorizontal: espaco.l }]}>{it}</Text>
                </View>
              ))}
            </Secao>
          ))}
          <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: espaco.l }]}>{info.explicacao}</Text>
        </View>
      ) : null}
    </Tela>
  );
}

// Seção de lista agrupada, com cabeçalho em caixa alta pequena (padrão do iOS).
function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
  const c = useCores();
  return (
    <View style={{ gap: 6 }}>
      <Text style={[tipo.secao, { color: c.apoio, paddingHorizontal: espaco.l }]}>{titulo}</Text>
      <Grupo>{children}</Grupo>
    </View>
  );
}

function Item({ rotulo, texto }: { rotulo: string; texto: string }) {
  const c = useCores();
  return (
    <View style={{ paddingVertical: 11, paddingHorizontal: espaco.l, gap: 2 }}>
      <Text style={[tipo.nota, { color: c.apoio }]}>{rotulo}</Text>
      <Text style={[tipo.corpo, { color: c.texto }]}>{texto}</Text>
    </View>
  );
}

// Botão-cápsula de vidro com ícone, para ações secundárias perto do conteúdo.
function Capsula({ simbolo, texto, onPress, ativo = false }: { simbolo: NomeSimbolo; texto: string; onPress: () => void; ativo?: boolean }) {
  const c = useCores();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: ativo }}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        minHeight: 40,
        paddingHorizontal: 14,
        borderRadius: 20,
        backgroundColor: ativo ? c.tinta : 'rgba(118,118,128,0.24)',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Simbolo name={simbolo} size={16} tintColor={ativo ? c.link : c.texto} weight="medium" />
      <Text style={[tipo.subtitulo, { color: ativo ? c.link : c.texto, fontWeight: '500' }]}>{texto}</Text>
    </Pressable>
  );
}
