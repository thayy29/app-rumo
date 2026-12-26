// This file is required for Expo/React Native SQLite migrations - https://orm.drizzle.team/quick-sqlite/expo

import journal from './meta/_journal.json';
import m0000 from './0000_inicial.sql';
import m0001 from './0001_detalhes_do_topico.sql';
import m0002 from './0002_arquivar_estudo.sql';
import m0003 from './0003_fechar_bloco.sql';
import m0004 from './0004_v3_tracks.sql';
import m0005 from './0005_notas_da_fase.sql';
import m0006 from './0006_modelos.sql';
import m0007 from './0007_metodo_rumo.sql';
import m0008 from './0008_estudio_e_aprendizado.sql';
import m0009 from './0009_passo_da_tarefa.sql';

  export default {
    journal,
    migrations: {
      m0000,
m0001,
m0002,
m0003,
m0004,
m0005,
m0006,
m0007,
m0008,
m0009
    }
  }
  