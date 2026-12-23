import { Text } from 'react-native';

import { SINTOMAS } from '@/base';
import { Tela } from '@/ui/componentes';
import { Topo } from '@/ui/estudio';
import { Sanfona } from '@/ui/Sanfona';
import { tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Travei: o sintoma e a ação pronta, para o momento em que se desiste. Sem julgamento.
export default function Travei() {
  const c = useCores();
  return (
    <Tela>
      <Topo titulo="Travei" apoio="Toque no que mais parece com agora." aoVoltar={voltarOuHoje} />
      <Sanfona linhas={SINTOMAS.map((s) => ({ id: s.sintoma, titulo: s.sintoma, corpo: <Text style={[tipo.corpoForte, { color: c.destaque }]}>{s.acao}</Text> }))} />
    </Tela>
  );
}
