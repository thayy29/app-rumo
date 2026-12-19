import { efeitoNaTarefa, MARCA_DIA_DIFICIL, passoDoDiaDificil, reparoDiaDificil } from '../fechamento';

const riser = 'Um riser antes do drop e exportar a v0.1 como está';

describe('fechamento do bloco', () => {
  it('bloco completo com "terminei" conclui a tarefa', () => {
    expect(efeitoNaTarefa({ modo: 'completo', resposta: 'terminei', nota: '', versaoFeia: riser })).toEqual({ concluir: true, ondeParei: null });
  });

  it('dia difícil com "terminei" não conclui a tarefa: só desconta o pedaço feito', () => {
    const e = efeitoNaTarefa({ modo: 'feia', resposta: 'terminei', nota: '', versaoFeia: riser });
    expect(e.concluir).toBe(false);
    expect(e.ondeParei).toBe(`${MARCA_DIA_DIFICIL}${riser}`);
  });

  it('retomada nunca conclui a tarefa', () => {
    expect(efeitoNaTarefa({ modo: 'retomada', resposta: 'terminei', nota: '', versaoFeia: null }).concluir).toBe(false);
  });

  it('"ainda não terminei" guarda onde parou', () => {
    expect(efeitoNaTarefa({ modo: 'completo', resposta: 'continua', nota: 'drop 2', versaoFeia: null })).toEqual({ concluir: false, ondeParei: 'drop 2' });
  });
});

describe('passo do dia difícil', () => {
  it('na primeira vez, é a versão feia', () => {
    expect(passoDoDiaDificil({ texto: 'Dar movimento', versaoFeia: riser, ondeParei: null })).toBe(riser);
  });

  it('depois de um dia difícil, segue de onde parou em vez de repetir', () => {
    expect(passoDoDiaDificil({ texto: 'Dar movimento', versaoFeia: riser, ondeParei: `${MARCA_DIA_DIFICIL}${riser}` })).not.toBe(riser);
  });
});

describe('reparo dos dias difíceis gravados antes da correção', () => {
  const tarefas = [
    { id: 'mov', fase: 'movimento' as const, feitaEm: 100, ondeParei: null, versaoFeia: riser },
    { id: 'arr', fase: 'esqueleto' as const, feitaEm: 50, ondeParei: null, versaoFeia: 'Só INTRO' },
    { id: 'pre', fase: 'premix' as const, feitaEm: null, ondeParei: null, versaoFeia: null },
  ];

  it('reabre a tarefa concluída por um dia difícil e volta a track para a fase dela', () => {
    const blocos = [
      { tarefaId: 'mov', modo: 'feia' as const, resposta: 'terminei' as const, encerradoEm: 100 },
      { tarefaId: 'arr', modo: 'completo' as const, resposta: 'terminei' as const, encerradoEm: 50 },
    ];
    const r = reparoDiaDificil(tarefas, blocos, 'premix');
    expect(r.reabrir.map((t) => t.id)).toEqual(['mov']);
    expect(r.reabrir[0]?.ondeParei).toBe(`${MARCA_DIA_DIFICIL}${riser}`);
    expect(r.fase).toBe('movimento');
  });

  it('não mexe quando a tarefa foi concluída por um bloco completo depois', () => {
    const blocos = [
      { tarefaId: 'mov', modo: 'feia' as const, resposta: 'terminei' as const, encerradoEm: 90 },
      { tarefaId: 'mov', modo: 'completo' as const, resposta: 'terminei' as const, encerradoEm: 100 },
    ];
    const r = reparoDiaDificil(tarefas, blocos, 'premix');
    expect(r.reabrir).toEqual([]);
    expect(r.fase).toBe('premix');
  });
});
