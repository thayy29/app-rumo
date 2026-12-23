import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useAoVivo } from '@/data/aoVivo';
import { LIMITE_EM_ANDAMENTO, separarTracks } from '@/domain/tracks';
import { guardarTrack, retomarTrack } from '@/features/guardar';
import { consultaTodasAsTracks } from '@/features/track';
import { Botao, Tela } from '@/ui/componentes';
import { EscolhaParaGuardar } from '@/ui/EscolhaParaGuardar';
import { Topo } from '@/ui/estudio';
import { voltarOuHoje } from '@/ui/voltar';

// Retomar uma track guardada com as três vagas ocupadas: uma sai, a outra entra.
export default function Guardar() {
  const { retomar } = useLocalSearchParams<{ retomar?: string }>();
  const { data: tracks } = useAoVivo(consultaTodasAsTracks());
  const [escolhida, setEscolhida] = useState<string | null>(null);

  if (!retomar) return <Redirect href="/tracks" />;
  const nome = tracks.find((t) => t.id === retomar)?.nome ?? '';

  async function trocar() {
    if (!escolhida || !retomar) return;
    await guardarTrack(escolhida);
    retomarTrack(retomar);
    if (router.canDismiss()) router.dismissAll();
    router.replace('/hoje');
  }

  return (
    <Tela
      rodape={
        <Botao onPress={trocar} desabilitado={!escolhida}>
          {escolhida ? `Guardar e retomar ${nome}` : 'Escolha uma para guardar'}
        </Botao>
      }
    >
      <Topo titulo="Qual fica guardada?" apoio={`Cabem ${LIMITE_EM_ANDAMENTO} tracks em andamento.`} aoVoltar={voltarOuHoje} />
      <EscolhaParaGuardar tracks={separarTracks(tracks).emAndamento} valor={escolhida} aoEscolher={setEscolhida} />
    </Tela>
  );
}
