import { lerCabecalho, medirBlocos, type Bloco } from '@/domain/wav';

// No celular instalado, só WAV. Na web o navegador decodifica os outros: lerAudio.web.ts.
export const FORMATOS = 'WAV';

export async function lerAudio(bytes: Uint8Array): Promise<Bloco[]> {
  return medirBlocos(bytes, lerCabecalho(bytes));
}
