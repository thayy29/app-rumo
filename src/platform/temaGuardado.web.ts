export type TemaGuardado = 'light' | 'dark' | null;

// Mesma chave do documento da marca ("tema"): os apps th no mesmo endereço seguem a mesma escolha.
export function lerTema(): TemaGuardado {
  try {
    const v = globalThis.localStorage?.getItem('tema');
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

export function guardarTema(tema: TemaGuardado): void {
  try {
    if (tema) globalThis.localStorage?.setItem('tema', tema);
    else globalThis.localStorage?.removeItem('tema');
  } catch {
    // armazenamento bloqueado: a escolha vale até fechar
  }
}

// Fundo da página, contorno de foco (public/index.html) e barra do navegador seguem o tema.
export function aplicarNaPagina(tema: 'light' | 'dark', fundo: string): void {
  document.documentElement.dataset.theme = tema;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', fundo);
}
