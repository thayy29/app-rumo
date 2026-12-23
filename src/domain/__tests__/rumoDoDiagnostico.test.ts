import { acaoDoDiagnostico } from '@/domain/rumoDoDiagnostico';

describe('acaoDoDiagnostico', () => {
  it('WAV de uma track nova nunca mexe na track aberta', () => {
    expect(acaoDoDiagnostico({ paraTrackNova: true, faseDaTrack: 'groove', faseDoAudio: 'master' })).toBe('usar');
  });
  it('sem track em andamento, serve para começar uma', () => {
    expect(acaoDoDiagnostico({ paraTrackNova: false, faseDaTrack: null, faseDoAudio: 'drop' })).toBe('usar');
  });
  it('WAV da track aberta só leva para a frente', () => {
    expect(acaoDoDiagnostico({ paraTrackNova: false, faseDaTrack: 'drop', faseDoAudio: 'movimento' })).toBe('avancar');
    expect(acaoDoDiagnostico({ paraTrackNova: false, faseDaTrack: 'movimento', faseDoAudio: 'movimento' })).toBe('ficar');
    expect(acaoDoDiagnostico({ paraTrackNova: false, faseDaTrack: 'movimento', faseDoAudio: 'drop' })).toBe('ficar');
  });
});
