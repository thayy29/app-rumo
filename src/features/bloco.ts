import { and, eq, isNull } from 'drizzle-orm';

import type { Fase } from '@/base';
import { db, schema } from '@/data/db';
import type { ModoBloco } from '@/data/schema';
import { efeitoNaTarefa, reparoDiaDificil } from '@/domain/fechamento';
import { limparOndeParei, pausar, restanteMs, retomar } from '@/domain/timer';
import { atualizarFase, faseDaTrack } from '@/features/track';
import { novoId } from '@/platform/id';
import { agendarFimDoBloco, cancelar } from '@/platform/notificacoes';

// Casos de uso do bloco de foco. Cada ação grava antes da tela mudar (ADR-002).

const { bloco, tarefa, track } = schema;

export const MINUTOS: Record<ModoBloco, number> = { completo: 25, feia: 10, retomada: 10 };

// Consulta ao vivo do bloco aberto (no máximo um por vez), com a tarefa.
export function consultaBlocoAberto() {
  return db
    .select({
      id: bloco.id,
      trackId: bloco.trackId,
      trackNome: track.nome,
      tarefaId: bloco.tarefaId,
      modo: bloco.modo,
      iniciadoEm: bloco.iniciadoEm,
      duracaoMs: bloco.duracaoMs,
      pausadoTotalMs: bloco.pausadoTotalMs,
      pausadoEm: bloco.pausadoEm,
      notificacaoId: bloco.notificacaoId,
      texto: tarefa.texto,
      fase: tarefa.fase,
      prontoQuando: tarefa.prontoQuando,
      versaoFeia: tarefa.versaoFeia,
      secao: tarefa.secao,
      parametro: tarefa.parametro,
      ondeParei: tarefa.ondeParei,
      baseId: tarefa.baseId,
      passo: tarefa.passo,
    })
    .from(bloco)
    .leftJoin(tarefa, eq(tarefa.id, bloco.tarefaId))
    .leftJoin(track, eq(track.id, bloco.trackId))
    .where(isNull(bloco.encerradoEm))
    .limit(1);
}

export function blocoAberto() {
  return db.select().from(bloco).where(isNull(bloco.encerradoEm)).get();
}

export async function iniciarBloco(entrada: { trackId: string; tarefaId: string; modo: ModoBloco }): Promise<void> {
  // Um bloco aberto por vez. Começar em outra track encerra o da primeira, que continua aberta
  // na mesma entrega: alternar é livre.
  const aberto = blocoAberto();
  if (aberto?.trackId === entrada.trackId) return;
  if (aberto) await fecharBloco({ resposta: 'continua' });
  const agora = Date.now();
  const duracaoMs = MINUTOS[entrada.modo] * 60_000;
  const id = novoId();
  db.insert(bloco).values({ id, ...entrada, iniciadoEm: agora, duracaoMs }).run();
  try {
    const notificacaoId = await agendarFimDoBloco(agora + duracaoMs);
    db.update(bloco).set({ notificacaoId }).where(and(eq(bloco.id, id), isNull(bloco.encerradoEm))).run();
  } catch {
    // Sem permissão de notificação o bloco segue normal; só não há aviso com o app fechado.
  }
}

export async function pausarOuRetomar(): Promise<void> {
  const b = blocoAberto();
  if (!b) return;
  const agora = Date.now();
  if (b.pausadoEm === null) {
    const p = pausar(b, agora);
    db.update(bloco).set({ pausadoEm: p.pausadoEm, notificacaoId: null }).where(eq(bloco.id, b.id)).run();
    await cancelar(b.notificacaoId).catch(() => undefined);
  } else {
    const r = retomar(b, agora);
    db.update(bloco).set({ pausadoEm: null, pausadoTotalMs: r.pausadoTotalMs }).where(eq(bloco.id, b.id)).run();
    try {
      const notificacaoId = await agendarFimDoBloco(agora + restanteMs(r, agora));
      db.update(bloco).set({ notificacaoId }).where(and(eq(bloco.id, b.id), isNull(bloco.encerradoEm))).run();
    } catch {
      // ver iniciarBloco
    }
  }
}

// Fecha o bloco. "Terminei" no bloco completo conclui a tarefa. No dia difícil (versão feia),
// o dia conta, mas a tarefa continua aberta com o pedaço feito anotado: o resto fica para a
// próxima sessão. Na retomada, "terminei" é o passo de volta. "Continua" guarda onde parou.
// Devolve a entrega que este bloco completou, ou null se a track continua na mesma.
export async function fecharBloco(entrada: { resposta: 'terminei' | 'continua'; ondeParei?: string }): Promise<Fase | null> {
  const b = blocoAberto();
  if (!b) return null;
  const agora = Date.now();
  const nota = limparOndeParei(entrada.ondeParei ?? '');
  db.transaction((tx) => {
    tx.update(bloco).set({ encerradoEm: agora, resposta: entrada.resposta }).where(eq(bloco.id, b.id)).run();
    if (!b.tarefaId) return;
    const t = tx.select({ versaoFeia: tarefa.versaoFeia }).from(tarefa).where(eq(tarefa.id, b.tarefaId)).get();
    const efeito = efeitoNaTarefa({ modo: b.modo, resposta: entrada.resposta, nota: nota ?? '', versaoFeia: t?.versaoFeia ?? null });
    if (efeito.concluir) {
      tx.update(tarefa).set({ feitaEm: agora, ondeParei: null }).where(eq(tarefa.id, b.tarefaId)).run();
    } else if (efeito.ondeParei !== undefined) {
      tx.update(tarefa).set({ ondeParei: efeito.ondeParei }).where(eq(tarefa.id, b.tarefaId)).run();
    }
  });
  const daTarefa = faseDaTarefa(b.tarefaId);
  if (b.trackId) atualizarFase(b.trackId);
  await cancelar(b.notificacaoId).catch(() => undefined);
  return daTarefa && b.trackId && faseDaTrack(b.trackId) !== daTarefa ? daTarefa : null;
}

function faseDaTarefa(tarefaId: string | null): Fase | null {
  if (!tarefaId) return null;
  return db.select({ fase: tarefa.fase }).from(tarefa).where(eq(tarefa.id, tarefaId)).get()?.fase ?? null;
}

// O passo que está na tela fica guardado: o próximo bloco abre nele, mesmo em outro dia.
export function guardarPasso(tarefaId: string, passo: number): void {
  db.update(tarefa).set({ passo }).where(eq(tarefa.id, tarefaId)).run();
}

// O tempo acabou no meio do trabalho: o bloco conta e outro começa, sem sair da tela.
export async function maisUmBloco(): Promise<void> {
  const b = blocoAberto();
  if (!b?.trackId || !b.tarefaId) return;
  await fecharBloco({ resposta: 'continua' });
  await iniciarBloco({ trackId: b.trackId, tarefaId: b.tarefaId, modo: 'completo' });
}

// Começou sem querer: sai do bloco sem contar nada.
export async function descartarBloco(): Promise<void> {
  const b = blocoAberto();
  if (!b) return;
  db.delete(bloco).where(eq(bloco.id, b.id)).run();
  await cancelar(b.notificacaoId).catch(() => undefined);
}

// Reparo dos dados de antes da correção: um dia difícil concluía a tarefa inteira e a track
// pulava de fase. Reabre essas tarefas e volta a track. Não faz nada quando não há o que reparar.
export function repararDiasDificeis(): void {
  const tracks = db.select({ id: track.id, faseAtual: track.faseAtual }).from(track).where(isNull(track.terminadaEm)).all();
  for (const tr of tracks) {
    const tarefas = db.select().from(tarefa).where(eq(tarefa.trackId, tr.id)).all();
    const blocos = db.select().from(bloco).where(eq(bloco.trackId, tr.id)).all();
    const { reabrir, fase } = reparoDiaDificil(tarefas, blocos, tr.faseAtual);
    if (reabrir.length === 0) continue;
    db.transaction((tx) => {
      reabrir.forEach((r) => tx.update(tarefa).set({ feitaEm: null, ondeParei: r.ondeParei }).where(eq(tarefa.id, r.id)).run());
      tx.update(track).set({ faseAtual: fase }).where(eq(track.id, tr.id)).run();
    });
    atualizarFase(tr.id);
  }
}
