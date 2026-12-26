// Versão web (teste por link, sem instalar nada): SQLite em WebAssembly (sql.js) no navegador.
// O banco vive em memória e é salvo no localStorage depois de cada gravação.
// Mesmo schema e mesmas consultas do app; só muda o motor.

import { drizzle, type SQLJsDatabase } from 'drizzle-orm/sql-js';
import initSqlJs from 'sql.js';

import { guardar, limparAntigas, listarCopias } from './copias.web';
import * as schema from './schema';

export const CHAVE = 'rumo.db';
// A cópia de antes da última mudança de estrutura, para poder voltar se algo sair errado.
const CHAVE_ANTES = 'rumo.db.antes';
const ouvintes = new Set<() => void>();
let salvarAgendado = false;
let versao = 0;
let motor: import('sql.js').SqlJsStatic | null = null;
let aberto: import('sql.js').Database | null = null;
let trocando = false; // uma cópia vai entrar no lugar: nada mais pode gravar por cima
let falhouAoSalvar: (() => void) | null = null;

// Preenchido por abrirBanco(), que roda antes de qualquer tela (preparar.web.ts).
export let db: SQLJsDatabase<typeof schema>;
export { schema };

function paraBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

function deBase64(texto: string): Uint8Array {
  const s = atob(texto);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

export function versaoDoBanco(): number {
  return versao;
}

export function aoMudar(ouvinte: () => void): () => void {
  ouvintes.add(ouvinte);
  return () => ouvintes.delete(ouvinte);
}

// Quem usa precisa saber na hora que o progresso não está sendo guardado.
export function aoFalharAoSalvar(avisar: (() => void) | null): void {
  falhouAoSalvar = avisar;
}

// Chamada antes de mudar a estrutura do banco. Sem espaço para a cópia, segue sem ela: o banco
// salvo só é trocado na primeira gravação depois de a mudança dar certo.
export function guardarCopia(): void {
  try {
    const salvo = globalThis.localStorage?.getItem(CHAVE);
    if (salvo && nomesDasTracks(salvo).length > 0) globalThis.localStorage.setItem(CHAVE_ANTES, salvo);
  } catch {
    // ver acima
  }
}

function nomesEm(sqlite: import('sql.js').Database): string[] {
  try {
    return (sqlite.exec('SELECT nome FROM track ORDER BY criada_em')[0]?.values ?? []).map((v) => String(v[0]));
  } catch {
    return []; // banco novo ou ilegível
  }
}

function nomesDasTracks(texto: string): string[] {
  let copia: import('sql.js').Database | null = null;
  try {
    copia = new motor!.Database(deBase64(texto));
    return nomesEm(copia);
  } catch {
    return [];
  } finally {
    copia?.close();
  }
}

// O que está guardado agora. Se o navegador perdeu o banco, volta a última cópia automática.
async function lerSalvo(): Promise<string | null> {
  // A cópia de antes da última mudança de estrutura também entra na lista, para não ser trocada.
  const antes = globalThis.localStorage?.getItem(CHAVE_ANTES);
  let copias = await listarCopias();
  if (antes && !copias.some((c) => c.chave === 'antes')) {
    await guardar({ chave: 'antes', em: dataDoBanco(antes), tracks: nomesDasTracks(antes), banco: antes });
    copias = await listarCopias();
  }
  const salvo = globalThis.localStorage?.getItem(CHAVE) ?? null;
  if (!salvo) {
    const ultima = copias[0];
    if (!ultima) return null;
    globalThis.localStorage?.setItem(CHAVE, ultima.banco);
    return ultima.banco;
  }
  const dia = new Date().toLocaleDateString('sv-SE');
  if (!copias.some((c) => c.chave === dia)) {
    await guardar({ chave: dia, em: Date.now(), tracks: nomesDasTracks(salvo), banco: salvo });
    await limparAntigas();
  }
  return salvo;
}

// Última vez que alguma track daquele banco mudou.
function dataDoBanco(texto: string): number {
  let copia: import('sql.js').Database | null = null;
  try {
    copia = new motor!.Database(deBase64(texto));
    return Number(copia.exec('SELECT max(criada_em) FROM track')[0]?.values[0]?.[0] ?? 0);
  } catch {
    return 0;
  } finally {
    copia?.close();
  }
}

export function exportarBanco(): string {
  const texto = paraBase64(aberto!.export());
  aberto!.run('PRAGMA foreign_keys = ON;'); // export() desliga
  return texto;
}

// O arquivo abre, é do Rumo e não vem de uma versão que este app ainda não conhece?
export function conferirBanco(texto: string): 'ok' | 'invalida' | 'mais-nova' {
  let copia: import('sql.js').Database | null = null;
  const tags = (d: import('sql.js').Database) => (d.exec('SELECT tag FROM __migracoes')[0]?.values ?? []).map((v) => String(v[0]));
  try {
    copia = new motor!.Database(deBase64(texto));
    copia.exec('SELECT id, nome, fase_atual FROM track');
    const daqui = new Set(tags(aberto!));
    return tags(copia).every((t) => daqui.has(t)) ? 'ok' : 'mais-nova';
  } catch {
    return 'invalida';
  } finally {
    copia?.close();
  }
}

export function trocarBanco(texto: string): void {
  guardarCopia();
  trocando = true;
  globalThis.localStorage.setItem(CHAVE, texto);
  globalThis.location.reload();
}

export async function abrirBanco(): Promise<import('sql.js').Database> {
  // O app pode estar num subcaminho (ex.: /app-rumo no GitHub Pages): usa o mesmo prefixo dos scripts.
  const script = [...document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src') ?? '').find((s) => s.includes('/_expo/'));
  const base = script ? script.slice(0, script.indexOf('/_expo/')) : '';
  const SQL = await initSqlJs({ locateFile: (arquivo) => `${base}/${arquivo}` });
  motor = SQL;
  const salvo = await lerSalvo();
  const sqlite = new SQL.Database(salvo ? deBase64(salvo) : undefined);
  aberto = sqlite;
  sqlite.run('PRAGMA foreign_keys = ON;');

  const salvar = () => {
    salvarAgendado = false;
    if (trocando) return;
    try {
      const texto = paraBase64(sqlite.export());
      void guardar({ chave: 'atual', em: Date.now(), tracks: nomesEm(sqlite), banco: texto });
      globalThis.localStorage?.setItem(CHAVE, texto);
    } catch {
      falhouAoSalvar?.(); // armazenamento cheio ou bloqueado: segue em memória, mas avisa
    }
    // export() desliga as chaves estrangeiras; religa.
    sqlite.run('PRAGMA foreign_keys = ON;');
    versao++;
    ouvintes.forEach((o) => o());
  };

  db = drizzle(sqlite, {
    schema,
    logger: {
      // Toda gravação agenda um salvamento e avisa as telas, logo depois de terminar.
      logQuery(consulta) {
        if (/^\s*(insert|update|delete)/i.test(consulta) && !salvarAgendado) {
          salvarAgendado = true;
          setTimeout(salvar, 0);
        }
      },
    },
  });
  return sqlite;
}
