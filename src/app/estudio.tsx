import { Text, View } from 'react-native';

import { PREPARO } from '@/base';
import { useAoVivo } from '@/data/aoVivo';
import { alternarPreparo, consultaPreparo } from '@/features/preparo';
import { Barra, Destaque, Fala, Grupo, Tela } from '@/ui/componentes';
import { LinhaTarefa, Separador, Topo } from '@/ui/estudio';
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
      <Topo titulo="Estúdio pronto" apoio={`${prontos} de ${total} · feito uma vez só`} aoVoltar={voltarOuHoje} />
      <Fala expressao={prontos === total ? 'feliz' : 'neutro'} valor={prontos / total}>
        {prontos === total ? (
          <>
            Estúdio pronto. <Destaque>Agora toda track começa tocando.</Destaque>
          </>
        ) : (
          <>
            Prepare uma vez e <Destaque>pare de decidir</Destaque> na hora de produzir.
          </>
        )}
      </Fala>
      <Barra porcento={Math.round((prontos / total) * 100)} />
      <Grupo>
        {PREPARO.map((p, i) => (
          <View key={p.id}>
            {i > 0 ? <Separador /> : null}
            <LinhaTarefa texto={p.texto} detalhe={p.detalhe} feita={feitos.some((f) => f.itemId === p.id)} cor={c.acao} aoMarcar={() => alternarPreparo(p.id)} />
          </View>
        ))}
      </Grupo>
      <Text style={[tipo.nota, { color: c.apoio, paddingHorizontal: 4 }]}>Pode fazer aos poucos, fora da contagem das tracks. Cada item feito vale para todas.</Text>
    </Tela>
  );
}
