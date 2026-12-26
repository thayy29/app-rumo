import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useAoVivo } from '@/data/aoVivo';
import { adicionarProblemas, alternarProblema, apagarProblema, consultaExtras } from '@/features/extras';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Botao, Campo, Grupo, Tela } from '@/ui/componentes';
import { LinhaTarefa, Separador, Topo } from '@/ui/estudio';
import { Simbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Problemas da v0.1: anotados ao ouvir a música inteira (Movimento) e riscados ao corrigir
// (Pré-mix). A mesma lista nas duas entregas, para nada se perder no caminho.
export default function Problemas() {
  const c = useCores();
  const { track } = useTrackAtiva();
  const trackId = track?.id ?? '';
  const { data: problemas } = useAoVivo(consultaExtras(trackId, 'v0.1'), [trackId]);
  const [texto, setTexto] = useState('');
  if (!track) return null;
  const feitos = problemas.filter((p) => p.feitaEm !== null).length;

  function adicionar() {
    adicionarProblemas(trackId, texto);
    setTexto('');
  }

  return (
    <Tela>
      <Topo titulo="Problemas da v0.1" apoio={problemas.length > 0 ? `${feitos} de ${problemas.length} corrigidos. Comece pelo que mais incomoda.` : 'Anote ao ouvir, com o minuto. Corrija só no Pré-mix.'} aoVoltar={voltarOuHoje} />
      {problemas.length > 0 ? (
        <Grupo>
          {problemas.map((p, i) => (
            <View key={p.id}>
              {i > 0 ? <Separador /> : null}
              <LinhaTarefa
                texto={p.texto}
                feita={p.feitaEm !== null}
                aoMarcar={() => alternarProblema(p.id)}
                direita={
                  <Pressable accessibilityRole="button" accessibilityLabel={`Apagar ${p.texto}`} hitSlop={14} onPress={() => apagarProblema(p.id)}>
                    <Simbolo name="xmark" size={16} tintColor={c.apoio} />
                  </Pressable>
                }
              />
            </View>
          ))}
        </Grupo>
      ) : null}
      <View style={{ gap: espaco.s }}>
        <Campo
          value={texto}
          onChangeText={setTexto}
          multiline
          placeholder="Ex.: 1:32, hook alto demais"
          accessibilityLabel="Novo problema, com o minuto"
        />
        <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: espaco.xs }]}>Já anotou em outro lugar? Cole a lista: cada linha vira um problema.</Text>
        <Botao tipo="secundario" onPress={adicionar} desabilitado={!texto.trim()}>
          Anotar
        </Botao>
      </View>
    </Tela>
  );
}
