import { createContext, useContext } from 'react';

// Verdadeiro nas telas das abas: o menu flutuante fica sobre a base da tela.
export const ContextoAba = createContext(false);

export function useDentroDeAba(): boolean {
  return useContext(ContextoAba);
}

// Altura do menu flutuante, para o conteúdo das abas terminar acima dele.
export const ALTURA_MENU = 60;
