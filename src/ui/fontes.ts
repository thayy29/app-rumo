import { useFonts } from 'expo-font';

// Fontes da identidade th, embutidas no app (sem rede, ADR-003). A Google Sans Flex foi gerada
// com o eixo de arredondamento no máximo (ROND 100), porque o iPhone não lê esse eixo pelo estilo.
export function useFontes(): boolean {
  const [prontas, erro] = useFonts([
    {
      fontFamily: 'GoogleSansFlex',
      fontDefinitions: [
        { path: require('../../assets/fonts/GoogleSansFlexRounded-Regular.ttf'), weight: 400 },
        { path: require('../../assets/fonts/GoogleSansFlexRounded-Medium.ttf'), weight: 500 },
        { path: require('../../assets/fonts/GoogleSansFlexRounded-SemiBold.ttf'), weight: 600 },
      ],
    },
    { fontFamily: 'TiltNeon', fontDefinitions: [{ path: require('../../assets/fonts/TiltNeon-Regular.ttf'), weight: 400 }] },
    {
      fontFamily: 'GoogleSansCode',
      fontDefinitions: [
        { path: require('../../assets/fonts/GoogleSansCode-Regular.ttf'), weight: 400 },
        { path: require('../../assets/fonts/GoogleSansCode-Medium.ttf'), weight: 500 },
      ],
    },
  ]);
  // Se uma fonte falhar, o app abre com a do sistema em vez de ficar preso.
  return prontas || erro !== null;
}
