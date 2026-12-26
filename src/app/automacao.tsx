import { Text } from 'react-native';

import { AUTOMACOES } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { alternarAutomacao, consultaExtras } from '@/features/extras';
import { useTrackAtiva } from '@/features/useTrackAtiva';
import { Tela } from '@/ui/componentes';
import { Marca, Topo } from '@/ui/estudio';
import { Sanfona, type LinhaDaSanfona } from '@/ui/Sanfona';
import { tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Cardápio de automação: consulta da entrega Movimento. Escolha 3, cada uma num parâmetro e
// numa seção. Marcar guarda quais já foram desenhadas nesta track.
export default function Automacao() {
  const c = useCores();
  const { track } = useTrackAtiva();
  const trackId = track?.id ?? '';
  const { data: feitas } = useAoVivo(consultaExtras(trackId, 'automacao'), [trackId]);
  if (!track) return null;
  const linhas: LinhaDaSanfona[] = AUTOMACOES.map((a) => ({
    id: a.id,
    esquerda: <Marca feita={feitas.some((f) => f.baseId === a.id)} rotulo={`${a.secao}: ${a.texto}`} aoMarcar={() => alternarAutomacao(trackId, a)} />,
    titulo: a.secao,
    apoio: a.texto,
    corpo: (
      <>
        <Text style={[tipo.subtitulo, { color: c.texto }]}>{a.texto}</Text>
        <Text style={[tipo.nota, { color: c.destaque }]}>{a.parametro}</Text>
        <Text style={[tipo.nota, { color: c.apoio }]}>Pronto quando: {a.prontoQuando}</Text>
      </>
    ),
  }));
  return (
    <Tela>
      <Topo titulo="Automações" apoio={feitas.length >= 3 ? 'Três desenhadas: pode seguir.' : `Escolha 3 e marque as que desenhar. Feitas: ${feitas.length}.`} aoVoltar={voltarOuHoje} />
      <Sanfona linhas={linhas} />
    </Tela>
  );
}
