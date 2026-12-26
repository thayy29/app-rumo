import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { confirmar } from '@/platform/confirmar';
import { copiasAutomaticas, escolherCopia, restaurarCopia, salvarCopia, type CopiaAutomatica } from '@/platform/copia';
import { Botao, Grupo, Secao, Tela } from '@/ui/componentes';
import { Separador, Topo } from '@/ui/estudio';
import { tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Cópia do progresso: um arquivo com tudo, para trocar de celular ou se precaver.
export default function Copia() {
  const c = useCores();
  const [aviso, setAviso] = useState('');
  const [copias, setCopias] = useState<CopiaAutomatica[]>([]);
  useEffect(() => {
    void copiasAutomaticas().then(setCopias);
  }, []);

  async function salvar() {
    setAviso((await salvarCopia()) ? 'Cópia pronta. Guarde em Arquivos ou no iCloud.' : '');
  }

  async function restaurarArquivo() {
    const texto = await escolherCopia();
    if (texto) await restaurar(texto);
  }

  async function restaurar(texto: string) {
    const sim = await confirmar({
      titulo: 'Restaurar esta cópia?',
      mensagem: 'As tracks e o progresso deste aparelho dão lugar aos da cópia.',
      confirmar: 'Restaurar',
    });
    if (!sim) return;
    const r = await restaurarCopia(texto);
    if (r === 'invalida') setAviso('Este arquivo não é uma cópia do Rumo. Nada mudou.');
    if (r === 'mais-nova') setAviso('Esta cópia é de uma versão mais nova do Rumo. Atualize o app e tente de novo.');
  }

  return (
    <Tela rodape={<Botao onPress={salvar}>Salvar um arquivo</Botao>}>
      <Topo titulo="Cópia do progresso" apoio="Fica tudo neste aparelho. Salve um arquivo antes de trocar de celular." aoVoltar={voltarOuHoje} />
      {copias.length > 0 ? (
        <Secao titulo="Cópias automáticas">
          <Grupo>
            {copias.map((k, i) => (
              <View key={k.chave}>
                {i > 0 ? <Separador /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Restaurar a cópia de ${k.quando}: ${k.tracks}`}
                  onPress={() => restaurar(k.texto)}
                  style={({ pressed }) => ({ minHeight: 56, paddingVertical: 8, paddingHorizontal: 20, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
                >
                  <Text numberOfLines={1} style={[tipo.corpo, { color: c.texto }]}>
                    {k.tracks}
                  </Text>
                  <Text style={[tipo.nota, { color: c.apoio }]}>{k.quando}</Text>
                </Pressable>
              </View>
            ))}
          </Grupo>
        </Secao>
      ) : null}
      <View style={{ alignItems: 'center' }}>
        <Botao tipo="texto" onPress={restaurarArquivo}>
          Restaurar de um arquivo
        </Botao>
      </View>
      {aviso ? (
        <Text accessibilityLiveRegion="polite" style={[tipo.subtitulo, { color: c.texto, textAlign: 'center' }]}>
          {aviso}
        </Text>
      ) : null}
    </Tela>
  );
}
