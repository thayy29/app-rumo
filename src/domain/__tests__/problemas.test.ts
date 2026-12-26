import { linhasDeProblemas } from '@/domain/problemas';

it('separa a lista colada em problemas, sem marcadores e sem perder o minuto', () => {
  expect(linhasDeProblemas('- 1:32 hook alto\n\n2. clap some\n• 3:05  verso repetitivo\r\n[ ] 0:40 kick fraco\n808 embolado\n2.30 vocal seco')).toEqual([
    '1:32 hook alto',
    'clap some',
    '3:05 verso repetitivo',
    '0:40 kick fraco',
    '808 embolado',
    '2.30 vocal seco',
  ]);
});
