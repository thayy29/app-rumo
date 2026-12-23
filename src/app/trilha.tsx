import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { FASE, FASES, type Fase } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import {
  adicionarTarefa,
  alternarFeita,
  apagarModelo,
  apagarTarefaPropria,
  consultaFasesComModelo,
  consultaNotas,
  reabrirEntrega,
  salvarModelo,
  salvarNota,
} from '@/features/track';
import { confirmar } from '@/platform/confirmar';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Botao, Campo, Grupo, Tela } from '@/ui/componentes';
import { LinhaTarefa, Numero, Separador, Topo } from '@/ui/estudio';
import { Simbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Trilha (FR-023 e FR-025): todas as fases. Só a fase atual é editável; as outras abrem
// para ver o progresso. Cada fase guarda uma observação sobre o que está difícil.
export default function Trilha() {
  const c = useCores();
  const { track, tarefas, fase } = useTrackAtiva();
  const trackId = track?.id ?? '';
  const { data: notas } = useAoVivo(consultaNotas(trackId), [trackId]);
  const { data: comModelo } = useAoVivo(consultaFasesComModelo());
  const [adicionando, setAdicionando] = useState(false);
  const [texto, setTexto] = useState('');
  const [abertas, setAbertas] = useState<Set<Fase>>(new Set());

  if (!track) return null;

  async function guardarModelo(f: Fase) {
    if (!track) return;
    const sim = await confirmar({
      titulo: `Salvar o modelo de ${FASE[f].nome}?`,
      mensagem: 'As próximas tracks começam esta entrega com esta lista, incluindo as tarefas que você criou.',
      confirmar: 'Salvar modelo',
    });
    if (sim) salvarModelo(track.id, f);
  }

  async function voltarAoPadrao(f: Fase) {
    const sim = await confirmar({
      titulo: 'Voltar ao padrão do Rumo?',
      mensagem: `As próximas tracks usam a lista do Rumo em ${FASE[f].nome}. Esta track não muda.`,
      confirmar: 'Voltar ao padrão',
    });
    if (sim) apagarModelo(f);
  }

  async function reabrir(f: Fase) {
    if (!track) return;
    const sim = await confirmar({
      titulo: `Reabrir ${FASE[f].nome}?`,
      mensagem: 'A track volta para esta entrega. O que você já fez nas outras continua feito.',
      confirmar: 'Reabrir',
    });
    if (sim) reabrirEntrega(track.id, f);
  }

  function salvar(f: Fase) {
    if (!track) return;
    adicionarTarefa(track.id, f, texto);
    setTexto('');
    setAdicionando(false);
  }

  return (
    <Tela>
      <Topo titulo="Trilha" apoio={track.nome} aoVoltar={voltarOuHoje} />
      {FASES.map((f) => {
        const daFase = tarefas.filter((t) => t.fase === f && (t.escolhida));
        const feitas = daFase.filter((t) => t.feita).length;
        const atual = f === fase;
        const aberta = atual || abertas.has(f);
        const nota = notas.find((n) => n.fase === f)?.texto ?? '';
        const situacao = atual ? 'agora' : FASES.indexOf(f) < FASES.indexOf(fase ?? 'lancamento') || fase === null ? 'feita' : 'depois';
        const alternar = () =>
          setAbertas((a) => {
            const n = new Set(a);
            if (n.has(f)) n.delete(f);
            else n.add(f);
            return n;
          });
        return (
          <View key={f} style={{ gap: espaco.s }}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: aberta }}
              accessibilityHint={atual ? undefined : 'Abre só para ver'}
              disabled={atual}
              onPress={alternar}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4, minHeight: 44 }}
            >
              <Numero aceso={atual}>{situacao === 'feita' ? <Simbolo name="checkmark" size={15} tintColor={c.destaque} weight="semibold" /> : FASE[f].numero}</Numero>
              <Text style={[tipo.corpoForte, { color: situacao === 'depois' ? c.apoio : c.texto, flex: 1 }]}>
                {FASE[f].nome} <Text style={[tipo.nota, { color: c.apoio }]}>{FASE[f].etapa}</Text>
                {atual ? <Text style={[tipo.nota, { color: c.destaque, fontWeight: '600' }]}> agora</Text> : null}
              </Text>
              <Text style={[tipo.mono, { color: c.apoio }]}>
                {feitas}/{daFase.length}
              </Text>
              {!atual ? <Simbolo name={aberta ? 'chevron.up' : 'chevron.down'} size={15} tintColor={c.apoio} /> : null}
            </Pressable>
            {aberta ? (
              <Grupo>
                {!atual ? (
                  <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: 20, paddingTop: 10 }]}>
                    {situacao === 'feita' ? 'Entrega feita.' : 'Só para ver: edite quando a track chegar aqui.'}
                  </Text>
                ) : null}
                {daFase.map((t, i) => (
                  <View key={t.id}>
                    {i > 0 ? <Separador /> : null}
                    <LinhaTarefa
                      texto={t.texto}
                      detalhe={t.secao ?? t.grupo}
                      feita={t.feita}
                      somenteLeitura={!atual}
                      aoMarcar={() => alternarFeita(t.id)}
                      direita={
                        atual && t.baseId === null ? (
                          <Pressable accessibilityRole="button" accessibilityLabel={`Apagar ${t.texto}`} hitSlop={10} onPress={() => apagarTarefaPropria(t.id)}>
                            <Simbolo name="xmark" size={14} tintColor={c.apoio} />
                          </Pressable>
                        ) : undefined
                      }
                    />
                  </View>
                ))}
                {atual ? (
                  <>
                    <Separador />
                    {adicionando ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: espaco.m }}>
                        <Campo
                          value={texto}
                          onChangeText={setTexto}
                          autoFocus
                          maxLength={110}
                          returnKeyType="done"
                          onSubmitEditing={() => salvar(f)}
                          placeholder="Verbo + alvo: ex. gravar o vocal do BREAK"
                          accessibilityLabel={`Nova tarefa em ${FASE[f].nome}`}
                          style={{ flex: 1, minWidth: 0 }}
                        />
                        <Botao tipo="texto" onPress={() => salvar(f)}>
                          Salvar
                        </Botao>
                      </View>
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                          setTexto('');
                          setAdicionando(true);
                        }}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 20 }}
                      >
                        <Simbolo name="plus" size={15} tintColor={c.apoio} />
                        <Text style={[tipo.subtitulo, { color: c.apoio }]}>Adicionar tarefa</Text>
                      </Pressable>
                    )}
                    <Separador />
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12, paddingVertical: 12, paddingHorizontal: 20 }}>
                      <Pressable accessibilityRole="button" onPress={() => guardarModelo(f)} style={{ minHeight: 44, justifyContent: 'center' }}>
                        <Text style={[tipo.botao, { color: c.destaque }]}>
                          {comModelo.some((m) => m.fase === f) ? 'Atualizar meu modelo' : 'Salvar como meu modelo'}
                        </Text>
                      </Pressable>
                      {comModelo.some((m) => m.fase === f) ? (
                        <Pressable accessibilityRole="button" onPress={() => voltarAoPadrao(f)} style={{ minHeight: 44, justifyContent: 'center' }}>
                          <Text style={[tipo.nota, { color: c.apoio }]}>Usar o padrão do Rumo</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  </>
                ) : null}
                {situacao === 'feita' && track.terminadaEm === null ? (
                  <View style={{ alignItems: 'flex-start', paddingHorizontal: 6 }}>
                    <Botao tipo="texto" onPress={() => reabrir(f)}>
                      Reabrir esta entrega
                    </Botao>
                  </View>
                ) : null}
                <Separador />
                <Observacao key={`${f}-${nota}`} fase={f} texto={nota} editavel={atual} aoSalvar={(t) => salvarNota(track.id, f, t)} />
              </Grupo>
            ) : null}
          </View>
        );
      })}
    </Tela>
  );
}

// O que está difícil nesta fase. Salva ao sair do campo.
function Observacao({ fase, texto, editavel, aoSalvar }: { fase: Fase; texto: string; editavel: boolean; aoSalvar: (t: string) => void }) {
  const c = useCores();
  const [valor, setValor] = useState(texto);
  if (!editavel) {
    return texto ? (
      <View style={{ padding: 20, gap: 4 }}>
        <Text style={[tipo.secao, { color: c.apoio }]}>Dificuldades</Text>
        <Text style={[tipo.subtitulo, { color: c.texto }]}>{texto}</Text>
      </View>
    ) : null;
  }
  return (
    <View style={{ padding: 20, gap: 6 }}>
      <Text style={[tipo.secao, { color: c.apoio }]}>Dificuldades desta entrega</Text>
      <Campo
        value={valor}
        onChangeText={setValor}
        onBlur={() => valor !== texto && aoSalvar(valor)}
        multiline
        maxLength={600}
        placeholder="O que está travando? Ex.: não sei quando o baixo entra no GROOVE"
        accessibilityLabel={`Dificuldades em ${FASE[fase].nome}`}
      />
      <Text style={[tipo.nota, { color: c.apoio }]}>Salva sozinho quando você sai do campo.</Text>
    </View>
  );
}
