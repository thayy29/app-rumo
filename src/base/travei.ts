import type { Sintoma } from './tipos';

// "Travei": o sintoma e a ação pronta, para o momento em que se desiste.
export const SINTOMAS: readonly Sintoma[] = [
  { sintoma: 'Abri o projeto e não sei o que fazer', acao: 'Leia só o primeiro passo da entrega e comece por ele.' },
  { sintoma: 'Não sei o que vem depois', acao: 'Copie a estrutura da referência.' },
  { sintoma: 'Está repetitivo', acao: 'Tire elementos em vez de adicionar.' },
  { sintoma: 'Falta algo no break', acao: 'Um elemento só: o hook sozinho e filtrado.' },
  { sintoma: 'Não gosto mais da música', acao: 'É normal. Termine a v0.1 e decida depois de 1 dia sem ouvir.' },
  { sintoma: 'Quero refazer o loop', acao: 'Anote a ideia para a próxima música e siga com esta.' },
  { sintoma: 'Fiquei entre duas opções', acao: 'Escolha em 2 minutos. Qualquer uma serve.' },
  { sintoma: 'Procurando sample há muito tempo', acao: 'Volte para os 3 kits fixos.' },
  { sintoma: 'A mix não fica boa', acao: 'Faça 3 ajustes e avance.' },
  { sintoma: 'Perdi dias sem abrir', acao: 'Retome da entrega marcada. Nunca recomece.' },
  { sintoma: 'O prazo acabou', acao: 'Exporte como estiver. Feito é melhor que perfeito.' },
];

export const REGRAS: readonly string[] = [
  'Feito é melhor que perfeito.',
  'Uma entrega por vez: cerca de 1 hora, ou 2 blocos de 25 minutos.',
  'Prazo: 10 dias de trabalho por track. No fim, exporte como estiver.',
  'Depois do pré-mix, o arranjo está congelado.',
  'Até 3 tracks em andamento. Alterne à vontade; para abrir outra, guarde uma.',
];
