import { eq } from 'drizzle-orm';

import { db, schema } from '@/data/db';

// Estúdio pronto: marca e desmarca itens de preparo, feitos uma vez para todas as tracks.
const { preparo } = schema;

export function consultaPreparo() {
  return db.select().from(preparo);
}

export function alternarPreparo(itemId: string): void {
  const feito = db.select().from(preparo).where(eq(preparo.itemId, itemId)).get();
  if (feito) db.delete(preparo).where(eq(preparo.itemId, itemId)).run();
  else db.insert(preparo).values({ itemId, feitoEm: Date.now() }).run();
}
