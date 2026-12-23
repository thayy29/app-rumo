import { useEffect } from 'react';

import { aoFalharAoSalvar, CHAVE } from '@/data/db.web';

import { confirmar } from './confirmar';

// Na web o progresso mora no navegador (ADR-022). Três cuidados:
// 1. pedir que ele não apague os dados sozinho quando faltar espaço;
// 2. avisar quando não conseguir salvar, em vez de perder em silêncio;
// 3. com o app aberto em duas abas, recarregar a que ficou para trás, para ela não gravar
//    a versão antiga por cima da nova.
export function useProtegerDados(): void {
  useEffect(() => {
    void navigator.storage?.persist?.().catch(() => undefined);

    let avisou = false;
    aoFalharAoSalvar(() => {
      if (avisou) return;
      avisou = true;
      void confirmar({
        titulo: 'Seu progresso não está sendo salvo',
        mensagem: 'O navegador está sem espaço ou em modo privado. Se fechar agora, você perde o que fizer daqui em diante. Libere espaço ou abra fora do modo privado.',
        confirmar: 'Entendi',
        soAviso: true,
      });
    });

    const outraAba = (e: StorageEvent) => {
      if (e.key === CHAVE && e.newValue) window.location.reload();
    };
    window.addEventListener('storage', outraAba);
    return () => {
      aoFalharAoSalvar(null);
      window.removeEventListener('storage', outraAba);
    };
  }, []);
}
