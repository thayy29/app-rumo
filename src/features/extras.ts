import { and, asc, eq } from 'drizzle-orm';

import type { Automacao } from '@/base';
import { db, schema } from '@/data/db';
import { novoId } from '@/platform/id';

// O que a pessoa junta no caminho e precisa reencontrar depois: as automações que já desenhou
// e os problemas anotados ao ouvir a v0.1. Moram na tabela de tarefas com escolhida = false:
// acompanham a track, mas não seguram a entrega.
const { tarefa } = schema;

export type GrupoExtra = 'automacao' | 'v0.1';
export const LIMITE_PROBLEMAS = 3;

export function consultaExtras(trackId: string, grupo: GrupoExtra) {
  return db
    .select()
    .from(tarefa)
    .where(and(eq(tarefa.trackId, trackId), eq(tarefa.grupo, grupo), eq(tarefa.escolhida, false)))
    .orderBy(asc(tarefa.ordem));
}

export function alternarAutomacao(trackId: string, a: Automacao): void {
  const marcada = consultaExtras(trackId, 'automacao')
    .all()
    .find((x) => x.baseId === a.id);
  if (marcada) {
    db.delete(tarefa).where(eq(tarefa.id, marcada.id)).run();
    return;
  }
  const agora = Date.now();
  db.insert(tarefa)
    .values({ id: novoId(), trackId, fase: 'movimento', ordem: agora, baseId: a.id, tipo: 'cardapio', texto: a.texto, grupo: 'automacao', secao: a.secao, escolhida: false, feitaEm: agora })
    .run();
}

// Anotados no Movimento, corrigidos no Pré-mix.
export function adicionarProblema(trackId: string, texto: string): void {
  const limpo = texto.replace(/\s+/g, ' ').trim().slice(0, 110);
  if (!limpo || consultaExtras(trackId, 'v0.1').all().length >= LIMITE_PROBLEMAS) return;
  db.insert(tarefa).values({ id: novoId(), trackId, fase: 'premix', ordem: Date.now(), tipo: 'cardapio', texto: limpo, grupo: 'v0.1', escolhida: false }).run();
}

export function alternarProblema(id: string): void {
  const t = db.select().from(tarefa).where(eq(tarefa.id, id)).get();
  if (t) db.update(tarefa).set({ feitaEm: t.feitaEm === null ? Date.now() : null }).where(eq(tarefa.id, id)).run();
}

export function apagarProblema(id: string): void {
  db.delete(tarefa).where(and(eq(tarefa.id, id), eq(tarefa.grupo, 'v0.1'))).run();
}
