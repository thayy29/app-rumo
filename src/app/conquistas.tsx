import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { ESTILO } from '@/base';
import { NIVEIS, nivelPara, porMes, subiuDeNivel } from '@/domain/nivel';
import { useNivel } from '@/features/useNivel';
import { Barra, Cartao, Destaque, Grupo, Rotulo, Tela } from '@/ui/componentes';
import { Chips, Separador, Topo } from '@/ui/estudio';
import { Knob } from '@/ui/Knob';
import { Simbolo } from '@/ui/Simbolo';
import { espaco, tipo } from '@/ui/tokens';
import { useTelaBaixa } from '@/ui/telaBaixa';
import { useCores } from '@/ui/useCores';
import { voltarOuHoje } from '@/ui/voltar';

// Conquistas: tracks terminadas, o gráfico por mês e os níveis que vestem o Knob.
// Aberta logo depois de concluir uma track, comemora (e mostra o upgrade, se subiu).
export default function Conquistas() {
  const c = useCores();
  const baixa = useTelaBaixa();
  const { antes, depois } = useLocalSearchParams<{ antes?: string; depois?: string }>();
  const { terminadas, nivel, proximo } = useNivel();
  const [agora] = useState(() => Date.now());
  const total = terminadas.length;
  const meses = porMes(
    terminadas.map((t) => t.terminadaEm ?? 0),
    agora,
  );
  const maior = Math.max(1, ...meses.map((m) => m.total));
  const acabou = depois !== undefined && Number(depois) > Number(antes);
  const subiu = acabou && subiuDeNivel(Number(antes), Number(depois));
  const faltam = proximo ? proximo.minimo - total : 0;
  const base = nivelPara(total).minimo;
  const [aba, setAba] = useState<'nivel' | 'todos' | 'noar'>('nivel');

  return (
    <Tela>
      <Topo titulo="Conquistas" apoio={total === 1 ? '1 track terminada' : `${total} tracks terminadas`} aoVoltar={voltarOuHoje} />

      <Chips
        rotulo="Assunto"
        opcoes={[
          { id: 'nivel', nome: 'Seu nível' },
          { id: 'todos', nome: 'Níveis' },
          { id: 'noar', nome: 'No ar' },
        ]}
        valor={aba}
        aoEscolher={setAba}
      />

      {aba === 'nivel' ? (
      <Cartao estilo={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}>
        <Knob tamanho={baixa ? 128 : 184} expressao={acabou ? 'feliz' : 'neutro'} valor={1} gira={acabou} upgrade={nivel.upgrade} />
        {acabou ? (
          <Text style={[tipo.titulo2, { color: c.texto, textAlign: 'center' }]}>
            {subiu ? (
              <>
                Subiu de nível! <Destaque>{nivel.ganho}</Destaque>
              </>
            ) : (
              <>
                Track terminada. <Destaque>Mais uma no mundo.</Destaque>
              </>
            )}
          </Text>
        ) : null}
        <Text style={[tipo.corpoForte, { color: c.destaque }]}>{nivel.nome}</Text>
        {proximo ? (
          <View style={{ alignSelf: 'stretch', gap: 6 }}>
            <Barra porcento={Math.round(((total - base) / (proximo.minimo - base)) * 100)} />
            <Text style={[tipo.nota, { color: c.apoio, textAlign: 'center' }]}>
              {faltam === 1 ? 'Falta 1 track' : `Faltam ${faltam} tracks`} para {proximo.nome}: {proximo.ganho}
            </Text>
          </View>
        ) : (
          <Text style={[tipo.nota, { color: c.apoio }]}>Nível máximo. O Knob está completo.</Text>
        )}
      </Cartao>
      ) : aba === 'todos' ? (
      <Grupo>
        {NIVEIS.map((n, i) => {
          const ganho = total >= n.minimo;
          return (
            <View key={n.indice}>
              {i > 0 ? <Separador /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: espaco.m, paddingVertical: 10, paddingHorizontal: 20 }}>
                <Knob tamanho={48} valor={ganho ? 1 : 0} upgrade={n.upgrade} expressao={ganho ? 'feliz' : 'calmo'} />
                <View style={{ flex: 1 }}>
                  <Text style={[tipo.corpoForte, { color: c.texto }]}>{n.nome}</Text>
                  <Text style={[tipo.nota, { color: c.apoio }]}>
                    {n.minimo === 0 ? 'Começo' : n.minimo === 1 ? '1 track' : `${n.minimo} tracks`} · {n.ganho}
                  </Text>
                </View>
                <Simbolo name={ganho ? 'checkmark' : 'lock'} size={16} tintColor={ganho ? c.destaque : c.apoio} weight={ganho ? 'semibold' : 'regular'} />
              </View>
            </View>
          );
        })}
      </Grupo>
      ) : (
      <>
      <Rotulo>Tracks por mês</Rotulo>
      <Cartao>
        <View
          accessible
          accessibilityLabel={`Tracks terminadas por mês: ${meses.map((m) => `${m.rotulo} ${m.total}`).join(', ')}`}
          style={{ flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 10 }}
        >
          {meses.map((m) => (
            <View key={m.rotulo} style={{ flex: 1, alignItems: 'center', gap: 6, height: '100%', justifyContent: 'flex-end' }}>
              <Text style={[tipo.mono, { color: m.total ? c.texto : c.apoio }]}>{m.total}</Text>
              <View style={{ alignSelf: 'stretch', height: `${Math.max(4, (m.total / maior) * 54)}%`, borderRadius: 8, backgroundColor: m.total ? c.ponto : c.linha }} />
              <Text style={[tipo.nota, { color: c.apoio }]}>{m.rotulo}</Text>
            </View>
          ))}
        </View>
      </Cartao>
      {terminadas.length > 0 ? (
        <>
          <Grupo>
            {terminadas.map((t, i) => (
              <View key={t.id}>
                {i > 0 ? <Separador /> : null}
                <View style={{ paddingVertical: 12, paddingHorizontal: 20 }}>
                  <Text style={[tipo.corpoForte, { color: c.texto }]}>{t.nome}</Text>
                  <Text style={[tipo.nota, { color: c.apoio }]}>
                    {ESTILO[t.estilo].nome} · {t.terminadaEm ? new Date(t.terminadaEm).toLocaleDateString('pt-BR') : ''}
                  </Text>
                  {t.aprendizado ? <Text style={[tipo.nota, { color: c.texto, marginTop: 2 }]}>Aprendi: {t.aprendizado}</Text> : null}
                </View>
              </View>
            ))}
          </Grupo>
        </>
      ) : null}
      </>
      )}
    </Tela>
  );
}
