// Tipos do Método Rumo (ADR-016 revisto): a track termina em 10 entregas de cerca de 1 hora.
// Cada entrega tem passos, um limite anti-perfeição, um "pronto quando" e uma versão feia.

export const ESTILOS = ['house', 'deep', 'garage'] as const;
export type Estilo = (typeof ESTILOS)[number];

// As 10 entregas, sempre nesta ordem. A track está terminada no SoundCloud, depois da 10.
export const FASES = ['groove', 'drop', 'esqueleto', 'movimento', 'premix', 'ganho', 'grave', 'espaco', 'master', 'lancamento'] as const;
export type Fase = (typeof FASES)[number];

export const ETAPAS = ['Produção', 'Mixagem', 'Finalização'] as const;
export type Etapa = (typeof ETAPAS)[number];

export const SECOES = ['INTRO', 'VERSO', 'BUILD', 'DROP 1', 'BREAK', 'BUILD 2', 'DROP 2', 'OUTRO'] as const;
export type Secao = (typeof SECOES)[number];

export type IdRecurso = 'kits' | 'harmonia' | 'hook' | 'estrutura' | 'tensao' | 'automacoes' | 'stems' | 'ganho' | 'grave' | 'espaco' | 'master' | 'soundcloud';

export type TarefaBase = {
  id: string; // estável: liga a tarefa da track à base (tarefa.base_id)
  fase: Fase;
  texto: string; // começa com verbo e alvo concreto
  prontoQuando: string; // dá para checar ouvindo
  versaoFeia: string; // 10 minutos, para dia difícil e retomada
  tipo: 'tarefa';
  estilos?: readonly Estilo[]; // ausente: vale para todos
};

export type InfoFase = {
  id: Fase;
  numero: number;
  nome: string;
  etapa: Etapa;
  entrega: string; // o que existe no fim da sessão
  passos: readonly string[]; // de 3 a 5, com o atalho do Ableton quando houver
  limite: string; // a regra anti-perfeição da entrega
  explicacao: string; // o que é a entrega e como saber que você está nela
  retomada: string; // passo de volta de 10 minutos
  dicas: Partial<Record<Estilo, string>>;
  recursos: readonly IdRecurso[]; // consulta que só aparece nesta entrega
};

export type InfoSecao = { id: Secao; papel: string; comoReconhecer: string };

export type InfoEstilo = {
  id: Estilo;
  nome: string;
  bpm: { min: number; max: number; padrao: number };
  groove: string;
  timbres: string;
  mix: string;
  mapa: Record<Secao, number>; // compassos de cada seção, para pista
};

export type Recurso = { id: IdRecurso; titulo: string; itens: readonly string[] };
export type Sintoma = { sintoma: string; acao: string };
export type ItemPreparo = { id: string; texto: string; detalhe: string };
export type Automacao = { id: string; secao: string; texto: string; parametro: string; prontoQuando: string };
