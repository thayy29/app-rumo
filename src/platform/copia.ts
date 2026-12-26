// Cópia do progresso: só na web, onde os dados dependem do navegador. Ver copia.web.ts.
export const TEM_COPIA = false;
export type CopiaAutomatica = { chave: string; quando: string; tracks: string; texto: string };
export async function copiasAutomaticas(): Promise<CopiaAutomatica[]> {
  return [];
}
export async function salvarCopia(): Promise<boolean> {
  return false;
}
export async function escolherCopia(): Promise<string | null> {
  return null;
}
export async function restaurarCopia(_texto: string): Promise<'ok' | 'invalida' | 'mais-nova'> {
  return 'invalida';
}
