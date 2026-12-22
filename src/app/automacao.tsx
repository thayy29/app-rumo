import { Text, View } from 'react-native';

import { AUTOMACOES, ESTILO, FASE } from '@/base';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Cartao, Destaque, Grupo, Secao, Tela } from '@/ui/componentes';
import { Separador, Topo } from '@/ui/estudio';
import { tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Cardápio de automação: consulta da entrega Movimento. Escolha 3, cada uma num parâmetro e
// numa seção. Não é checklist: a entrega já diz quando está pronta.
export default function Automacao() {
  const c = useCores();
  const { track } = useTrackAtiva();
  const secoes = [...new Set(AUTOMACOES.map((a) => a.secao))];
  const dica = track ? FASE.movimento.dicas[track.estilo] : undefined;

  return (
    <Tela>
      <Topo titulo="Automações" apoio="Escolha 3 para esta track" aoVoltar={voltarOuHoje} />
      <Cartao estilo={{ gap: 6 }}>
        <Text style={[tipo.subtitulo, { color: c.texto }]}>
          Antes: dois returns (A reverb, B delay) e um Auto Filter nos grupos que vão se mexer. Desenhe as curvas com a tecla B.
        </Text>
        {dica && track ? (
          <Text style={[tipo.nota, { color: c.apoio }]}>
            <Destaque>{ESTILO[track.estilo].nome}: </Destaque>
            {dica}
          </Text>
        ) : null}
      </Cartao>
      {secoes.map((s) => (
        <Secao key={s} titulo={s}>
          <Grupo>
            {AUTOMACOES.filter((a) => a.secao === s).map((a, i) => (
              <View key={a.id}>
                {i > 0 ? <Separador /> : null}
                <View style={{ paddingVertical: 12, paddingHorizontal: 20, gap: 2 }}>
                  <Text style={[tipo.subtitulo, { color: c.texto }]}>{a.texto}</Text>
                  <Text style={[tipo.nota, { color: c.destaque }]}>{a.parametro}</Text>
                  <Text style={[tipo.nota, { color: c.apoio }]}>Pronto quando: {a.prontoQuando}</Text>
                </View>
              </View>
            ))}
          </Grupo>
        </Secao>
      ))}
    </Tela>
  );
}
