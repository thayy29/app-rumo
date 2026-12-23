import { eq } from 'drizzle-orm';

import { db, schema } from '@/data/db';
import { blocoAberto, descartarBloco, fecharBloco } from '@/features/bloco';

const { bloco, notaDaFase, tarefa, track } = schema;

// Guarda uma track para abrir vaga. Entrega, notas e onde parou ficam como estão.
export async function guardarTrack(trackId: string): Promise<void> {
  if (blocoAberto()?.trackId === trackId) await fecharBloco({ resposta: 'continua' });
  db.update(track).set({ arquivadaEm: Date.now() }).where(eq(track.id, trackId)).run();
}

// Tira do guardado e abre no Hoje.
export function retomarTrack(trackId: string): void {
  db.update(track).set({ arquivadaEm: null, escolhidaEm: Date.now() }).where(eq(track.id, trackId)).run();
}

// Apaga de vez a track e tudo dela. Quem chama pede confirmação antes.
export async function apagarTrack(trackId: string): Promise<void> {
  if (blocoAberto()?.trackId === trackId) await descartarBloco();
  db.transaction((tx) => {
    tx.delete(bloco).where(eq(bloco.trackId, trackId)).run();
    tx.delete(notaDaFase).where(eq(notaDaFase.trackId, trackId)).run();
    tx.delete(tarefa).where(eq(tarefa.trackId, trackId)).run();
    tx.delete(track).where(eq(track.id, trackId)).run();
  });
}
