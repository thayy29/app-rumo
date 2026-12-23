import { separarTracks, temVaga } from '@/domain/tracks';

const t = (id: string, terminadaEm: number | null, arquivadaEm: number | null) => ({ id, terminadaEm, arquivadaEm });

describe('tracks em andamento', () => {
  it('só as que não estão guardadas nem no ar ocupam vaga', () => {
    const r = separarTracks([t('a', null, null), t('b', null, 5), t('c', 9, null)]);
    expect([r.emAndamento, r.guardadas, r.noAr].map((l) => l.map((x) => x.id))).toEqual([['a'], ['b'], ['c']]);
  });
  it('cabem três; a quarta pede uma troca', () => {
    expect([0, 2, 3, 5].map(temVaga)).toEqual([true, true, false, false]);
  });
});
