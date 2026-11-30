# Invest World — Aprenda · Jogue · Invista

Plataforma gamificada de educação financeira no navegador (computador e celular). O jogador controla um avatar em uma cidade 3D, entra em prédios temáticos, assiste a mini-aulas narradas, cumpre missões e usa um **celular virtual** para cuidar da sua vida financeira, sempre com **dinheiro fictício (IW$)**.

> Todos os valores, empresas, ativos, cotações e notícias são fictícios, parte de uma simulação educacional. O jogo não realiza investimentos reais nem faz recomendações.

## Como rodar

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

O build gera um site estático em `dist/`, pronto para Vercel (veja `vercel.json`). A pasta `api/` tem a função da Vercel que gera a voz do Lume.

### Voz do Lume (ElevenLabs)

A voz do Lume vem da ElevenLabs, com uma voz **feminina** e uma **masculina** em cada idioma (PT, EN, ES), escolhidas em ⚙️ Configurações → Voz. A chave nunca vai para o navegador: o jogo chama `/api/tts` e a função fala com a ElevenLabs.

Na Vercel (Settings → Environment Variables):

| Variável | Para quê |
| --- | --- |
| `ELEVENLABS_API_KEY` | Obrigatória. Sem ela o Lume usa a voz do aparelho. |
| `ELEVEN_VOICE_PT_F`, `ELEVEN_VOICE_PT_M`, `ELEVEN_VOICE_EN_F`, `ELEVEN_VOICE_EN_M`, `ELEVEN_VOICE_ES_F`, `ELEVEN_VOICE_ES_M` | Opcionais: IDs das vozes (padrão: Sarah e Daniel). |
| `ELEVEN_MODEL` | Opcional (padrão `eleven_multilingual_v2`). |

## O que existe no jogo

- **Tela inicial**: Continuar, Novo Mundo de Investidor, Biblioteca Financeira, Personalizar Avatar e Chamar Amigos.
- **Duas jornadas**
  - **Curta (≈15 min, hackathon)**: missão guiada *Meu Primeiro Investimento Internacional*, com teste inicial, cota (Mundo Tech com 100 cotas), tokenização e registro em blockchain, carteira, risco (perda simulada e golpe), perfil de investidor, câmbio, carteira internacional por cenários, comparação ação × cota × token, explicação com as próprias palavras, teste final, relatório e a conquista **Investidor Global**.
  - **Completa**: cidade aberta com 9 ambientes, 14 aulas, missões, conquistas e ambientes liberados por nível. Também tem testes inicial e final.
- **Visual**: tela inicial no layout da arte de referência, personagens ilustrados selecionáveis (pasta `public/art`, recortados das imagens do projeto) e ilustrações dos ambientes nos cartões "Entrar", no mapa e no topo de cada prédio.
- **Cidade 3D futurista** (Three.js), em vista isométrica, com vidro refletivo, torres curvas, domos, neon, hologramas, telões de cotações, monotrilho, carros voadores e uma megacidade ao fundo: Cidade do Dinheiro, Banco e Tesouro, Centro Financeiro (Bolsa), Distrito Empresarial, Mundo Digital, Centro de Câmbio, Centro Global, Economia Global Conectada e Biblioteca. Dá para jogar com teclado (WASD/setas), toque/clique no chão ou joystick no celular.
- **Cidade do Dinheiro** (o maior bairro): arco de entrada, **Avenida do Dinheiro** com a fachada de todas as empresas da Bolsa, **Rua do Bairro** com pequenos negócios, casas e a **Minha Casa** (seu quarto: cama, escrivaninha, computador, cofrinho, guarda-roupa e mural), e a praça com Mercado, Restaurante e um **Shopping** com lojas de marcas. Suas empresas aparecem na avenida, no shopping ou na rua do bairro, conforme o ponto escolhido. Restaurante, Mercado e lojas do shopping são de empresas com ações na Bolsa.
- **Moradores (NPCs)** com os mesmos personagens ilustrados, andando pela cidade toda e falando sobre educação financeira. Ao conversar, cada um mostra o patrimônio (calculado com as cotações do dia), a estratégia, o perfil e as empresas de que é dono ou acionista.
- **Personagens em 3D**: a própria ilustração "inflada" em volume, com luz e sombra.
- **Celular virtual** com 11 apps integrados: Minha Carteira, Banco, Bolsa de Valores, Tesouro, Câmbio, Minha Empresa, Mercado de Cotas, Notícias, Metas, Minha Jornada e Biblioteca.
- **Planeta Lume**: o mapa-múndi é o próprio Lume, um globo 3D com rosto e antena que você gira e que pode ser desdobrado em mapa plano. São **12 cidades** em países fictícios, cada uma com bolsa, economia e arquitetura próprias (incluindo Fiordelux, Oásis Dourado, Rio Esmeralda, Portomar, Trigal e Porto Lunar): República de Solara (tropical, telhados verdes e painéis solares), Techvânia (neon), Valorum (clássico, pedra e cúpulas douradas), Montesul (industrial, chaminés e treliças), Ilhas Coral (praia, velas e piscinas) e Nippora (telhados de pagode, lanternas e portal torii).
- **Bolsa de Valores** (mecânica central): ações, ETFs, FIIs, RSDRs (DRs da República de Solara) e índices fictícios de Solara, EUA, Europa e Ásia. Inclui gráficos, comparador, compra e venda, pregão ao vivo e uma faixa de cotações na cidade. Ativos estrangeiros pedem moeda estrangeira (câmbio com spread).
- **Economia dinâmica**: cada dia de jogo dura cerca de 1 segundo na cidade, fica 3× mais lento dentro dos prédios e no celular e para durante os testes (o calendário mostra o mês); as cotações mudam todo dia e cerca de 3 vezes por mês chega **uma notícia nova**, de um banco de **177 notícias** que não se repetem na mesma partida. Cada notícia afeta setores, mercados, câmbio, Selic, inflação, a demanda das empresas e as cotas tokenizadas.
- **Empreendedorismo e cotas tokenizadas** (mecânica central): o jogador pode ter várias empresas e abrir capital (dividir em ações) pagando as taxas da Bolsa (listagem, coordenador, registro e anuidade); toda compra e venda de ações paga 0,03% de taxa de negociação. O jogador cria a empresa (segmento, ponto, capital social) e cuida de preço, estoque, melhorias, resultados diários e histórico de decisões. Depois **tokeniza** a empresa, escolhendo total de cotas, quantas ficam com o dono e o preço inicial, e distribui resultados proporcionalmente. Toda operação vai para um **registro em blockchain educativo**, com hashes SHA-256 reais, que mostra a cadeia "quebrando" quando alguém tenta adulterar um bloco.
- **Multiplayer peer-to-peer** (WebRTC via PeerJS): salas com código e link de convite, avatares dos amigos andando na cidade e chat. Cada jogador vê a empresa dos outros no Mercado de Cotas (selo P2P) e pode **comprar e vender cotas entre jogadores**; o navegador do dono valida cada operação. Há também um modo local (várias abas do mesmo navegador) para testes.
- **Lume, o guia**: chat flutuante com uma **IA local** que roda 100% no navegador, sem servidor. Ela combina:
  - busca BM25 em português, com radicais e sinônimos, sobre a Biblioteca, o glossário e cerca de 70 perguntas frequentes;
  - intenções reconhecidas (próximo passo, saldo, quiz, recusa de recomendações) e calculadoras (juros simples/compostos, câmbio, % de cotas, inflação);
  - memória de contexto ("dá um exemplo", "explica mais simples");
  - dicas automáticas ao entrar em prédios e apps.
- **Curso unificado em 25 módulos e 30 aulas**: cada módulo junta as aulas do tema, as leituras e sempre os mesmos **6 conteúdos** (cotas, registro, blockchain, tokenização, carteira e offshore), que também fecham cada mini-aula. Abas próprias para **Investimento Nacional** e **Investimento Internacional** (com offshore e o básico para investimento internacional).
- **Biblioteca Financeira**: 8 módulos e 39 conteúdos, cada um com explicação simples, analogia, ilustração, situação prática e pergunta. Inclui mini-aulas em "vídeo" narradas por voz (Web Speech API), glossário, simuladores (juros, inflação, câmbio, carteira, cotas), comparadores, quizzes e progresso.
- **Banco de 230 questões** de 4 alternativas sobre 23 assuntos do jogo (incluindo offshore, investimento nacional e básico para investimento internacional): cada teste sorteia novas perguntas e embaralha as alternativas; quando um assunto acaba, o **Lume cria questões novas** (cálculos com dados do jogo, definições e o que ele pesquisou).
- **Lume pesquisa na internet** em fontes confiáveis (Wikipédia e dados abertos do Banco Central), só sobre temas do jogo, e guarda o que aprendeu ("pesquise sobre…", "selic real").
- **IW Investimentos**: a corretora do celular (antigo app Bolsa), que também tem ações na Bolsa (IWIN3).
- **Sair salvando ou não**: botão 🚪 na cidade; "Sair sem salvar" volta ao último ponto salvo.
- **Avaliação**: testes antes/depois por conceito, quizzes com feedback, desafios, situações de segurança digital e um relatório final com recomendações de revisão.
- **Escape Room de Wall Street**: a *Rua Wall Street* (depois da Rua Nova) tem 4 prédios, um por fase: Monstro do Câmbio (dólar comercial, IOF e spread), Labirinto dos Impostos, Sobrevivendo ao Crash (Mãos de Diamante) e Pac-Man das Oscilações. Cada fase tem seu cenário 3D, e o guia do Lume leva até elas.
- **Controles**: WASD/setas, **Shift** para correr, **J** para pular (também há botões na tela, para celular), **V** alterna a visão.
- **Salário mensal** (a cada 30 dias) na moeda local de onde você vive.
- **Salvamento automático** no navegador (localStorage).

## Estrutura

```
src/
  data/        conteúdos: aulas, biblioteca, ativos, notícias, missões, testes, empresas
  store/       estado do jogo (Zustand + persistência) e simulação diária
  sim/         SHA-256 e registro em cadeia (blockchain educativa)
  lume/        IA local do Lume (base de conhecimento + motor de respostas)
  net/         multiplayer P2P (PeerJS/WebRTC + modo local)
  world/       cidade 3D (Three.js)
  phone/       celular virtual e apps
  buildings/   atividades práticas dos ambientes
  screens/     telas (inicial, avatar, cidade, prédios, biblioteca, jornada, amigos, relatório)
  components/  personagens, gráficos, mini-aulas, chat do Lume
```

## Princípios

Aprender explorando; linguagem simples; mostrar riscos e limitações; diferenciar ativos reais de representações fictícias; nunca prometer rentabilidade nem recomendar investimentos reais.
