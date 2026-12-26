import { acaoDoDiagnostico, nomePeloArquivo, precisaPerguntar } from '@/domain/rumoDoDiagnostico';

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

describe('importar uma track começada', () => {
  it('só pergunta o que falta quando o som já mostra a música formada', () => {
    expect(['drop', 'esqueleto', 'movimento', 'ganho', 'master', 'lancamento'].map((f) => precisaPerguntar(f as never))).toEqual([false, false, true, true, true, true]);
  });
  it('sugere o nome pelo arquivo', () => {
    expect(nomePeloArquivo('sunset_groove_v0.1.wav')).toBe('sunset groove');
    expect(nomePeloArquivo('Noite 124bpm.mp3')).toBe('Noite');
    expect(nomePeloArquivo('Track 7.aiff')).toBe('Track 7');
    expect(nomePeloArquivo('v2.wav')).toBe('v2');
  });
});
