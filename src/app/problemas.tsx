import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useAoVivo } from '@/data/aoVivo';
import { adicionarProblema, alternarProblema, apagarProblema, consultaExtras, LIMITE_PROBLEMAS } from '@/features/extras';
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
  const cheio = problemas.length >= LIMITE_PROBLEMAS;

  function adicionar() {
    adicionarProblema(trackId, texto);
    setTexto('');
  }

  return (
    <Tela>
      <Topo titulo="Problemas da v0.1" apoio="Anote ao ouvir, com o minuto. Corrija só no Pré-mix." aoVoltar={voltarOuHoje} />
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
      {cheio ? (
        <Text style={[tipo.subtitulo, { color: c.apoio, paddingHorizontal: espaco.xs }]}>Três bastam. O que não couber aqui fica para a próxima track.</Text>
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.s }}>
          <Campo
            value={texto}
            onChangeText={setTexto}
            maxLength={110}
            returnKeyType="done"
            onSubmitEditing={adicionar}
            placeholder="Ex.: 1:32, hook alto demais"
            accessibilityLabel="Novo problema, com o minuto"
            style={{ flex: 1, minWidth: 0 }}
          />
          <Botao tipo="texto" onPress={adicionar} desabilitado={!texto.trim()}>
            Anotar
          </Botao>
        </View>
      )}
    </Tela>
  );
}
