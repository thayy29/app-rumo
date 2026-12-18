// Saudação da abertura pela hora local: madrugada conta como noite.
export function saudacao(hora: number): string {
  if (hora >= 5 && hora < 12) return 'Bom dia.';
  if (hora >= 12 && hora < 18) return 'Boa tarde.';
  return 'Boa noite.';
}
