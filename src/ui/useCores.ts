import { useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';

import { guardarTema, lerTema, type TemaGuardado } from '@/platform/temaGuardado';

import { cores, type Cores } from './tokens';

let escolha: TemaGuardado | undefined;
const ouvintes = new Set<() => void>();
const ler = () => (escolha === undefined ? (escolha = lerTema()) : escolha);
const assinar = (o: () => void) => {
  ouvintes.add(o);
  return () => ouvintes.delete(o);
};

export function escolherTema(tema: TemaGuardado): void {
  escolha = tema;
  guardarTema(tema);
  ouvintes.forEach((o) => o());
}

// Começa pelo tema do sistema; a escolha da pessoa, se houver, vale mais (ADR-021).
export function useTema(): { escuro: boolean; escolha: TemaGuardado } {
  const guardada = useSyncExternalStore(assinar, ler, ler);
  const sistema = useColorScheme();
  return { escuro: (guardada ?? sistema) === 'dark', escolha: guardada };
}

export function useCores(): Cores {
  return useTema().escuro ? cores.escuro : cores.claro;
}
