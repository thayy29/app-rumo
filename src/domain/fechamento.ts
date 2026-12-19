import { FASES, type Fase } from '@/base';

// O que o fechamento de um bloco faz com a tarefa. O dia difícil (versão feia) conta como
// dia feito, mas não conclui a tarefa: só tira um pedaço dela. O resto fica para a próxima
// sessão, que pode ser um bloco completo ou mais um dia difícil.

export type ModoBloco = 'completo' | 'feia' | 'retomada';
export type Resposta = 'terminei' | 'continua';

export const MARCA_DIA_DIFICIL = 'Dia difícil feito: ';

export type Efeito = {
  concluir: boolean;
  // undefined: não mexe; null: apaga; texto: grava.
  ondeParei?: string | null;
};

export function efeitoNaTarefa(e: { modo: ModoBloco; resposta: Resposta; nota: string; versaoFeia: string | null }): Efeito {
  if (e.modo === 'completo' && e.resposta === 'terminei') return { concluir: true, ondeParei: null };
  if (e.modo === 'feia' && e.resposta === 'terminei') {
    return { concluir: false, ondeParei: e.nota || `${MARCA_DIA_DIFICIL}${e.versaoFeia ?? 'a versão curta'}` };
  }
  return e.nota ? { concluir: false, ondeParei: e.nota } : { concluir: false };
}

// O que fazer num dia difícil. Se a tarefa já andou (dia difícil anterior ou bloco
// interrompido), o dia difícil segue dali, em vez de repetir a mesma versão feia.
export function passoDoDiaDificil(t: { texto: string; versaoFeia: string | null; ondeParei: string | null }): string {
  if (t.ondeParei) return 'O próximo pedaço, a partir de onde você parou';
  return t.versaoFeia ?? t.texto;
}

// Reparo dos dados gravados antes da correção: tarefas concluídas por um dia difícil
// voltam a ficar abertas, e a track volta para a fase da primeira delas.
type TarefaGravada = { id: string; fase: Fase; feitaEm: number | null; ondeParei: string | null; versaoFeia: string | null };
type BlocoGravado = { tarefaId: string | null; modo: ModoBloco; resposta: Resposta | null; encerradoEm: number | null };

export function reparoDiaDificil(
  tarefas: TarefaGravada[],
  blocos: BlocoGravado[],
  faseAtual: Fase,
): { reabrir: { id: string; ondeParei: string }[]; fase: Fase } {
  const reabrir = tarefas.filter(
    (t) =>
      t.feitaEm !== null &&
      blocos.some((b) => b.tarefaId === t.id && b.modo === 'feia' && b.resposta === 'terminei' && b.encerradoEm === t.feitaEm),
  );
  const fase = reabrir.reduce<Fase>((f, t) => (FASES.indexOf(t.fase) < FASES.indexOf(f) ? t.fase : f), faseAtual);
  return {
    reabrir: reabrir.map((t) => ({ id: t.id, ondeParei: t.ondeParei ?? `${MARCA_DIA_DIFICIL}${t.versaoFeia ?? 'a versão curta'}` })),
    fase,
  };
}
