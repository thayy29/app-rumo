import { listarCopias } from '@/data/copias.web';
import { conferirBanco, exportarBanco, trocarBanco } from '@/data/db.web';

export const TEM_COPIA = true;
export type CopiaAutomatica = { chave: string; quando: string; tracks: string; texto: string };

// As três mais novas. A 'atual' é o que já está na tela, então fica fora da lista.
export async function copiasAutomaticas(): Promise<CopiaAutomatica[]> {
  return (await listarCopias())
    .filter((c) => c.chave !== 'atual')
    .slice(0, 3)
    .map((c) => ({
      chave: c.chave,
      quando: new Date(c.em).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }),
      tracks: c.tracks.join(', '),
      texto: embrulhar(c.banco),
    }));
}

function embrulhar(banco: string): string {
  return JSON.stringify({ app: 'rumo', banco });
}

// Guarda o banco inteiro num arquivo: cobre trocar de celular ou limpar o navegador (ADR-022).
export async function salvarCopia(): Promise<boolean> {
  const dia = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD
  const arquivo = new File([embrulhar(exportarBanco())], `rumo-${dia}.json`, { type: 'application/json' });
  if (navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo] });
      return true;
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError') return false; // fechou sem salvar
    }
  }
  const url = URL.createObjectURL(arquivo);
  const a = document.createElement('a');
  a.href = url;
  a.download = arquivo.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return true;
}

export function escolherCopia(): Promise<string | null> {
  return new Promise((resolver) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => {
      const f = input.files?.[0];
      resolver(f ? f.text() : null);
    };
    input.oncancel = () => resolver(null);
    input.click();
  });
}

// Só troca depois de conferir que o arquivo abre e é do Rumo; o banco atual fica guardado antes.
export async function restaurarCopia(texto: string): Promise<'ok' | 'invalida' | 'mais-nova'> {
  let banco: unknown;
  try {
    const dados = JSON.parse(texto) as { app?: string; banco?: unknown };
    if (dados.app !== 'rumo') return 'invalida';
    banco = dados.banco;
  } catch {
    return 'invalida';
  }
  if (typeof banco !== 'string') return 'invalida';
  const estado = conferirBanco(banco);
  if (estado !== 'ok') return estado;
  trocarBanco(banco);
  return 'ok';
}
