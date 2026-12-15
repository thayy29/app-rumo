import { AUTOMACOES, ESTILO, ESTILOS, FASE, FASES, MAPA_STREAMING, PREPARO, RECURSO, SECAO, SECOES, SINTOMAS, TAREFAS } from '@/base';

// Teste de conteúdo (ADR-016): a base é dado, e dado errado quebra o método sem erro de tipo.
describe('Método Rumo: 10 entregas', () => {
  it('são 10, numeradas e na ordem', () => {
    expect(FASES).toHaveLength(10);
    FASES.forEach((f, i) => expect(FASE[f].numero).toBe(i + 1));
  });

  it('toda entrega tem de 3 a 5 passos, limite, entrega, explicação e passo de volta', () => {
    FASES.forEach((f) => {
      const e = FASE[f];
      expect(e.passos.length).toBeGreaterThanOrEqual(3);
      expect(e.passos.length).toBeLessThanOrEqual(5);
      [e.limite, e.entrega, e.retomada].forEach((t) => expect(t.trim()).not.toBe(''));
      expect(e.explicacao.length).toBeGreaterThan(40);
      e.recursos.forEach((r) => expect(RECURSO[r]).toBeDefined());
    });
  });

  it('a linha de chegada é o SoundCloud, com mix e master antes', () => {
    expect(FASES.slice(-2)).toEqual(['master', 'lancamento']);
    expect(FASE.lancamento.entrega).toMatch(/SoundCloud/);
    expect(FASE.premix.limite).toMatch(/congelado/);
  });

  it('tem uma tarefa por entrega, com ids únicos e campos preenchidos', () => {
    expect(TAREFAS.map((t) => t.fase)).toEqual([...FASES]);
    expect(new Set(TAREFAS.map((t) => t.id)).size).toBe(TAREFAS.length);
    TAREFAS.forEach((t) => {
      expect(t.id.startsWith(`${t.fase}.`)).toBe(true);
      [t.texto, t.prontoQuando, t.versaoFeia].forEach((x) => expect(x.trim()).not.toBe(''));
      expect(t.texto.length).toBeLessThanOrEqual(110);
    });
  });

  it('tem consulta para travar, preparar o estúdio e automatizar', () => {
    expect(SINTOMAS.length).toBeGreaterThanOrEqual(8);
    expect(PREPARO.length).toBeGreaterThanOrEqual(5);
    expect(AUTOMACOES.length).toBeGreaterThanOrEqual(6);
  });

  it('explica todas as seções e os mapas usam blocos de 4 compassos', () => {
    SECOES.forEach((s) => {
      expect(SECAO[s].papel.trim()).not.toBe('');
      expect(MAPA_STREAMING[s] % 4).toBe(0);
    });
    ESTILOS.forEach((e) => {
      const { bpm, mapa } = ESTILO[e];
      expect(bpm.min).toBeLessThanOrEqual(bpm.padrao);
      expect(bpm.padrao).toBeLessThanOrEqual(bpm.max);
      SECOES.forEach((s) => expect(mapa[s] % 8).toBe(0));
    });
  });
});
