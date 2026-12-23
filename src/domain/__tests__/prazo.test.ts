import { diaDaTrack, prazoPassou } from '@/domain/prazo';

describe('prazo de 10 dias trabalhados', () => {
  const em = (dia: number, hora = 12) => new Date(2026, 11, dia, hora).getTime();
  it('começa no dia 1 e conta uma vez cada dia com bloco', () => {
    expect(diaDaTrack([], em(1))).toBe(1);
    expect(diaDaTrack([em(1, 9), em(1, 22)], em(1, 23))).toBe(1);
    expect(diaDaTrack([em(1), em(3)], em(3, 20))).toBe(2);
  });
  it('dias parados não contam', () => {
    expect(diaDaTrack([em(1)], em(30))).toBe(2);
    expect(prazoPassou([em(1)], em(30))).toBe(false);
  });
  it('passa do prazo no 11º dia de trabalho', () => {
    const dez = Array.from({ length: 10 }, (_, i) => em(i + 1));
    expect(prazoPassou(dez, em(10, 20))).toBe(false);
    expect(prazoPassou(dez, em(15))).toBe(true);
  });
});
