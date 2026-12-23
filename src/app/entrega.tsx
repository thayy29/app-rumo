import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ESTILO, FASE, FASES, RECURSO, type Fase } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { podeReabrir } from '@/domain/trilha';
import { adicionarTarefa, alternarFeita, apagarModelo, apagarTarefaPropria, consultaFasesComModelo, consultaNotas, reabrirEntrega, salvarModelo, salvarNota } from '@/features/track';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { confirmar } from '@/platform/confirmar';
import { Botao, Campo, Grupo, Secao, Tela } from '@/ui/componentes';
import { Chips, LinhaTarefa, Separador, Topo } from '@/ui/estudio';
import { AtalhoDaEntrega, PassosDaEntrega } from '@/ui/PassosDaEntrega';
import { Sanfona, type LinhaDaSanfona } from '@/ui/Sanfona';
import { Simbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

type Aba = 'passos' | 'dicas' | 'lista';

// Uma entrega por dentro. O mesmo lugar para a de hoje (pelo Hoje) e para qualquer outra (pela
// Trilha), dividido em três assuntos para cada um caber na tela.
export default function Entrega() {
  const c = useCores();
  const { fase: param } = useLocalSearchParams<{ fase?: string }>();
  const { track, tarefas, fase: atual } = useTrackAtiva();
  const { data: notas } = useAoVivo(consultaNotas(track?.id ?? ''), [track?.id ?? '']);
  const { data: comModelo } = useAoVivo(consultaFasesComModelo());
  const [aba, setAba] = useState<Aba>('passos');

  const fase = FASES.find((f): f is Fase => f === param);
  if (!fase) return <Redirect href="/trilha" />;
  if (!track) return null;

  const info = FASE[fase];
  const agora = fase === atual;
  const feita = !agora && podeReabrir(fase, atual);
  const daFase = tarefas.filter((t) => t.fase === fase && t.escolhida);
  const nota = notas.find((n) => n.fase === fase)?.texto ?? '';
  const temModelo = comModelo.some((m) => m.fase === fase);
  const dica = info.dicas[track.estilo];
  const corpo = (texto: string) => <Text style={[tipo.subtitulo, { color: c.apoio }]}>{texto}</Text>;

  const dicas: LinhaDaSanfona[] = [
    { id: 'estou', titulo: 'Como saber se estou aqui', corpo: corpo(info.explicacao) },
    { id: 'limite', titulo: 'Limite desta entrega', corpo: corpo(info.limite) },
    ...(dica ? [{ id: 'estilo', titulo: `No ${ESTILO[track.estilo].nome}`, corpo: corpo(dica) }] : []),
    ...(info.passos.some((p) => p.includes('Cmd')) ? [{ id: 'windows', titulo: 'No Windows', corpo: corpo('Use Ctrl no lugar de Cmd.') }] : []),
    ...info.recursos.map((r) => ({
      id: r,
      titulo: RECURSO[r].titulo,
      corpo: (
        <>
          {RECURSO[r].itens.map((it) => (
            <Text key={it} style={[tipo.subtitulo, { color: c.apoio }]}>
              · {it}
            </Text>
          ))}
        </>
      ),
    })),
  ];

  async function reabrir() {
    if (!track || !fase) return;
    const sim = await confirmar({
      titulo: `Reabrir ${info.nome}?`,
      mensagem: 'A track volta para esta entrega. O que você já fez nas outras continua feito.',
      confirmar: 'Reabrir',
    });
    if (sim) reabrirEntrega(track.id, fase);
  }

  const rodape = agora ? (
    <Botao tipo="secundario" simbolo="lifepreserver" onPress={() => router.push('/travei')}>
      Travei
    </Botao>
  ) : feita && track.terminadaEm === null ? (
    <Botao tipo="secundario" onPress={reabrir}>
      Reabrir esta entrega
    </Botao>
  ) : undefined;

  return (
    <Tela rodape={rodape}>
      <Topo titulo={`${info.numero} · ${info.nome}`} passo={agora ? 'agora' : feita ? 'feita' : 'depois'} aoVoltar={voltarOuHoje} />
      <Chips
        rotulo="Assunto"
        opcoes={[
          { id: 'passos', nome: 'Passos' },
          { id: 'dicas', nome: 'Dicas' },
          { id: 'lista', nome: 'Sua lista' },
        ]}
        valor={aba}
        aoEscolher={setAba}
      />

      {aba === 'passos' ? (
        <>
          <PassosDaEntrega fase={fase} />
          <AtalhoDaEntrega fase={fase} />
          <View style={{ gap: espaco.s, paddingHorizontal: espaco.xs }}>
            <Frase rotulo="Pronto quando:" texto={daFase[0]?.prontoQuando ?? info.entrega} />
          </View>
        </>
      ) : aba === 'dicas' ? (
        <Sanfona key={fase} linhas={dicas} inicial="estou" />
      ) : (
        <Lista key={fase} trackId={track.id} fase={fase} editavel={agora} tarefas={daFase} nota={nota} temModelo={temModelo} />
      )}
    </Tela>
  );
}

function Frase({ rotulo, texto }: { rotulo: string; texto: string }) {
  const c = useCores();
  return (
    <Text style={[tipo.nota, { color: c.apoio }]}>
      <Text style={{ color: c.texto, fontWeight: '600' }}>{rotulo} </Text>
      {texto}
    </Text>
  );
}

type TarefaDaLista = { id: string; texto: string; feita: boolean; baseId: string | null; secao: string | null; grupo: string | null };

// O que é da pessoa nesta entrega: tarefas a mais, o que está difícil e o modelo para as próximas.
function Lista({ trackId, fase, editavel, tarefas, nota, temModelo }: { trackId: string; fase: Fase; editavel: boolean; tarefas: TarefaDaLista[]; nota: string; temModelo: boolean }) {
  const c = useCores();
  const [texto, setTexto] = useState('');
  const [valor, setValor] = useState(nota);

  function adicionar() {
    adicionarTarefa(trackId, fase, texto);
    setTexto('');
  }

  async function guardarModelo() {
    const sim = await confirmar({
      titulo: `Salvar o modelo de ${FASE[fase].nome}?`,
      mensagem: 'As próximas tracks começam esta entrega com esta lista, incluindo as tarefas que você criou.',
      confirmar: 'Salvar modelo',
    });
    if (sim) salvarModelo(trackId, fase);
  }

  async function voltarAoPadrao() {
    const sim = await confirmar({
      titulo: 'Voltar ao padrão do Rumo?',
      mensagem: `As próximas tracks usam a lista do Rumo em ${FASE[fase].nome}. Esta track não muda.`,
      confirmar: 'Voltar ao padrão',
    });
    if (sim) apagarModelo(fase);
  }

  return (
    <>
      <Secao titulo="Tarefas">
        <Grupo>
          {tarefas.map((t, i) => (
            <View key={t.id}>
              {i > 0 ? <Separador /> : null}
              <LinhaTarefa
                texto={t.texto}
                detalhe={t.secao ?? t.grupo}
                feita={t.feita}
                somenteLeitura={!editavel}
                aoMarcar={() => alternarFeita(t.id)}
                direita={
                  editavel && t.baseId === null ? (
                    <Pressable accessibilityRole="button" accessibilityLabel={`Apagar ${t.texto}`} hitSlop={14} onPress={() => apagarTarefaPropria(t.id)}>
                      <Simbolo name="xmark" size={16} tintColor={c.apoio} />
                    </Pressable>
                  ) : undefined
                }
              />
            </View>
          ))}
          {editavel ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: espaco.m }}>
              <Campo
                value={texto}
                onChangeText={setTexto}
                maxLength={110}
                returnKeyType="done"
                onSubmitEditing={adicionar}
                placeholder="Ex.: gravar o vocal"
                accessibilityLabel={`Nova tarefa em ${FASE[fase].nome}`}
                style={{ flex: 1, minWidth: 0 }}
              />
              <Botao tipo="texto" onPress={adicionar} desabilitado={!texto.trim()}>
                Adicionar
              </Botao>
            </View>
          ) : null}
        </Grupo>
      </Secao>
      {editavel ? (
        <Secao titulo="O que está difícil aqui">
          <Campo
            value={valor}
            onChangeText={setValor}
            onBlur={() => valor !== nota && salvarNota(trackId, fase, valor)}
            multiline
            maxLength={600}
            placeholder="Ex.: não sei quando o baixo entra"
            accessibilityLabel={`Dificuldades em ${FASE[fase].nome}`}
          />
        </Secao>
      ) : nota ? (
        <Secao titulo="O que estava difícil">
          <Text style={[tipo.subtitulo, { color: c.texto, paddingHorizontal: espaco.xs }]}>{nota}</Text>
        </Secao>
      ) : null}
      {editavel ? (
        <View style={{ alignItems: 'center' }}>
          <Botao tipo="texto" onPress={guardarModelo}>
            {temModelo ? 'Atualizar meu modelo' : 'Usar esta lista nas próximas tracks'}
          </Botao>
          {temModelo ? (
            <Botao tipo="texto" onPress={voltarAoPadrao}>
              Voltar ao padrão do Rumo
            </Botao>
          ) : null}
        </View>
      ) : null}
    </>
  );
}
