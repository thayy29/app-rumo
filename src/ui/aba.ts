import { createContext, useContext } from 'react';

// Verdadeiro nas telas das abas: a barra de abas já ocupa a área segura de baixo.
export const ContextoAba = createContext(false);

export function useDentroDeAba(): boolean {
  return useContext(ContextoAba);
}
