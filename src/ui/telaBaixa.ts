import { useWindowDimensions } from 'react-native';

// Sobra pouca altura para o conteúdo: o app aberto no Safari, com as barras do navegador, ou um
// iPhone de 812 pontos em tela cheia, que perde uns 84 com o recorte e a barra de baixo.
// Os respiros, o visor e os títulos encolhem para a tela caber sem rolar.
export function useTelaBaixa(): boolean {
  const { height } = useWindowDimensions();
  return height < 740 || (height >= 800 && height < 830);
}
