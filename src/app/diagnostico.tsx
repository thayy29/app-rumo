import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Text, View } from 'react-native';

import { FASE } from '@/base';
import { diagnosticar, medir, type Diagnostico } from '@/domain/diagnostico';
import { acaoDoDiagnostico } from '@/domain/rumoDoDiagnostico';
import { lerCabecalho, medirBlocos, WavInvalido } from '@/domain/wav';
import { avancarPara } from '@/features/track';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { escolherAudio, useSoltarArquivo, type Audio } from '@/platform/escolherAudio';
import { Aviso, Botao, Cartao, Destaque, Fala, Tela } from '@/ui/componentes';
import { EtiquetaFase, Topo } from '@/ui/estudio';
import { Sanfona } from '@/ui/Sanfona';
import { Simbolo } from '@/ui/Simbolo';
import { raio, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

type Estado = { tipo: 'vazio' } | { tipo: 'analisando'; nome: string } | { tipo: 'erro'; mensagem: string } | { tipo: 'pronto'; nome: string; d: Diagnostico };

// Diagnóstico pelo WAV: para quando você não sabe em que etapa a track está.
// Tudo roda no aparelho, sem rede e sem IA: duração, volume, picos e curva de energia.
export default function DiagnosticoTela() {
  const c = useCores();
  const { track, fase: faseDaTrack } = useTrackAtiva();
  // para=nova: o WAV é de uma track que ainda não está no app, então a track aberta não muda.
  const { para } = useLocalSearchParams<{ para?: string }>();
  const paraTrackNova = para === 'nova' || !track;
  const [estado, setEstado] = useState<Estado>({ tipo: 'vazio' });

  async function analisar(audio: Audio | null) {
    if (!audio) return;
    setEstado({ tipo: 'analisando', nome: audio.nome });
    // Deixa a tela mostrar "analisando" antes do cálculo, que segura a thread por um instante.
    await new Promise((r) => setTimeout(r, 50));
    try {
      const d = diagnosticar(medir(medirBlocos(audio.bytes, lerCabecalho(audio.bytes))));
      setEstado({ tipo: 'pronto', nome: audio.nome, d });
    } catch (e) {
      setEstado({ tipo: 'erro', mensagem: e instanceof WavInvalido ? e.message : 'Não consegui ler esse arquivo. Tente exportar de novo em WAV.' });
    }
  }

  useSoltarArquivo((a) => void analisar(a));

  async function escolher() {
    try {
      await analisar(await escolherAudio());
    } catch {
      setEstado({ tipo: 'erro', mensagem: 'Não consegui abrir o arquivo.' });
    }
  }

  const pronto = estado.tipo === 'pronto' ? estado.d : null;
  const acao = pronto ? acaoDoDiagnostico({ paraTrackNova, faseDaTrack, faseDoAudio: pronto.fase }) : null;

  // Volta ao formulário que abriu esta tela (sem perder o que já foi preenchido) ou abre um.
  function usarNaNova() {
    if (pronto) router.dismissTo({ pathname: '/nova-track', params: { fase: pronto.fase } });
  }

  const rodape = pronto ? (
    <>
      {acao === 'avancar' && track ? (
        <Botao
          onPress={() => {
            avancarPara(track.id, pronto.fase);
            if (router.canDismiss()) router.dismissAll();
            router.replace('/hoje');
          }}
        >
          Levar {track.nome} para {FASE[pronto.fase].nome}
        </Botao>
      ) : (
        <Botao onPress={acao === 'ficar' ? voltarOuHoje : usarNaNova}>{acao === 'ficar' ? 'Seguir de onde estou' : `Começar em ${FASE[pronto.fase].nome}`}</Botao>
      )}
      {acao !== 'usar' ? (
        <Botao tipo="texto" onPress={usarNaNova}>
          É de outra track? Criar uma nova
        </Botao>
      ) : null}
      <Botao tipo="texto" onPress={escolher}>
        Analisar outro arquivo
      </Botao>
    </>
  ) : (
    <Botao onPress={escolher} desabilitado={estado.tipo === 'analisando'}>
      {estado.tipo === 'analisando' ? 'Analisando…' : 'Escolher um WAV'}
    </Botao>
  );

  return (
    <Tela rodape={rodape}>
      <Topo titulo="Onde estou?" apoio={paraTrackNova ? 'Diagnóstico pelo WAV' : `Diagnóstico pelo WAV de ${track.nome}`} aoVoltar={voltarOuHoje} />

      {pronto ? (
        <>
          <Fala>
            Pelo áudio, a track parece estar em <Destaque>{FASE[pronto.fase].nome}</Destaque>.
            {acao === 'ficar' && track && faseDaTrack ? ` No Rumo, ${track.nome} está em ${FASE[faseDaTrack].nome}: nada muda.` : ''}
          </Fala>
          <Cartao estilo={{ gap: 14, alignItems: 'flex-start' }}>
            <EtiquetaFase fase={pronto.fase} />
            {pronto.motivos.map((m) => (
              <Text key={m} style={[tipo.subtitulo, { color: c.texto }]}>
                {m}
              </Text>
            ))}
            <Text style={[tipo.nota, { color: c.apoio }]}>É uma estimativa pelo som. Automação e detalhes de mix não dá para medir: confira com o seu ouvido.</Text>
          </Cartao>
          <Sanfona
            linhas={[
              {
                id: 'numeros',
                titulo: 'Ver os números',
                corpo: [
              ['Duração', `${Math.floor(pronto.metricas.duracaoSeg / 60)}:${String(Math.round(pronto.metricas.duracaoSeg % 60)).padStart(2, '0')}`],
              ['Volume aproximado', `${pronto.metricas.volumeLufs} LUFS`],
              ['Pico', `${pronto.metricas.picoDb} dBFS${pronto.metricas.pontosClipando ? ' · clipa' : ''}`],
              ['Variação de energia', `${pronto.metricas.variacaoDb} dB`],
              ['Viradas de energia', String(pronto.metricas.mudancas)],
            ].map(([k, v]) => (
                  <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
                    <Text style={[tipo.nota, { color: c.apoio }]}>{k}</Text>
                    <Text style={[tipo.mono, { color: c.texto }]}>{v}</Text>
                  </View>
                )),
              },
            ]}
          />
          <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: 4 }]}>{estado.tipo === 'pronto' ? estado.nome : ''}</Text>
        </>
      ) : (
        <>
          <Fala>
            Não sabe em que entrega está? <Destaque>Me mostre o WAV</Destaque> e eu estimo pela duração, pelo volume e pela energia.
          </Fala>
          <View
            style={{
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: c.controle,
              borderRadius: raio.cartao,
              paddingVertical: 28,
              paddingHorizontal: 20,
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Simbolo name="waveform" size={34} tintColor={c.apoio} />
            <Text style={[tipo.corpoForte, { color: c.texto, textAlign: 'center' }]}>
              {estado.tipo === 'analisando' ? `Analisando ${estado.nome}…` : Platform.OS === 'web' ? 'Arraste o WAV para cá ou toque no botão' : 'Escolha um WAV no botão abaixo'}
            </Text>
            <Text style={[tipo.nota, { color: c.apoio, textAlign: 'center' }]}>Exporte do Ableton em WAV (16 ou 24 bits). O arquivo não sai do seu aparelho.</Text>
          </View>
          {estado.tipo === 'erro' ? <Aviso tom="erro">{estado.mensagem}</Aviso> : null}
        </>
      )}
    </Tela>
  );
}
