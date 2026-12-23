import { useEffect, useRef, useState } from 'react';
import { Modal, Text, View } from 'react-native';

import { responder, usePergunta } from '@/platform/confirmar';

import { Botao } from './componentes';
import type { BotaoRef } from './Toque';
import { espaco, raio, tipo } from './tokens';
import { useCores } from './useCores';

// Confirmação (t-dialog): fica na raiz do app e aparece quando alguém chama confirmar().
// O foco começa no botão que não muda nada.
export function Dialogo() {
  const c = useCores();
  const pergunta = usePergunta();
  const manter = useRef<BotaoRef>(null);
  // Guarda o último texto para ele não sumir enquanto o diálogo fecha.
  const [ultima, setUltima] = useState(pergunta);
  if (pergunta && pergunta !== ultima) setUltima(pergunta);

  useEffect(() => {
    if (!pergunta) return;
    const id = setTimeout(() => manter.current?.focus(), 60);
    return () => clearTimeout(id);
  }, [pergunta]);

  return (
    <Modal visible={pergunta !== null} transparent animationType="fade" onRequestClose={() => responder(false)}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: espaco.xl, backgroundColor: c.fundoDialogo }}>
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={{ width: '100%', maxWidth: 440, padding: espaco.xl, borderRadius: raio.painel, backgroundColor: c.fundo, backgroundImage: c.face }}
        >
          <Text accessibilityRole="header" style={[tipo.titulo2, { color: c.texto, marginBottom: 8 }]}>
            {ultima?.titulo}
          </Text>
          <Text style={[tipo.subtitulo, { color: c.apoio, marginBottom: espaco.xl }]}>{ultima?.mensagem}</Text>
          <View style={{ gap: 18 }}>
            <Botao tipo={ultima?.destrutivo ? 'perigo' : 'principal'} onPress={() => responder(true)}>
              {ultima?.confirmar}
            </Botao>
            {ultima?.soAviso ? null : (
              <Botao refBotao={manter} tipo="secundario" onPress={() => responder(false)}>
                Cancelar
              </Botao>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
