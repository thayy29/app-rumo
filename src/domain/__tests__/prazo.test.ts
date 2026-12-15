import { diaDaTrack, prazoPassou } from '@/domain/prazo';

describe('prazo de 10 dias', () => {
  const dia = 86_400_000;
  it('conta o dia da criação como dia 1', () => {
    expect(diaDaTrack(0, 0)).toBe(1);
    expect(diaDaTrack(0, dia * 9.5)).toBe(10);
  });
  it('passa do prazo no dia 11', () => {
    expect(prazoPassou(0, dia * 9.9)).toBe(false);
    expect(prazoPassou(0, dia * 10)).toBe(true);
  });
});
