import Storage from 'expo-sqlite/kv-store';

export type TemaGuardado = 'light' | 'dark' | null;

// A escolha de tema mora fora do banco das tracks: é preferência do aparelho, não dado da música.
export function lerTema(): TemaGuardado {
  const v = Storage.getItemSync('tema');
  return v === 'light' || v === 'dark' ? v : null;
}

export function guardarTema(tema: TemaGuardado): void {
  if (tema) Storage.setItemSync('tema', tema);
  else Storage.removeItemSync('tema');
}

// Na web, pinta também a página em volta do app. No aparelho não há o que pintar.
export function aplicarNaPagina(_tema: 'light' | 'dark', _fundo: string): void {}
