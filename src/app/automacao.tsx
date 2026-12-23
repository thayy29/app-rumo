import { Text } from 'react-native';

import { AUTOMACOES } from '@/base';
import { Tela } from '@/ui/componentes';
import { Topo } from '@/ui/estudio';
import { Sanfona, type LinhaDaSanfona } from '@/ui/Sanfona';
import { tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Cardápio de automação: consulta da entrega Movimento. Escolha 3, cada uma num parâmetro e
// numa seção. Não é checklist: a entrega já diz quando está pronta.
export default function Automacao() {
  const c = useCores();
  const linhas: LinhaDaSanfona[] = AUTOMACOES.map((a) => ({
    id: a.id,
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
      <Topo titulo="Automações" apoio="Escolha 3. Desenhe com a tecla B." aoVoltar={voltarOuHoje} />
      <Sanfona linhas={linhas} />
    </Tela>
  );
}
