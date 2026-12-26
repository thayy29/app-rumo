import { AUTOMACOES } from './automacoes';
import { COMO_FUNCIONA } from './comoFunciona';
import { ESTILO } from './estilos';
import { FASE } from './fases';
import { PREPARO } from './preparo';
import { RECURSO } from './recursos';
import { SECAO } from './secoes';
import { TAREFAS_BASE } from './tarefas';
import { REGRAS, SINTOMAS } from './travei';

export * from './tipos';
export { AUTOMACOES, COMO_FUNCIONA, ESTILO, FASE, PREPARO, RECURSO, REGRAS, SECAO, SINTOMAS };

// A base inteira, já na ordem das entregas.
export const TAREFAS = TAREFAS_BASE;

// Os passos vêm sempre da base, então o "pronto quando" também: o texto guardado na criação da
// track fica velho quando o método melhora.
export function prontoQuandoDe(t: { baseId: string | null; prontoQuando: string | null }): string | null {
  return TAREFAS_BASE.find((b) => b.id === t.baseId)?.prontoQuando ?? t.prontoQuando;
}

// Mapa de streaming (cerca de 2:45): intro e outro curtos, um drop só mais longo.
export const MAPA_STREAMING = { INTRO: 8, VERSO: 16, BUILD: 4, 'DROP 1': 16, BREAK: 8, 'BUILD 2': 0, 'DROP 2': 16, OUTRO: 8 } as const;
