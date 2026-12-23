import { Redirect } from 'expo-router';

import { blocoAberto } from '@/features/bloco';
import { existeTrack, rotaSemTrackAberta, trackAberta } from '@/features/track';

// Toda abertura decide a primeira tela (FR-004): bloco aberto na track escolhida → Foco
// (mesmo que o tempo tenha acabado com o app fechado); sem track → Início; com track → Boas-vindas, que leva ao Hoje.
export default function Entrada() {
  const bloco = blocoAberto();
  if (bloco && bloco.trackId === trackAberta()?.id) return <Redirect href="/foco" />;
  return <Redirect href={existeTrack() ? '/boas-vindas' : rotaSemTrackAberta()} />;
}
