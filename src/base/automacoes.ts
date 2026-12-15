import type { Automacao } from './tipos';

// Cardápio de automação por seção: na entrega Movimento, escolha 3. Consulta, não checklist.
export const AUTOMACOES: readonly Automacao[] = [
  { id: 'intro-filtro', secao: 'INTRO', texto: 'Abrir devagar o filtro nos hats ou na percussão', parametro: 'Auto Filter: frequência, 16–32 compassos', prontoQuando: 'A intro cresce sem entrar elemento novo' },
  { id: 'verso-volume', secao: 'VERSO', texto: 'Entrar os elementos com volume, não de uma vez', parametro: 'Volume, 2–4 compassos', prontoQuando: 'Nenhuma entrada soa como um corte' },
  { id: 'build-highpass', secao: 'BUILD', texto: 'Subir um high-pass na harmonia ou na mix', parametro: 'Auto Filter (high-pass), 8 compassos', prontoQuando: 'O grave some antes do drop' },
  { id: 'build-sends', secao: 'BUILD', texto: 'Crescer reverb e delay na última frase', parametro: 'Send A e Send B', prontoQuando: 'A cauda enche o espaço antes do drop' },
  { id: 'corte-seco', secao: 'Fim do BUILD', texto: 'Zerar sends e filtro no primeiro tempo do DROP', parametro: 'Os envelopes do BUILD', prontoQuando: 'O drop entra limpo, sem cauda' },
  { id: 'drop-bass', secao: 'DROP', texto: 'Fazer o bass respirar com um LFO lento no cutoff', parametro: 'Cutoff ou drive com LFO, 4 compassos', prontoQuando: 'O bass respira sem mudar notas' },
  { id: 'eco', secao: 'Fim de cada frase', texto: 'Subir o delay só na última palavra ou no último stab', parametro: 'Send B, 1 compasso', prontoQuando: 'O eco aponta para a próxima frase' },
  { id: 'break-longe', secao: 'BREAK', texto: 'Fechar o low-pass na harmonia e aumentar o reverb', parametro: 'Auto Filter + Send A', prontoQuando: 'O break soa mais distante e íntimo' },
  { id: 'outro-filtro', secao: 'OUTRO', texto: 'Fechar aos poucos o filtro nos últimos elementos', parametro: 'Auto Filter, 16–32 compassos', prontoQuando: 'A saída dá lugar à próxima track no set' },
];
