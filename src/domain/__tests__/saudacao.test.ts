import { saudacao } from '../saudacao';

describe('saudacao', () => {
  it('cumprimenta pela hora local', () => {
    expect(saudacao(5)).toBe('Bom dia.');
    expect(saudacao(11)).toBe('Bom dia.');
    expect(saudacao(12)).toBe('Boa tarde.');
    expect(saudacao(17)).toBe('Boa tarde.');
    expect(saudacao(18)).toBe('Boa noite.');
  });

  it('trata a madrugada como noite', () => {
    expect(saudacao(0)).toBe('Boa noite.');
    expect(saudacao(4)).toBe('Boa noite.');
  });
});
