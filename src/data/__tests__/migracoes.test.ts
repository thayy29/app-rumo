/// <reference types="node" />
import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';

import initSqlJs, { type Database } from 'sql.js';

import { ESTILOS, FASES } from '@/base';

// Nenhuma atualização pode apagar o progresso de quem já usa (ADR-022). Este teste é a trava:
// o script de publicação não segue se ele falhar.
const PASTA = join(__dirname, '../../../drizzle');
const tags: string[] = JSON.parse(readFileSync(join(PASTA, 'meta/_journal.json'), 'utf8')).entries.map((e: { tag: string }) => e.tag);
const sqlDe = (tag: string) => readFileSync(join(PASTA, `${tag}.sql`), 'utf8');

// Já rodaram no aparelho de alguém: mudar uma delas não muda nada lá e cria dois bancos
// diferentes. Ao publicar uma migração nova, acrescente a linha dela aqui.
const PUBLICADAS: Record<string, string> = {
  '0000_inicial': 'cf9b812416f95b2d',
  '0001_detalhes_do_topico': '734f2665269ee4d5',
  '0002_arquivar_estudo': '025fc74c38b74532',
  '0003_fechar_bloco': '9322884f0af444f8',
  '0004_v3_tracks': '5e37ce1861c0db84',
  '0005_notas_da_fase': '5dc66f080ee0e60f',
  '0006_modelos': 'ad840c1986150a25',
  '0007_metodo_rumo': '1462ae36165d6336',
  '0008_estudio_e_aprendizado': '59f5662c39155614',
  '0009_passo_da_tarefa': '1851b7dc5745445e',
};
const ULTIMA_COM_PERDA = '0008_estudio_e_aprendizado'; // depois dela, só mudanças que acrescentam

function aplicar(db: Database, lista: string[]) {
  lista.forEach((t) => sqlDe(t).split('--> statement-breakpoint').forEach((p) => p.trim() && db.run(p)));
}

const TABELAS = ['track', 'tarefa', 'bloco', 'nota_da_fase', 'modelo_tarefa', 'preparo'];
const ler = (db: Database, tabela: string) => {
  const st = db.prepare(`SELECT * FROM ${tabela} ORDER BY rowid`);
  const linhas: Record<string, unknown>[] = [];
  while (st.step()) linhas.push(st.getAsObject());
  st.free();
  return linhas;
};

describe('atualizações não perdem o progresso', () => {
  it('migração publicada não muda nem some', () => {
    Object.entries(PUBLICADAS).forEach(([tag, hash]) => {
      expect(tags).toContain(tag);
      expect({ tag, hash: createHash('sha256').update(readFileSync(join(PASTA, `${tag}.sql`))).digest('hex').slice(0, 16) }).toEqual({ tag, hash });
    });
    expect(tags.slice(0, Object.keys(PUBLICADAS).length)).toEqual(Object.keys(PUBLICADAS));
  });

  it('migração nova só acrescenta', () => {
    tags.slice(tags.indexOf(ULTIMA_COM_PERDA) + 1).forEach((tag) => {
      const sql = sqlDe(tag).replace(/--.*$/gm, '');
      expect({ tag, apaga: /\b(DROP|DELETE|RENAME|REPLACE)\b/i.test(sql) }).toEqual({ tag, apaga: false });
    });
  });

  it('um banco em uso chega à versão atual com tudo o que tinha', async () => {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    aplicar(db, tags.slice(0, tags.indexOf(ULTIMA_COM_PERDA) + 1));
    db.run(`
      INSERT INTO track (id, nome, estilo, bpm, fase_atual, criada_em, escolhida_em, aprendizado) VALUES ('t1', 'Sunset', 'deep', 120, 'drop', 1, 2, 'menos camadas');
      INSERT INTO tarefa (id, track_id, fase, ordem, texto, feita_em, onde_parei) VALUES ('a', 't1', 'groove', 0, 'Groove', 5, NULL), ('b', 't1', 'drop', 1, 'Drop', NULL, 'falta o hook');
      INSERT INTO bloco (id, track_id, tarefa_id, iniciado_em, duracao_ms, encerrado_em, resposta) VALUES ('x', 't1', 'a', 3, 1500000, 5, 'terminei');
      INSERT INTO nota_da_fase VALUES ('t1', 'drop', 'acordes', 4);
      INSERT INTO modelo_tarefa (id, fase, ordem, texto, criado_em) VALUES ('m', 'drop', 0, 'Meu hook', 4);
      INSERT INTO preparo VALUES ('template', 1);
    `);
    const antes = TABELAS.map((t) => ler(db, t));
    aplicar(db, tags.slice(tags.indexOf(ULTIMA_COM_PERDA) + 1));
    TABELAS.forEach((t, i) => {
      const depois = ler(db, t);
      expect(depois).toHaveLength(antes[i]!.length);
      antes[i]!.forEach((linha, n) => expect(depois[n]).toMatchObject(linha));
    });
  });

  it('os nomes gravados no banco continuam existindo', () => {
    // Renomear uma entrega ou estilo no código deixa tracks antigas sem lugar.
    expect(FASES).toEqual(expect.arrayContaining(['groove', 'drop', 'esqueleto', 'movimento', 'premix', 'ganho', 'grave', 'espaco', 'master', 'lancamento']));
    expect(ESTILOS).toEqual(expect.arrayContaining(['house', 'deep', 'garage']));
  });
});
