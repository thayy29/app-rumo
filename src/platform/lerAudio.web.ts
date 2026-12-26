import { lerCabecalho, medirBlocos, medirCanais, WavInvalido, type Bloco } from '@/domain/wav';

export const FORMATOS = 'WAV, MP3, M4A ou AIFF';

export async function lerAudio(bytes: Uint8Array): Promise<Bloco[]> {
  const ehWav = String.fromCharCode(...bytes.subarray(0, 4)) === 'RIFF';
  if (ehWav) return medirBlocos(bytes, lerCabecalho(bytes));
  // O projeto do Ableton (.als) é um arquivo gzip.
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) throw new WavInvalido('Esse é o projeto do Ableton. Exporte o áudio (Cmd+Shift+R) e traga o arquivo exportado.');
  try {
    // 22 kHz bastam para medir a energia e usam metade da memória do celular.
    const contexto = new OfflineAudioContext(2, 1, 22050);
    const audio = await contexto.decodeAudioData(bytes.slice().buffer);
    return medirCanais(Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i)), audio.sampleRate);
  } catch {
    throw new WavInvalido('O navegador não conseguiu ler esse áudio. Exporte em WAV ou MP3 e tente de novo.');
  }
}
