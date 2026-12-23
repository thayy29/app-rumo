import { eq } from 'drizzle-orm';

import { db, schema } from '@/data/db';
import { blocoAberto, fecharBloco } from '@/features/bloco';

const { track } = schema;

// Guarda uma track para abrir vaga. Entrega, notas e onde parou ficam como estão.
export async function guardarTrack(trackId: string): Promise<void> {
  if (blocoAberto()?.trackId === trackId) await fecharBloco({ resposta: 'continua' });
  db.update(track).set({ arquivadaEm: Date.now() }).where(eq(track.id, trackId)).run();
}

// Tira do guardado e abre no Hoje.
export function retomarTrack(trackId: string): void {
  db.update(track).set({ arquivadaEm: null, escolhidaEm: Date.now() }).where(eq(track.id, trackId)).run();
}
