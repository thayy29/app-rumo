# Decision Log — Rumo

Registro só de acréscimo. Cada entrada: data, decisão, motivo, origem.

## 13/11/2026

- **Track Quick Flow.** 17 requisitos funcionais e 4 epics cabem em menos de 15 histórias. Origem: PM.
- **De 25 telas para 4 telas e 5 sheets.** Telas: Começar (2 passos), Hoje, Foco, Caminho. Sheets: dia difícil, travou, fechamento do bloco, semana, ajustes. O resto vira estado do Hoje. Motivo: cada tela é uma decisão a mais para quem tem TDAH. Origem: conselheiro, aceito.
- **Sem barra de abas.** O Hoje é a única casa; a mini-trilha abre o Caminho. Origem: conselheiro, aceito.
- **Sem tela de boas-vindas nem conta.** O logotipo e a frase vão para o passo 1 do começo. Origem: conselheiro e revisão anterior.
- **Começo em 2 passos.** Passo 1: tipo e o que estará pronto. Passo 2: caminho com as 3 paradas e os passos só da parada 1. O botão final começa o primeiro bloco. Origem: conselheiro, aceito.
- **Permissão de notificação depois do primeiro bloco**, com o horário do bloco como sugestão. Motivo: o iOS só deixa pedir uma vez e o pedido com contexto tem mais aceitação. Origem: conselheiro, aceito.
- **Fechamento do bloco numa sheet só** (Terminei, Ainda continua com "onde parei", Fiz outra coisa). Saem as telas Bloco feito, Você andou, Ainda continua e Fiz outra coisa. Origem: conselheiro, aceito.
- **Sai a classificação "desvio".** "Fiz outra coisa" vira passo ou vai para Pra depois. Origem: conselheiro, aceito.
- **"Fora do ritmo" sem escolha.** O app ajusta as datas sozinho e mostra desfazer. Motivo: três opções paralisam. Origem: conselheiro, aceito.
- **Travou com uma sugestão só** em vez de quatro. Origem: conselheiro, aceito.
- **Conquistas sai como tela.** Thayana tinha pedido uma tela com as metas concluídas. O conselheiro apontou que a linha acumulada mede esforço e contradiz o princípio de atribuição. Decisão: manter o valor pedido dentro do Caminho, com bandeiras nas paradas concluídas e a lista de objetivos concluídos. Origem: conselheiro; ajuste do PM para preservar o pedido.
- **Paradas nas semanas 3, 7 e 12** (antes 4, 8 e 12). Motivo: a primeira parada precisa chegar dentro da validação de 2 a 4 semanas. O conselheiro sugeriu semana 2; adotada a semana 3 para dar espaço a 4 a 6 passos. Origem: conselheiro, ajustado pelo PM.
- **Passo cabe em até 3 blocos.** Motivo: passo grande gera dias sem avanço visível. Origem: conselheiro, aceito.
- **Volta depois de 7+ dias replaneja sozinha**, com desfazer. Origem: conselheiro, aceito.
- **Validação pelo Expo Go, não TestFlight.** O conselheiro sugeriu TestFlight, que exige a conta paga da Apple; isso fere a restrição de custo zero. Pendente: provar notificação local e armazenamento no Expo Go. Origem: PM.
- **Tema escuro fica como Should (dentro do FR-016)**, não Could. Motivo: já está desenhado, foi pedido pela dona e custa pouco no nativo. Origem: PM, divergindo do conselheiro.
- **Celebrações de parada e dia 84 como Should**, em vez de Must. Motivo: a validação de 2 a 4 semanas talvez não chegue ao dia 84; a atribuição diária já cobre a recompensa. Origem: PM.

## 13/11/2026 — Arquitetura (architecture.md v1.0)

- **ADR-001** Expo + React Native + TypeScript estrito; só módulos nativos que já vêm no Expo Go; SDK = o que o Expo Go da loja suportar no spike. Origem: arquiteto.
- **ADR-002** SQLite local (expo-sqlite, WAL) com Drizzle ORM; toda ação é uma transação gravada antes do retorno visual. Origem: arquiteto.
- **ADR-003** Sem conta, sem rede, sem SDK de terceiros na v1; "Já tenho uma conta" fica oculto por flag. Origem: arquiteto.
- **ADR-004** Banco como verdade com consultas reativas; Zustand só para estado de UI efêmero. Origem: arquiteto.
- **ADR-005** Regras em domínio puro e testável; erros como Result com catálogo de textos sem culpa. Origem: arquiteto.
- **ADR-006** Termos do domínio em português; banco snake_case; UUID; instantes em ms; dia como YYYY-MM-DD. Origem: arquiteto.
- **ADR-007** expo-router com pilha única e sheets nativas (formSheet); sem abas. Origem: arquiteto.
- **ADR-008** Timer por carimbos + notificação local agendada; dia vira às 4h; no máximo 2 notificações pendentes. Origem: arquiteto.
- **ADR-009** Receitas em JSON validadas por Zod. Origem: arquiteto.
- **ADR-010** Tokens próprios + StyleSheet + Reanimated + SF Symbols; cor literal fora dos tokens reprova. Origem: arquiteto.
- **ADR-011** Distribuição: Expo Go; para testadoras, organização Expo + EAS Update gratuito (a provar no spike); se falhar, conta paga da Apple. Origem: arquiteto.
- **ADR-012** Métricas por tabela local de eventos, exportadas pela testadora, sem texto livre. Origem: arquiteto.
- **ADR-013** Dependências mínimas (drizzle, zustand, zod); lockfile; audit; Jest com 100% do domínio coberto. Origem: arquiteto.

## 24/11/2026 — Pivô v2: retomar estudo

- **Público estreitado para quem largou um curso online ou uma certificação.** A dor escolhida pela dona foi "comecei e larguei"; estudo e carreira foi o recorte pedido. Concursos ficam de fora por terem muitos planos prontos. Origem: dona, após análise crítica e varredura de concorrentes.
- **Sumário colado no lugar de receitas.** Cada linha vira tópico; linhas de módulo viram grupos. Resolve a quebra sem IA. Origem: PM, aceito pela dona.
- **Novo momento de valor: "até onde você foi" com a porcentagem já feita (FR-018).** Origem: PM.
- **Porcentagem de conteúdo passa a ser permitida.** Mede tópicos feitos, não esforço; streak e horas continuam proibidos. Origem: PM.
- **Sem IA na v2; IA entra depois para quem não tem sumário.** Origem: dona.
- **Pagamento único: grátis para 1 estudo; R$ 59 libera estudos ilimitados, ritmo por data de prova e exportação.** Origem: dona (pagamento único), PM (corte grátis/pago, aceito).
- **Compra dentro do app só depois da validação de uso.** Compras da Apple exigem conta paga e build próprio; a intenção de compra é medida por pré-venda fora do app. Origem: PM.
- **Telas v2 publicadas no mesmo canvas** (32 pranchetas): Começar ganha uma terceira etapa e o Progresso substitui o Caminho; nova sheet "Rumo completo". Origem: PM/UX.
- **Arquitetura precisa de atualização:** ADR-009 substituída por importador de sumário; nova ADR de compra única. Pendente. Origem: PM.

## 25/11/2026 — Spike da semana 1 concluído

- **Os 5 testes passaram no iPhone da dona** (banco local sobrevive a fechar à força, importador de sumário, timer por carimbos com aviso de fim, notificações locais com o app fechado, sheet nativa). Base técnica confirmada no Expo Go. Origem: dona.
- **Projeto no Expo SDK 58** (React Native 0.88): o Expo Go da App Store já está no 58 e recusou o projeto no 57. Origem: teste da dona.
- **Login da Expo:** a conta precisa estar com e-mail verificado ou com senha; o login por código de e-mail não funciona antes da verificação. Origem: dona.
- **Repositório:** github.com/thayy29/app-rumo, branch `spike/semana-1`. Origem: dona.
- **v0.1 sai grátis, sem tela de compra.** Usuárias reais antes de cobrar; a compra única entra numa versão seguinte. Escopo da v0.1: Começar (estudo + sumário), Até onde você foi, Hoje, Foco com fechamento, Progresso. Origem: dona (24/11).

## 25/11/2026 — Importação pelo link e correções da semana 2

- **Importar pelo link do guia de certificação Microsoft (ADR-014).** O app baixa a página do guia que a pessoa colou e lê áreas e subtemas no aparelho, sem IA e sem servidor. Única saída de rede do app; nenhum dado da pessoa é enviado. Motivo: colar o sumário inteiro no celular é trabalhoso (caso real da AI-103). Origem: dona (ideia e escolha da opção A).
- **Subtemas viram tópicos; objetivos viram "o que estudar".** AI-103: 5 módulos e cerca de 18 tópicos, em vez de cerca de 64 itens. Origem: dona.
- **Colar texto fica mais tolerante (ADR-015, substitui ADR-009).** Ao colar a página inteira de um guia, lê só "Habilidades medidas"; descarta "Observação" e parágrafos; peso na prova "(25–30%)" vira módulo. Motivo: no teste, a introdução da página virou tópicos. Origem: teste da dona.
- **Teclado:** o conteúdo das telas passa a rolar acima do botão; o botão não cobre mais o campo. Origem: teste da dona.

## 25/11/2026 — Campo único de importação (revisão)

- **Um campo só para link ou texto, com mensagem que muda conforme o que foi colado.** Sai o botão "É uma certificação Microsoft · usar o link", que fazia o app parecer exclusivo de certificações Microsoft. Origem: dona.
- **Links de qualquer site.** Leitura no aparelho por dados estruturados (schema.org/Course) e pela estrutura da página; Microsoft mantém leitura própria. Páginas com login ou montadas por JavaScript pedem a lista colada. Origem: dona ("funcionalidade core").
- **Link colado no meio de um texto não vira tópico.** Motivo: no teste, a URL virou o único tópico. Origem: teste da dona.
- **Prévia da organização antes de continuar** (dois primeiros módulos e três tópicos de cada). Origem: PM.
- **Fluxo Produtivo, estudado pelas apostilas (sem inspecionar o app):** a quebra macro/micro é manual sobre um modelo fixo de etapas; para projetos confusos, um agente GPT fora do app devolve o esqueleto. Conclusão: a organização robusta de qualquer conteúdo pede IA; fica como próxima decisão. Origem: análise pedida pela dona.

## 27/11/2026 — v3: Rumo para finalizar tracks

- **Novo foco: terminar tracks de house, deep house e UK garage.** Projeto pessoal e de portfólio; a dona é a primeira usuária; sem meta de renda e sem cobrança. Origem: dona.
- **Quebra em 8 fases e tarefas de 25 minutos, vinda de uma base de conhecimento, sem IA (ADR-016).** Mais fundo onde a dona trava: arranjo e automação. Base escrita a partir do Guia de Produção Musical dela no Notion. Origem: dona e PM.
- **"Terminada" = WAV exportado com mix e master básicas.** Lançamento e divulgação ficam fora. Origem: dona.
- **Nome continua Rumo** (Outro foi descartado: em português lê-se como a palavra comum). **Mascote: Knob.** Origem: dona.
- **Ableton: locators na v1 (ADR-018), leitura do .als na v2 (ADR-019).** Max for Live fica para depois. Origem: dona, PM.
- **Estética de estúdio inspirada no Ableton, sem copiar marca (ADR-020).** Origem: dona.
- **LOOP2TRACK (Max for Live) analisado:** resolve a forma do arranjo em segundos, mas não copia automação, não tem garage nem deep house e para no arranjo. O Rumo cobre vida, automação, mix, master e a sessão. Origem: análise pedida pela dona.
- **Importação de curso (ADR-014, ADR-015) sai.** O app volta a não fazer requisição de rede. Origem: PM.
- **O teste de 14 dias com família e amigos cai;** a métrica passa a ser a dona terminar a primeira track em até 30 dias. Origem: dona.

## 22/12/2026 — Rumo na identidade visual th

- **O Rumo passa a usar a identidade th v2.0 (ADR-021):** cores, fontes, componentes Seixo, movimento, logo e ícones. Origem: dona.
- **Meio-termo entre as duas identidades:** a th dá a forma; o Rumo dá o Knob, as 10 entregas em volta dele e a onda do arranjo da track. Motivo: parecer da família sem perder a personalidade. Origem: dona (pedido), design (solução).
- **Sai a cor por fase e o tema sempre escuro.** Entram claro e escuro, com escolha em Mais > Aparência. Origem: documento da identidade.
- **O ícone do app é o símbolo th.** Origem: documento da identidade.
- **"Anel colorido com as 8 fases" vira "Anel colorido em volta":** o anel não representa mais as fases. Origem: design.

## 23/12/2026 — Navegação guiada para o primeiro teste com outra pessoa

- **A jornada numerada fica sempre no Hoje.** As 10 entregas em 3 etapas, com o que já foi, onde a track está e o que vem depois; tocar abre a Trilha. Motivo: outra pessoa vai usar sem explicação. Origem: dona (enumerar as etapas).
- **O Início explica o app em três passos e a track nova é criada em dois.** O segundo pergunta qual é a primeira entrega que ainda falta, por extenso, no lugar da grade só com números. Origem: PM.
- **Tela "Entrega feita" entre uma entrega e outra.** Antes o Hoje trocava de entrega em silêncio. Origem: PM.
- **Uma entrega concluída pode ser reaberta** (na tela "Entrega feita" ou na Trilha), até a track ir ao ar. Muda a regra de que as entregas passadas são só para ver. Motivo: um toque errado não tinha volta. Origem: PM, a confirmar com a dona.
- **O bloco aberto pertence à track dele** e o diagnóstico de um WAV novo não mexe mais na track aberta. Motivo: os dois casos alteravam a track errada. Origem: revisão funcional.
- **Vocabulário:** entrega (não fase) e bloco (não sessão). O nível "Finalizadora" vira "Primeira no ar". Origem: PM.

## 23/12/2026 — O progresso de quem usa não se perde nas atualizações

- **Nenhuma mudança apaga o que está salvo no aparelho (ADR-022).** Mudança de banco só acrescenta, com testes e travas na publicação. Motivo: o Lucas e outras pessoas usam o link enquanto o app muda. Origem: dona.

## 23/12/2026 — Alternar entre tracks, com até 3 em andamento

- **Um bloco aberto não prende mais a pessoa na track.** Dá para escolher a música pela etapa que se quer fazer no dia; começar um bloco em outra encerra o primeiro, sem concluir a entrega. Motivo: o que importa é progredir, não ficar numa track só. Origem: dona.
- **No máximo 3 tracks em andamento.** Para abrir a quarta, uma fica guardada e volta de onde parou. Quem já tinha mais não perde nenhuma. Origem: PM (limite), aceito pela dona. Usa a coluna `arquivada_em`, sem migração.
- **A regra "uma música por vez" sai do método.** Origem: consequência da decisão acima.
- **O prazo de 10 dias conta só os dias trabalhados na track,** não os corridos. Motivo: quem alterna entre três músicas via prazo vencido nas que estavam paradas. Origem: dona (aceitou a proposta).

## 23/12/2026 — Opções da track

- **Dá para apagar, guardar, renomear e mudar o BPM de uma track,** pelo botão de três pontos na aba Tracks. Apagar pede confirmação e não tem volta. Origem: dona (apagar); PM (o resto, que não tinha tela).

## 23/12/2026 — Uma tela, um assunto, sem rolar

- **Cada tela cabe inteira no iPhone 17,** no Safari e pelo ícone. Rolar fica só para o que cresce sem limite (muitas tracks ou tarefas próprias) ou texto muito grande. Listas longas abrem uma linha por vez. Origem: dona.
- **Durante o bloco aparece um passo por vez,** com "pronto quando" no fim. Motivo: faltava guia e a lista inteira não cabia. Origem: dona (problema), PM (solução).
- **A aba Mais cai de 8 itens para 3.** Mapa e Automações ficam dentro da entrega que os usa; Trilha, pela jornada do Hoje; Travei, na entrega e no bloco; o diagnóstico, na Trilha e na track nova. Origem: dona.
- **Uma tela só para cada entrega** (Passos, Dicas, Sua lista), no lugar do "Como fazer" do Hoje, da edição na Trilha e da lista do Guia. Origem: PM.

## 23/12/2026 — Apagar deslizando e telas em todo iPhone

- **Deslizar a track para a esquerda mostra Apagar,** como nos apps da Apple. Continua pedindo confirmação, porque não tem volta. As opções da track também apagam, para quem usa VoiceOver. Origem: dona.
- **As telas se ajustam ao espaço que sobra** e são conferidas em 18 tamanhos de iPhone, do 375 × 629 ao 17 Pro Max. Motivo: no iPhone 17 pelo Safari sobram 681 pontos, e o teste anterior usava 714. Os tamanhos vieram dos modelos mais usados: 17, 17 Pro, 17 Pro Max e 13 no mundo (TelemetryDeck, nov/2026); 13, 15, 11 e 14 no Brasil (consertos do Grupo PLL, jan a ago/2026). Origem: dona.
- **O Hoje mostra uma frase de contexto por vez,** a mais útil para o momento. Origem: PM.
- **Apagar sai do vermelho e usa a tinta da marca,** numa pílula como os outros botões; a linha da track aberta perde a faixa cinza e fica só com o número aceso. Motivo: a identidade th não tem vermelho e o bloco reto parecia de outro app. Origem: dona.

## 26/12/2026 — Revisão para terminar uma track de verdade

- **Os problemas da v0.1 têm lugar:** anotados no Movimento, aparecem no Pré-mix para corrigir. Até 3, com o minuto. Motivo: o passo pedia para anotar e o Pré-mix pedia para corrigir, sem lista em nenhum dos dois. Origem: PM.
- **O app lembra o ponto exato:** o passo atual e as automações já desenhadas ficam salvos entre blocos e dias. Origem: PM.
- **Quando o tempo acaba, dá para emendar mais 25 min** sem sair do bloco. Na web, a tela fica acesa e um som curto marca o fim. Motivo: na web não há aviso com o app fechado. Origem: PM.
- **Cópias automáticas num segundo lugar do navegador,** do começo dos últimos 3 dias de uso e de antes da última mudança de banco. Se o navegador perder o banco, a última cópia volta sozinha; um banco vazio nunca troca uma cópia boa. Em Mais, dá para salvar e restaurar um arquivo. Motivo: a dona abriu o app sem tracks e pediu que nenhuma atualização perca nada. Origem: dona.
- **Passos conferidos com o manual do Live 12 e as regras do SoundCloud:** desativar clipe é a tecla 0, capa de até 2 MB, limiter desligado no Ganho. Origem: PM.
- **Nada é publicado enquanto a dona termina a track** (4 dias a partir de 26/12). Origem: dona.

## 26/12/2026 — Importar uma track já começada

- **O Início oferece dois caminhos: começar ou importar o áudio** de uma track em andamento. Motivo: quase todo produtor chega com uma música começada. Origem: dona.
- **O áudio mostra a forma da música; a pessoa diz o que falta.** Automação e mix não dá para medir pelo som, e a estimativa antiga pulava essas entregas numa track arranjada e sem master. Origem: PM.
- **O visor desenha a onda da própria track,** no lugar da caixa de arrastar arquivo. Origem: dona (pedido de cuidado visual), design (solução).
- **Entram MP3, M4A e AIFF na web,** pelo decodificador do navegador. O projeto do Ableton (.als) fica para depois (ADR-019). Origem: PM.
- **Exceção ao congelamento de publicações:** a dona pediu esta mudança antes de começar a usar. Origem: dona.

## 26/12/2026 — Problemas sem limite e Pré-mix com stems

- **A lista de problemas da v0.1 não tem mais limite de 3** e aceita uma lista colada, um problema por linha. Origem: dona.
- **O Pré-mix termina com os stems exportados.** Ordem: corrigir e congelar, salvar como PREMIX, tirar o que é mix, zerar grupos e faders, exportar. Os 5 grupos passam para o Ganho, num projeto novo. Motivo: junta o método da dona no Notion com o do app; antes, um pedia para montar grupos e o outro para desfazer. Origem: dona (etapas), PM (ordem).
