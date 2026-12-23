import { useWindowDimensions } from 'react-native';

// Sobra pouca altura: iPhone menor, ou o app aberto no Safari com as barras do navegador.
// Os respiros e o Knob encolhem para a tela caber sem rolar.
export function useTelaBaixa(): boolean {
  return useWindowDimensions().height < 740;
}
