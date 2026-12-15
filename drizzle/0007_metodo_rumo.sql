-- Método Rumo: de 8 fases e muitas tarefas para 10 entregas com uma tarefa cada.
-- Converte as tracks existentes: a fase antiga vira a entrega equivalente, as entregas
-- anteriores contam como feitas, e as tarefas antigas dão lugar às da base nova.
UPDATE `track` SET `fase_atual` = CASE fase_atual WHEN 'ideia' THEN 'groove' WHEN 'loop' THEN 'drop' WHEN 'arranjo' THEN 'esqueleto' WHEN 'vida' THEN 'movimento' WHEN 'automacao' THEN 'movimento' WHEN 'mix' THEN 'ganho' WHEN 'master' THEN 'master' WHEN 'export' THEN 'lancamento' ELSE fase_atual END;
--> statement-breakpoint
UPDATE `track` SET `fase_atual` = 'lancamento' WHERE `terminada_em` IS NOT NULL;
--> statement-breakpoint
-- Blocos abertos apontavam para tarefas que vão sair: fecha sem contar.
UPDATE `bloco` SET `encerrado_em` = `iniciado_em` WHERE `encerrado_em` IS NULL;
--> statement-breakpoint
UPDATE `bloco` SET `tarefa_id` = NULL;
--> statement-breakpoint
DELETE FROM `tarefa`;
--> statement-breakpoint
INSERT INTO `tarefa` (`id`, `track_id`, `fase`, `ordem`, `base_id`, `tipo`, `texto`, `pronto_quando`, `versao_feia`, `escolhida`, `feita_em`)
SELECT lower(hex(randomblob(16))), t.`id`, b.fase, b.ordem, b.base_id, 'tarefa', b.texto, b.pronto, b.feia, 1,
  CASE WHEN t.`terminada_em` IS NOT NULL OR b.ordem < (CASE t.`fase_atual` WHEN 'groove' THEN 0 WHEN 'drop' THEN 1 WHEN 'esqueleto' THEN 2 WHEN 'movimento' THEN 3 WHEN 'premix' THEN 4 WHEN 'ganho' THEN 5 WHEN 'grave' THEN 6 WHEN 'espaco' THEN 7 WHEN 'master' THEN 8 WHEN 'lancamento' THEN 9 ELSE 0 END) THEN COALESCE(t.`terminada_em`, t.`criada_em`) END
FROM `track` t, (
    SELECT 0 AS ordem, 'groove' AS fase, 'groove.loop' AS base_id, 'Montar o groove: kick, clap, hats e bass' AS texto, 'Os quatro tocam juntos em 8 compassos' AS pronto, 'Só kick, hat e uma nota de bass por compasso' AS feia
    UNION ALL SELECT 1 AS ordem, 'drop' AS fase, 'drop.loop' AS base_id, 'Fechar o loop do drop com acordes e hook' AS texto, 'O loop tem bateria, bass, acordes e hook' AS pronto, 'Um acorde m7 segurado e um stab no ritmo do hat' AS feia
    UNION ALL SELECT 2 AS ordem, 'esqueleto' AS fase, 'esqueleto.arranjo' AS base_id, 'Arranjar a música inteira ativando e desativando clipes' AS texto, 'Tem a duração completa e cada parte é diferente da vizinha' AS pronto, 'Só INTRO, DROP e OUTRO' AS feia
    UNION ALL SELECT 3 AS ordem, 'movimento' AS fase, 'movimento.v01' AS base_id, 'Dar movimento e enviar a v0.1 para 1 pessoa' AS texto, 'A v0.1 foi enviada e até 3 problemas estão anotados' AS pronto, 'Um riser antes do drop e exportar a v0.1 como está' AS feia
    UNION ALL SELECT 4 AS ordem, 'premix' AS fase, 'premix.congelar' AS base_id, 'Corrigir os problemas da v0.1 e congelar o arranjo' AS texto, 'Os 5 grupos estão montados e o arranjo não muda mais' AS pronto, 'Corrigir só o primeiro problema e congelar' AS feia
    UNION ALL SELECT 5 AS ordem, 'ganho' AS fase, 'ganho.volumes' AS base_id, 'Equilibrar os volumes a partir do kick' AS texto, 'Nada clipa e a mix tem pico entre -6 e -9 dB' AS pronto, 'Só kick, bass e hook' AS feia
    UNION ALL SELECT 6 AS ordem, 'grave' AS fase, 'grave.kick-bass' AS base_id, 'Separar kick e bass com EQ, mono e sidechain' AS texto, 'Kick e bass claros, inclusive no celular' AS pronto, 'Sidechain com o preset do Compressor' AS feia
    UNION ALL SELECT 7 AS ordem, 'espaco' AS fase, 'espaco.grupos' AS base_id, 'Dar espaço à mix com grupos e returns' AS texto, 'A mix soa larga e firme no centro' AS pronto, 'Reverb num return só e abrir os pads' AS feia
    UNION ALL SELECT 8 AS ordem, 'master' AS fase, 'master.volume' AS base_id, 'Fazer a master básica no volume do destino' AS texto, 'O medidor mostra -8 a -10 LUFS sem distorcer' AS pronto, 'Só o Limiter: ceiling -1 dB e ganho até soar alto' AS feia
    UNION ALL SELECT 9 AS ordem, 'lancamento' AS fase, 'lancamento.soundcloud' AS base_id, 'Exportar o WAV e subir no SoundCloud' AS texto, 'A track está no ar no SoundCloud' AS pronto, 'Exportar com o padrão do Ableton e subir sem capa' AS feia
) b;
--> statement-breakpoint
UPDATE OR IGNORE `nota_da_fase` SET `fase` = CASE fase WHEN 'ideia' THEN 'groove' WHEN 'loop' THEN 'drop' WHEN 'arranjo' THEN 'esqueleto' WHEN 'vida' THEN 'movimento' WHEN 'automacao' THEN 'movimento' WHEN 'mix' THEN 'ganho' WHEN 'master' THEN 'master' WHEN 'export' THEN 'lancamento' ELSE fase END;
--> statement-breakpoint
DELETE FROM `nota_da_fase` WHERE `fase` NOT IN ('groove','drop','esqueleto','movimento','premix','ganho','grave','espaco','master','lancamento');
--> statement-breakpoint
-- Modelos próprios eram das fases antigas e não têm equivalente direto.
DELETE FROM `modelo_tarefa`;
