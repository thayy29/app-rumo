import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { FASE, FASES, REGRAS, SECAO, SECOES } from '@/base';
import { Botao, Cartao, Grupo, Tela } from '@/ui/componentes';
import { Chips, Separador, Topo } from '@/ui/estudio';
import { corDaFase, espaco, tipo } from '@/ui/tokens';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

type Aba = 'entregas' | 'secoes' | 'regras';

// Guia do Método Rumo: as 10 entregas, as seções da track e as regras anti-perfeição.
export default function Guia() {
  const c = useCores();
  const [aba, setAba] = useState<Aba>('entregas');
  const [aberta, setAberta] = useState<string | null>(null);

  return (
    <Tela rodape={<Botao onPress={() => router.push('/diagnostico')}>Descobrir minha entrega pelo WAV</Botao>}>
      <Topo titulo="Método Rumo" apoio="10 entregas até o SoundCloud" aoVoltar={voltarOuHoje} />
      <Chips
        rotulo="Assunto"
        opcoes={[
          { id: 'entregas', nome: 'Entregas' },
          { id: 'secoes', nome: 'Seções' },
          { id: 'regras', nome: 'Regras' },
        ]}
        valor={aba}
        aoEscolher={(a) => {
          setAba(a);
          setAberta(null);
        }}
      />

      {aba === 'entregas' ? (
        <Grupo>
          {FASES.map((f, i) => {
            const info = FASE[f];
            const expandida = aberta === f;
            return (
              <View key={f}>
                {i > 0 ? <Separador /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ expanded: expandida }}
                  onPress={() => setAberta(expandida ? null : f)}
                  style={{ flexDirection: 'row', gap: espaco.m, paddingVertical: 14, paddingHorizontal: espaco.l }}
                >
                  <View style={{ width: 26, height: 26, borderRadius: 7, backgroundColor: corDaFase[f], alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={[tipo.nota, { color: c.acaoTexto, fontWeight: '800' }]}>{info.numero}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={[tipo.corpoForte, { color: c.texto }]}>
                      {info.nome} <Text style={[tipo.nota, { color: c.apoio }]}>{info.etapa}</Text>
                    </Text>
                    <Text style={[tipo.nota, { color: c.apoio }]}>{info.entrega}</Text>
                    {expandida ? (
                      <View style={{ gap: 6, marginTop: 4 }}>
                        <Text style={[tipo.subtitulo, { color: c.texto }]}>{info.explicacao}</Text>
                        <Text style={[tipo.nota, { color: corDaFase[f], fontWeight: '700' }]}>Limite: {info.limite}</Text>
                      </View>
                    ) : null}
                  </View>
                </Pressable>
              </View>
            );
          })}
        </Grupo>
      ) : aba === 'secoes' ? (
        <>
          <Cartao>
            <Text style={[tipo.subtitulo, { color: c.texto }]}>Músicas de pista andam em blocos de 8, 16 e 32 compassos. Cada seção tem um papel na energia.</Text>
          </Cartao>
          <Grupo>
            {SECOES.map((s, i) => (
              <View key={s}>
                {i > 0 ? <Separador /> : null}
                <View style={{ paddingVertical: 14, paddingHorizontal: espaco.l, gap: 4 }}>
                  <Text style={[tipo.corpoForte, { color: corDaFase.esqueleto }]}>{s}</Text>
                  <Text style={[tipo.subtitulo, { color: c.texto }]}>{SECAO[s].papel}</Text>
                  <Text style={[tipo.nota, { color: c.apoio }]}>Como reconhecer: {SECAO[s].comoReconhecer}</Text>
                </View>
              </View>
            ))}
          </Grupo>
        </>
      ) : (
        <Grupo>
          {REGRAS.map((r, i) => (
            <View key={r}>
              {i > 0 ? <Separador /> : null}
              <Text style={[tipo.corpoForte, { color: c.texto, paddingVertical: 14, paddingHorizontal: espaco.l }]}>{r}</Text>
            </View>
          ))}
        </Grupo>
      )}
    </Tela>
  );
}
