import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { FASE, type Fase } from '@/base';
import { diagnosticar, medir, type Diagnostico } from '@/domain/diagnostico';
import { acaoDoDiagnostico, nomePeloArquivo, PENDENCIAS, precisaPerguntar } from '@/domain/rumoDoDiagnostico';
import { contorno, WavInvalido } from '@/domain/wav';
import { avancarPara } from '@/features/track';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { escolherAudio, useSoltarArquivo, type Audio } from '@/platform/escolherAudio';
import { FORMATOS, lerAudio } from '@/platform/lerAudio';
import { Aviso, Botao, Cartao, Destaque, Fala, Tela } from '@/ui/componentes';
import { EtiquetaFase, Numero, Topo } from '@/ui/estudio';
import { Sanfona } from '@/ui/Sanfona';
import { useTelaBaixa } from '@/ui/telaBaixa';
import { espaco, raio, tipo } from '@/ui/tokens';
import { Toque } from '@/ui/Toque';
import { useCores } from '@/ui/useCores';
import { COLUNAS_DA_ONDA, Onda, Visor } from '@/ui/Visor';
import { voltarOuHoje } from '@/ui/voltar';

type Estado = { tipo: 'vazio' } | { tipo: 'analisando'; nome: string } | { tipo: 'erro'; mensagem: string } | { tipo: 'pronto'; nome: string; d: Diagnostico; onda: number[] };

// Importar o áudio de uma track já começada e descobrir em que entrega ela está.
// Tudo roda no aparelho, sem rede e sem IA: duração, volume, picos e curva de energia.
const duracao = (seg: number) => `${Math.floor(seg / 60)}:${String(Math.floor(seg % 60)).padStart(2, '0')}`;

// Parada: a linha quase reta de quem ainda espera o som.
const SEM_SOM = Array.from({ length: COLUNAS_DA_ONDA }, () => 0.06);

const COMO_TRAZER = [
  { titulo: 'Exporte como está', texto: 'No Ableton, Cmd+Shift+R. Não precisa estar terminada.' },
  { titulo: 'Passe para este aparelho', texto: 'Do Mac para o iPhone, use o AirDrop e salve em Arquivos.' },
  { titulo: 'Escolha o áudio', texto: 'O Rumo ouve e mostra por onde continuar.' },
];

// As quatro respostas possíveis, com o número da entrega em que a track vai entrar.
function OQueFalta({ valor, aoEscolher }: { valor: Fase | null; aoEscolher: (f: Fase) => void }) {
  const c = useCores();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="O que ainda falta" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: espaco.m }}>
      {PENDENCIAS.map((p) => {
        const ativa = p.fase === valor;
        return (
          <Toque
            key={p.fase}
            accessibilityRole="radio"
            accessibilityState={{ checked: ativa }}
            accessibilityLabel={p.texto}
            onPress={() => aoEscolher(p.fase)}
            estilo={({ apertado }) => ({
              flexGrow: 1,
              flexBasis: '45%',
              flexDirection: 'row',
              alignItems: 'center',
              gap: espaco.s,
              minHeight: 52,
              paddingHorizontal: 10,
              borderRadius: raio.campo,
              borderWidth: 1.5,
              borderColor: ativa ? c.ponto : 'transparent',
              backgroundImage: ativa ? undefined : c.face,
              boxShadow: ativa || apertado ? c.dentro : c.sobe,
            })}
          >
            <Numero aceso={ativa}>{FASE[p.fase].numero}</Numero>
            <Text style={[tipo.subtitulo, { color: c.texto, flex: 1, fontWeight: ativa ? '600' : '400' }]}>{p.texto}</Text>
          </Toque>
        );
      })}
    </View>
  );
}

function oQueOuvi(d: Diagnostico): string[] {
  const m = d.metricas;
  const tempo = duracao(m.duracaoSeg);
  return [
    d.fase === 'movimento' ? `Tem ${tempo}, mas a energia vira poucas vezes (${m.mudancas}). Pode faltar movimento.` : `Tem ${tempo} e as seções já aparecem.`,
    ...(m.pontosClipando > 0 ? ['O áudio clipa. Você acerta isso no Ganho.'] : []),
  ];
}

export default function DiagnosticoTela() {
  const c = useCores();
  const baixa = useTelaBaixa();
  const { track, fase: faseDaTrack } = useTrackAtiva();
  // para=nova: o WAV é de uma track que ainda não está no app, então a track aberta não muda.
  const { para } = useLocalSearchParams<{ para?: string }>();
  const paraTrackNova = para === 'nova' || !track;
  const [estado, setEstado] = useState<Estado>({ tipo: 'vazio' });
  const [falta, setFalta] = useState<Fase | null>(null); // resposta da pessoa ao que o som não mostra

  async function analisar(audio: Audio | null) {
    if (!audio) return;
    setFalta(null);
    setEstado({ tipo: 'analisando', nome: audio.nome });
    // Deixa a tela mostrar "analisando" antes do cálculo, que segura a thread por um instante.
    await new Promise((r) => setTimeout(r, 50));
    try {
      const blocos = await lerAudio(audio.bytes);
      setEstado({ tipo: 'pronto', nome: audio.nome, d: diagnosticar(medir(blocos)), onda: contorno(blocos, COLUNAS_DA_ONDA) });
    } catch (e) {
      setEstado({ tipo: 'erro', mensagem: e instanceof WavInvalido ? e.message : 'Não consegui ler esse arquivo. Exporte de novo em WAV e tente outra vez.' });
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
  const pergunta = pronto !== null && precisaPerguntar(pronto.fase);
  const fase = pergunta ? falta : (pronto?.fase ?? null);
  const acao = fase ? acaoDoDiagnostico({ paraTrackNova, faseDaTrack, faseDoAudio: fase }) : null;

  // Volta ao formulário que abriu esta tela (sem perder o que já foi preenchido) ou abre um.
  function usarNaNova() {
    if (fase && estado.tipo === 'pronto') router.dismissTo({ pathname: '/nova-track', params: { fase, nome: nomePeloArquivo(estado.nome) } });
  }

  const rodape = pronto ? (
    <>
      {!fase ? (
        <Botao onPress={() => undefined} desabilitado>
          Escolha o que falta
        </Botao>
      ) : acao === 'avancar' && track ? (
        <Botao
          onPress={() => {
            avancarPara(track.id, fase);
            if (router.canDismiss()) router.dismissAll();
            router.replace('/hoje');
          }}
        >
          Levar {track.nome} para {FASE[fase].nome}
        </Botao>
      ) : (
        <Botao onPress={acao === 'ficar' ? voltarOuHoje : usarNaNova}>{acao === 'ficar' ? 'Seguir de onde estou' : `Continuar em ${FASE[fase].numero} · ${FASE[fase].nome}`}</Botao>
      )}
      {acao && acao !== 'usar' ? (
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
      {estado.tipo === 'analisando' ? 'Analisando…' : 'Escolher o áudio'}
    </Botao>
  );

  return (
    <Tela rodape={rodape}>
      <Topo titulo={paraTrackNova ? 'Importar track' : 'Onde estou?'} apoio={paraTrackNova ? 'Eu ouço e digo em que entrega ela está.' : `Pelo áudio de ${track.nome}`} aoVoltar={voltarOuHoje} />

      <Visor legenda={[estado.tipo === 'pronto' || estado.tipo === 'analisando' ? estado.nome : 'sem áudio', pronto ? duracao(pronto.metricas.duracaoSeg) : estado.tipo === 'analisando' ? 'ouvindo…' : '0:00']}>
        <Onda real cursor={false} fracao={pronto ? 1 : 0} trechos={(estado.tipo === 'pronto' ? estado.onda : SEM_SOM).map((energia) => ({ tamanho: 1, energia }))} />
      </Visor>

      {pronto && pergunta ? (
        <>
          <View style={{ gap: 4 }}>
            <Text accessibilityRole="header" style={[tipo.titulo2, { color: c.texto }]}>
              O que ainda falta?
            </Text>
            <Text style={[tipo.subtitulo, { color: c.apoio }]}>{oQueOuvi(pronto).join(' ')} O som não mostra se a automação e a mix estão prontas.</Text>
          </View>
          <OQueFalta valor={falta} aoEscolher={setFalta} />
          <Text style={[tipo.nota, { color: c.apoio }]}>Na dúvida, escolha a primeira que falta.</Text>
          {acao === 'ficar' && track && faseDaTrack ? (
            <Text style={[tipo.nota, { color: c.apoio }]}>
              No Rumo, {track.nome} está em {FASE[faseDaTrack].nome}: nada muda.
            </Text>
          ) : null}
        </>
      ) : pronto ? (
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
            <Text style={[tipo.nota, { color: c.apoio }]}>É uma estimativa pelo som. Dá para trocar a entrega no próximo passo.</Text>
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
        </>
      ) : (
        <>
          {estado.tipo === 'erro' ? <Aviso tom="erro">{estado.mensagem}</Aviso> : null}
          <View style={{ gap: baixa ? espaco.m : espaco.l }}>
            {COMO_TRAZER.map((p, i) => (
              <View key={p.titulo} style={{ flexDirection: 'row', gap: espaco.m }}>
                <Numero>{i + 1}</Numero>
                <View style={{ flex: 1 }}>
                  <Text style={[tipo.corpoForte, { color: c.texto }]}>{p.titulo}</Text>
                  <Text style={[tipo.subtitulo, { color: c.apoio }]}>{p.texto}</Text>
                </View>
              </View>
            ))}
          </View>
          <Text style={[tipo.nota, { color: c.apoio }]}>{FORMATOS}. O áudio não sai do seu aparelho.</Text>
        </>
      )}
    </Tela>
  );
}
