import { Text } from 'react-native';

import { PREPARO } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { alternarPreparo, consultaPreparo } from '@/features/preparo';
import { Barra, Tela } from '@/ui/componentes';
import { Marca, Topo } from '@/ui/estudio';
import { Sanfona } from '@/ui/Sanfona';
import { tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Estúdio pronto: o preparo feito uma vez só. Decisão tomada antes é decisão que não cansa
// na hora de produzir: o template abre pronto e os kits já estão escolhidos.
export default function Estudio() {
  const c = useCores();
  const { data: feitos } = useAoVivo(consultaPreparo());
  const total = PREPARO.length;
  const prontos = PREPARO.filter((p) => feitos.some((f) => f.itemId === p.id)).length;

  return (
    <Tela>
      <Topo titulo="Estúdio pronto" apoio={`${prontos} de ${total} · toque para ver como`} aoVoltar={voltarOuHoje} />
      <Barra porcento={Math.round((prontos / total) * 100)} />
      <Sanfona
        linhas={PREPARO.map((p) => {
          const feito = feitos.some((f) => f.itemId === p.id);
          return { id: p.id, titulo: p.texto, esquerda: <Marca feita={feito} rotulo={p.texto} aoMarcar={() => alternarPreparo(p.id)} />, corpo: <Text style={[tipo.subtitulo, { color: c.apoio }]}>{p.detalhe}</Text> };
        })}
      />
      <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: 4 }]}>Faça aos poucos. Cada item vale para todas as tracks.</Text>
    </Tela>
  );
}
