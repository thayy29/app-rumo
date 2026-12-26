// Cópias automáticas do banco, num segundo lugar do navegador (IndexedDB), para nenhuma
// atualização, falha ou apagão do localStorage levar o progresso (ADR-022).
// 'atual' espelha cada gravação; as outras são o começo de cada dia de uso.
// Só entra aqui banco com track: um banco vazio nunca toma o lugar de uma cópia boa.
export type CopiaGuardada = { chave: string; em: number; tracks: string[]; banco: string };

const DIAS_GUARDADOS = 3;

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolver, rejeitar) => {
    const pedido = indexedDB.open('rumo.copias', 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore('copias', { keyPath: 'chave' });
    pedido.onsuccess = () => resolver(pedido.result);
    pedido.onerror = () => rejeitar(pedido.error);
    setTimeout(() => rejeitar(new Error('sem resposta')), 2000); // modo privado pode não responder
  });
}

async function usar<T>(modo: IDBTransactionMode, acao: (loja: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const banco = await abrir();
  try {
    return await new Promise<T>((resolver, rejeitar) => {
      const t = banco.transaction('copias', modo);
      const pedido = acao(t.objectStore('copias'));
      t.oncomplete = () => resolver(pedido.result);
      t.onerror = () => rejeitar(t.error);
      t.onabort = () => rejeitar(t.error);
    });
  } finally {
    banco.close();
  }
}

// Da mais nova para a mais antiga. Sem IndexedDB, o app segue sem as cópias.
export async function listarCopias(): Promise<CopiaGuardada[]> {
  try {
    const todas = await usar<CopiaGuardada[]>('readonly', (loja) => loja.getAll());
    return todas.sort((a, b) => b.em - a.em);
  } catch {
    return [];
  }
}

export async function guardar(copia: CopiaGuardada): Promise<void> {
  if (copia.tracks.length === 0) return;
  try {
    await usar('readwrite', (loja) => loja.put(copia));
  } catch {
    // sem espaço ou sem IndexedDB: o banco principal continua valendo
  }
}

export async function limparAntigas(): Promise<void> {
  const dias = (await listarCopias()).filter((c) => /^\d/.test(c.chave));
  for (const c of dias.slice(DIAS_GUARDADOS)) await usar('readwrite', (loja) => loja.delete(c.chave)).catch(() => undefined);
}
