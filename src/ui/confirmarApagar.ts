import { apagarTrack } from '@/features/guardar';
import { confirmar } from '@/platform/confirmar';

// Apagar não tem volta: pergunta uma vez, com o mesmo texto no deslizar e nas opções.
export async function confirmarApagar(track: { id: string; nome: string; terminadaEm: number | null }): Promise<boolean> {
  const sim = await confirmar({
    titulo: `Apagar ${track.nome}?`,
    mensagem: track.terminadaEm !== null ? 'Ela sai do Rumo e das suas conquistas. Não dá para desfazer.' : 'As entregas e as notas dela somem do Rumo. O projeto no Ableton não muda. Não dá para desfazer.',
    confirmar: 'Apagar track',
    destrutivo: true,
  });
  if (sim) await apagarTrack(track.id);
  return sim;
}
