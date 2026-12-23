import { FASES, TAREFAS } from '@/base';
import { faseVigente, montarTrilha, podeReabrir, precisaRetomada, progresso, proximaTarefa, trilhaComModelos } from '@/domain/trilha';

const comoEstado = (estilo: 'house' | 'deep' | 'garage') => montarTrilha(estilo).map((t) => ({ ...t, feita: false }));

describe('montarTrilha', () => {
  it('copia uma tarefa por entrega, na ordem', () => {
    const t = montarTrilha('deep');
    expect(t.map((x) => x.ordem)).toEqual(t.map((_, i) => i));
    expect(t.map((x) => x.fase)).toEqual([...FASES]);
    expect(t.length).toBe(TAREFAS.length);
    expect(t.every((x) => x.escolhida)).toBe(true);
  });
});

describe('andamento da trilha', () => {
  it('a próxima tarefa é a da entrega atual', () => {
    const t = comoEstado('house');
    expect(proximaTarefa(t, 'groove')?.id).toBe('groove.loop');
    t[0]!.feita = true;
    expect(proximaTarefa(t, 'groove')).toBeUndefined();
  });

  it('avança de entrega em entrega e termina em null', () => {
    const t = comoEstado('house');
    t[0]!.feita = true;
    expect(faseVigente(t, 'groove')).toBe('drop');
    t.forEach((x) => (x.feita = true));
    expect(faseVigente(t, 'groove')).toBeNull();
    expect(progresso(t, 'groove')).toBe(1);
  });

  it('o progresso começa em zero e cresce a cada entrega', () => {
    const t = comoEstado('garage');
    expect(progresso(t, 'groove')).toBe(0);
    t[0]!.feita = true;
    expect(progresso(t, 'groove')).toBeCloseTo(0.1);
  });
});

describe('reabrir uma entrega', () => {
  it('só vale para as que já passaram', () => {
    expect(podeReabrir('groove', 'drop')).toBe(true);
    expect(podeReabrir('drop', 'drop')).toBe(false);
    expect(podeReabrir('master', 'drop')).toBe(false);
    expect(podeReabrir('lancamento', null)).toBe(true);
  });

  it('refeita, a track volta para onde estava', () => {
    const t = comoEstado('house').map((x, i) => ({ ...x, feita: i < 3 }));
    expect(faseVigente(t, 'groove')).toBe('movimento');
    t[0]!.feita = false;
    expect(faseVigente(t, 'groove')).toBe('groove');
    t[0]!.feita = true;
    expect(faseVigente(t, 'groove')).toBe('movimento');
  });
});

describe('precisaRetomada', () => {
  const dia = 86_400_000;
  it('aparece com 3 dias ou mais sem bloco', () => {
    expect(precisaRetomada(null, 10 * dia)).toBe(false);
    expect(precisaRetomada(0, 2 * dia)).toBe(false);
    expect(precisaRetomada(0, 3 * dia)).toBe(true);
  });
});

describe('trilhaComModelos', () => {
  const meu = { fase: 'drop' as const, tipo: 'tarefa' as const, baseId: null, prontoQuando: null, versaoFeia: null, grupo: null, secao: null, parametro: null };
  it('troca só a entrega que tem modelo e mantém a ordem', () => {
    const t = trilhaComModelos('house', [
      { ...meu, texto: 'Meu hook primeiro' },
      { ...meu, texto: 'Minha progressão depois' },
    ]);
    expect(t.filter((x) => x.fase === 'drop').map((x) => x.texto)).toEqual(['Meu hook primeiro', 'Minha progressão depois']);
    expect(t.filter((x) => x.fase === 'groove').length).toBe(1);
    expect(t.map((x) => x.ordem)).toEqual(t.map((_, i) => i));
  });

  it('sem modelo, é a trilha da base', () => {
    expect(trilhaComModelos('deep', []).map((x) => x.baseId)).toEqual(montarTrilha('deep').map((x) => x.id));
  });
});
