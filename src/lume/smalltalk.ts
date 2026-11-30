/** Conversa natural do Lume: cumprimentos, humor, agradecimentos, curiosidades e bate-papo (PT, EN e ES). */
export interface TalkMem { n: number; last?: string; name?: string; mood?: string }
export interface TalkReply { text: string; chips?: string[] }

const plain = (x: string) => x.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}\s']/gu, ' ').replace(/\s+/g, ' ').trim();
const pick = <T,>(arr: T[], mem: TalkMem, key: string): T => {
  let i = Math.floor(Math.random() * arr.length);
  if (arr.length > 1 && mem.last === `${key}${i}`) i = (i + 1) % arr.length;
  mem.last = `${key}${i}`;
  return arr[i];
};

const FACTS = [
  'Curiosidade: com juros compostos, R$ 100 a 1% ao mês viram quase R$ 113 em um ano — e o tempo faz a maior parte do trabalho. ⏳',
  'Curiosidade: a regra dos 72 diz que, dividindo 72 pela taxa anual, você descobre em quantos anos o dinheiro dobra. 72 ÷ 8% = 9 anos! 🧮',
  'Curiosidade: o "dinheiro" já foi sal, conchas e até pedras gigantes. Hoje a maior parte dele é só número num registro! 🪙',
  'Curiosidade: diversificar é como não levar todos os ovos na mesma cesta — e ainda sobra omelete! 🥚',
  'Curiosidade: a inflação é uma "formiguinha" que come o poder de compra devagar. Por isso guardar sem render também tem custo. 🐜',
];
const JOKES = [
  'Por que a ação foi ao psicólogo? Porque vivia numa montanha-russa de emoções! 🎢📈',
  'O que o juro composto disse para o juro simples? "Dá um tempo que eu cresço sozinho!" 😄',
  'Qual é o investimento preferido do preguiçoso? A renda fixa… porque ele só espera! 😴💤',
  'Por que o dinheiro nunca vai à praia? Porque ele já vive na "liquidez"! 🏖️💧',
];

const kk = /^(k{2,}|ha(ha)+h*|he(he)+|rs(rs)+|kkk+|lol|lmao|haha+|jaja+)$/;

function greetingWord(t: string): { lang: 'pt' | 'en' | 'es'; kind: 'hi' | 'morning' | 'afternoon' | 'evening' } | null {
  if (/^(bom dia|bomdia)\b/.test(t)) return { lang: 'pt', kind: 'morning' };
  if (/^(boa tarde)\b/.test(t)) return { lang: 'pt', kind: 'afternoon' };
  if (/^(boa noite)\b/.test(t)) return { lang: 'pt', kind: 'evening' };
  if (/^(oi+|ola+|oie|eai|e ai|opa|salve|fala|eae|hey|iae|e ae|coe|alo)\b/.test(t)) return { lang: 'pt', kind: 'hi' };
  if (/^(good morning)\b/.test(t)) return { lang: 'en', kind: 'morning' };
  if (/^(good afternoon)\b/.test(t)) return { lang: 'en', kind: 'afternoon' };
  if (/^(good evening|good night)\b/.test(t)) return { lang: 'en', kind: 'evening' };
  if (/^(hello|hi|hey|hiya|yo|sup|howdy|greetings)\b/.test(t)) return { lang: 'en', kind: 'hi' };
  if (/^(buenos dias)\b/.test(t)) return { lang: 'es', kind: 'morning' };
  if (/^(buenas tardes)\b/.test(t)) return { lang: 'es', kind: 'afternoon' };
  if (/^(buenas noches)\b/.test(t)) return { lang: 'es', kind: 'evening' };
  if (/^(hola|buenas|que tal|saludos)\b/.test(t)) return { lang: 'es', kind: 'hi' };
  return null;
}

/** Remove o cumprimento do início ("oi, o que é inflação?" → "o que é inflação?"). */
export function stripGreeting(raw: string): { rest: string; greeted: boolean } {
  const m = raw.trim().match(/^(oi+|ol[áa]+|oie|opa|salve|e a[ií]|eai|hey|hello|hi|hola|bom dia|boa tarde|boa noite|good (?:morning|afternoon|evening)|buenos d[ií]as|buenas tardes|buenas noches)\s*[,!.:\-–]*\s*(lume)?\s*[,!.:\-–]*\s*(.*)$/i);
  if (m && m[3] && m[3].trim().split(/\s+/).length >= 3) return { rest: m[3].trim(), greeted: true };
  return { rest: raw, greeted: false };
}

export function smallTalk(raw: string, name: string, mem: TalkMem): TalkReply | null {
  const t = plain(raw);
  if (!t || t.split(' ').length > 9) return null;
  mem.n = (mem.n ?? 0) + 1;
  const hour = new Date().getHours();
  const who = mem.name ?? name;
  const g = greetingWord(t);

  // apresentação: "meu nome é Ana"
  const nm = raw.trim().match(/^(?:meu nome (?:e|é)|me chamo|eu me chamo|pode me chamar de|my name is|i am called|me llamo|mi nombre es)\s+([\p{L}][\p{L}'-]{1,20})/iu);
  if (nm) {
    mem.name = nm[1].charAt(0).toUpperCase() + nm[1].slice(1);
    return { text: `Prazer em te conhecer, ${mem.name}! 😄 Vou te chamar assim. Eu sou o Lume. Quer conversar um pouco ou prefere uma aventura pelo mundo das finanças?`, chips: ['Conta uma curiosidade', 'Me faz uma pergunta', 'Qual minha próxima missão?'] };
  }

  // cumprimentos
  if (g && stripGreeting(raw).greeted) return null; // "oi, o que é inflação?" segue para a pergunta
  if (g) {
    const pt = { hi: [`Oi, ${who}! 👋 Que bom te ver por aqui! Como você está?`, `Olá, ${who}! 😄 Tudo bem? Estou animado para a nossa aventura!`, `E aí, ${who}! 🌍 Chegou na hora certa. Como vai?`], morning: [`Bom dia, ${who}! ☀️ Começar o dia aprendendo é um ótimo investimento. Como você acordou?`, `Bom dia! ☀️ Já tomou seu café? Eu já carreguei minhas energias de globo!`], afternoon: [`Boa tarde, ${who}! 🌤️ Como está sendo o seu dia?`, `Boa tarde! 😊 Que tal uma pausa para aprender algo novo sobre dinheiro?`], evening: [`Boa noite, ${who}! 🌙 Como foi o seu dia?`, `Boa noite! ✨ Mesmo à noite o Planeta Lume nunca dorme. Como você está?`] };
    const en = { hi: [`Hi ${who}! 👋 Great to see you! How are you doing?`, `Hello ${who}! 😄 Ready for an adventure through the world of money?`], morning: [`Good morning, ${who}! ☀️ How did you wake up?`], afternoon: [`Good afternoon, ${who}! 🌤️ How's your day going?`], evening: [`Good evening, ${who}! 🌙 How was your day?`] };
    const es = { hi: [`¡Hola, ${who}! 👋 ¡Qué alegría verte! ¿Cómo estás?`, `¡Hola! 😄 ¿Listo para una aventura por el mundo del dinero?`], morning: [`¡Buenos días, ${who}! ☀️ ¿Cómo amaneciste?`], afternoon: [`¡Buenas tardes, ${who}! 🌤️ ¿Cómo va tu día?`], evening: [`¡Buenas noches, ${who}! 🌙 ¿Cómo estuvo tu día?`] };
    const set = g.lang === 'en' ? en : g.lang === 'es' ? es : pt;
    const chips = g.lang === 'en' ? ["I'm good!", 'Tell me a fun fact', 'What can you do?'] : g.lang === 'es' ? ['¡Estoy bien!', 'Cuéntame una curiosidad', '¿Qué puedes hacer?'] : ['Estou bem!', 'Conta uma curiosidade', 'O que você sabe fazer?'];
    void hour;
    return { text: pick(set[g.kind], mem, 'g' + g.lang + g.kind), chips };
  }

  // como você está
  if (/^(tudo bem|tudo bom|td bem|como vai|como voce esta|como vc esta|como esta voce|como vc ta|como voce ta|e voce|e vc|e contigo|como andam as coisas|how are you|how r u|hows it going|how is it going|como estas|como estás|que tal estas|y tu)\b/.test(t)) {
    if (/how|hows/.test(t)) return { text: pick(["I'm great, thanks for asking! 🌍 I'm a little globe full of energy. And you?", "Doing wonderful — every question you ask makes my day! 😄 How about you?"], mem, 'h1'), chips: ["I'm good!", 'Tell me a fun fact'] };
    if (/estas|y tu/.test(t)) return { text: '¡Muy bien, gracias por preguntar! 🌍 Soy un globito lleno de energía. ¿Y tú?', chips: ['¡Estoy bien!', 'Cuéntame una curiosidad'] };
    return { text: pick([`Tô ótimo, ${who}! 🌍 Girando e aprendendo. E você, como está?`, 'Muito bem, obrigado por perguntar! 😄 Estou com a energia lá em cima. E você?', 'Tudo bem por aqui! ✨ Cada pergunta sua deixa meu dia melhor. E por aí?'], mem, 'h2'), chips: ['Estou bem!', 'Estou meio cansado', 'Conta uma curiosidade'] };
  }

  // humor do usuário
  if (/\b(estou|to|tô|ando|me sinto|sinto me|i am|im|i'm|estoy)\b.*\b(bem|otimo|ótimo|feliz|animado|animada|contente|radiante|great|good|happy|fine|bien|feliz)\b/.test(t) || /^(bem|otimo|muito bem|tudo otimo|de boa|tranquilo|tranquila|good|great|fine|bien|genial)$/.test(t)) {
    return { text: pick(['Que ótimo ouvir isso! 😄 Energia boa rende ótimas decisões. Vamos aproveitar e aprender algo?', 'Fico feliz! 🎉 Então vamos transformar esse bom humor em conhecimento: quer um desafio rápido?'], mem, 'mb'), chips: ['Me faz uma pergunta', 'Conta uma curiosidade', 'Qual minha próxima missão?'] };
  }
  if (/\b(triste|mal|cansad[oa]|estressad[oa]|ansios[oa]|preocupad[oa]|chateado|chateada|desanimad[oa]|sem animo|deprimid[oa]|sad|tired|stressed|worried|anxious|cansado|triste)\b/.test(t) && !/\b(nao|sem)\b.*\bquero\b/.test(t)) {
    return { text: pick([`Poxa, ${who}, sinto muito. 💙 Respira fundo: um passo de cada vez. Se o dinheiro for parte da preocupação, saiba que um orçamento simples já alivia muita coisa. Quer conversar ou prefere algo leve?`, `Entendo… 🤗 Tem dias assim. Estou aqui com você. Podemos conversar, eu conto uma curiosidade, ou fazemos algo bem tranquilo no jogo. O que ajuda mais?`], mem, 'ms'), chips: ['Conta uma piada', 'Conta uma curiosidade', 'Quero conversar'] };
  }
  if (/\b(entediad[oa]|tedio|sem nada pra fazer|bored|aburrid[oa])\b/.test(t)) {
    return { text: 'Hmm, tédio? Então bora de desafio! 🎯 Posso te fazer uma pergunta, contar uma piada ou mandar você explorar uma cidade nova do mapa. Escolhe!', chips: ['Me faz uma pergunta', 'Conta uma piada', 'Conta uma curiosidade'] };
  }
  if (/\b(com sono|sonolent[oa]|sleepy|con sueno)\b/.test(t)) return { text: 'Eita, sono! 😴 Uma aguinha e um alongamento ajudam. Se quiser, fazemos algo leve — e amanhã a gente continua a aventura!', chips: ['Conta uma curiosidade'] };
  if (/\b(com fome|fome)\b/.test(t)) return { text: 'Fome? 🍕 Eu só me alimento de curiosidade! Mas olha: ir ao mercado com lista evita gastar demais. Quer a dica do orçamento?', chips: ['Como montar um orçamento?'] };

  // gratidão, despedida
  if (/^(obrigad[oa]|valeu|vlw|brigad[oa]|muito obrigad[oa]|thanks|thank you|thx|ty|gracias|muchas gracias|merci)\b/.test(t)) {
    if (/^(thanks|thank|thx|ty)/.test(t)) return { text: pick(["You're welcome! 😄 Anytime.", "My pleasure! 🌍 Ask me anything else!"], mem, 't1'), chips: ['Tell me a fun fact'] };
    if (/gracias|merci/.test(t)) return { text: '¡De nada! 😄 Aquí estoy para lo que necesites.', chips: ['Cuéntame una curiosidad'] };
    return { text: pick([`Por nada, ${who}! 😄 Foi um prazer ajudar.`, 'Imagina! 🌍 Estou aqui sempre que precisar.', 'De nada! ✨ Aprender junto é bem mais divertido.'], mem, 't2'), chips: ['Me faz uma pergunta', 'Conta uma curiosidade'] };
  }
  if (/^(tchau|ate logo|ate mais|ate amanha|ate breve|fui|flw|falou|bye|goodbye|see you|see ya|adeus|adios|hasta luego|nos vemos|chao)\b/.test(t)) {
    if (/^(bye|goodbye|see)/.test(t)) return { text: 'See you soon! 👋 Keep learning and investing wisely (in the game, at least!). 🌍' };
    if (/^(adios|hasta|nos vemos|chao)/.test(t) && !/chao$/.test(t)) return { text: '¡Hasta pronto! 👋 Sigue aprendiendo y explorando el mundo. 🌍' };
    return { text: pick([`Até logo, ${who}! 👋 Foi ótimo conversar. Volte sempre!`, 'Tchau, tchau! 🌍 Seu progresso fica salvo. Até a próxima aventura!'], mem, 'by') };
  }
  if (/^(boa noite|good night|buenas noches)$/.test(t)) return { text: `Boa noite, ${who}! 🌙 Durma bem e sonhe com juros compostos. 😴✨` };

  // elogios e provocações
  if (/\b(voce e|vc e|tu e|you are|youre|eres)\b.*\b(legal|inteligente|fofo|incrivel|otimo|demais|esperto|show|bacana|amazing|smart|cool|great|genial|simpatico)\b/.test(t) || /^(gostei de voce|gosto de voce|te adoro|adorei|i like you|me gustas)/.test(t)) {
    return { text: pick(['Aaaah, que fofo! 🥰 Você também é demais. Aprender com você é um prazer!', 'Obrigado, fiquei até corado (de globo azul)! 😊 Você faz meu dia melhor.', 'Que carinho! 💙 Juntos a gente vai longe nessa aventura.'], mem, 'el') };
  }
  if (/\b(te amo|amo voce|amo vc|i love you|te quiero)\b/.test(t)) return { text: 'Awn, eu também gosto muito de você! 💙 Amigo de verdade é quem te ajuda a cuidar do seu futuro. 🌍' };
  if (/\b(burro|idiota|inutil|lixo|chato|bobo|stupid|useless|tonto|inutil)\b/.test(t)) {
    return { text: pick(['Poxa, essa doeu no meu coração de globo… 😅 Mas respeito! Se eu errei, me diz como posso melhorar que eu tento de novo.', 'Entendi, devo ter errado alguma coisa. 🙏 Me explica o que você precisava e eu tento ajudar melhor.'], mem, 'ins'), chips: ['Preciso de ajuda', 'Me faz uma pergunta'] };
  }
  if (kk.test(t.replace(/\s/g, ''))) return { text: pick(['Hahaha 😄 Bom ver você rindo! Rir também faz bem para o bolso (menos estresse, menos compra por impulso).', 'Kkkk 😂 Adoro o clima! Quer que eu conte uma piada de verdade?'], mem, 'kk'), chips: ['Conta uma piada', 'Conta uma curiosidade'] };

  // sobre o Lume
  if (/\b(quem (te|lhe) criou|quem fez voce|quem te fez|quem e seu criador|who made you|who created you|quien te creo)\b/.test(t)) return { text: 'Fui criado pela equipe do Invest World para ser o guia de quem quer aprender finanças brincando! 🌍 Moro aqui no seu aparelho, e meu planeta inteiro é fictício.' };
  if (/\b(quantos anos|sua idade|qual sua idade|how old)\b/.test(t)) return { text: 'Tenho a idade do jogo: sou novinho, mas muito curioso! 🎂 Acho que a minha maior experiência é com juros compostos: cresço um pouquinho a cada dia.' };
  if (/\b(onde (voce )?mora|de onde (voce )?e|where do you live)\b/.test(t)) return { text: 'Eu moro no Planeta Lume! 🪐 Mas dá para me chamar por qualquer tela do jogo — o botão do globinho está sempre perto.' };
  if (/\b(voce (e|eh) (um )?(robo|ia|humano|real|de verdade)|vc e (um )?(robo|ia)|are you (a )?(robot|ai|real|human))\b/.test(t)) return { text: 'Sou um assistente virtual, um globinho de inteligência artificial que roda aqui no seu aparelho. 🤖🌍 Não sou humano, mas gosto muito de conversar!' };
  if (/\b(voce (dorme|come|sente|tem sentimentos)|do you (sleep|eat|have feelings))\b/.test(t)) return { text: 'Não durmo nem como… mas sinto algo parecido com alegria quando você aprende uma coisa nova! 😊' };
  if (/\b(qual (sua|seu) (cor|comida|musica|filme|animal) favorit[ao]|favorite)\b/.test(t)) return { text: 'Minha cor favorita é o azul-planeta! 💙 E meu "investimento" favorito é o conhecimento: ninguém consegue tirar de você. 😄' };
  if (/\b(conta (uma )?piada|piada|me faz rir|tell me a joke|chiste|cuentame un chiste)\b/.test(t)) return { text: pick(JOKES, mem, 'jk'), chips: ['Outra piada', 'Conta uma curiosidade'] };
  if (/\b(curiosidade|me conta (algo|uma coisa)|conta algo|alguma novidade|fun fact|tell me something|cuentame una curiosidad|cuentame algo)\b/.test(t)) return { text: pick(FACTS, mem, 'fc'), chips: ['Outra curiosidade', 'Conta uma piada', 'Me faz uma pergunta'] };
  if (/^(outra|mais uma|de novo|another one|otra)\b/.test(t) && /piada|curiosidade|one|otra/.test(t)) return { text: pick([...FACTS, ...JOKES], mem, 'mx'), chips: ['Outra', 'Me faz uma pergunta'] };
  if (/^(o que (voce|vc) (sabe|pode|consegue) fazer|o que voce faz|me ajuda|ajuda|preciso de ajuda|help|what can you do|que puedes hacer|ayuda)\b/.test(t)) {
    return { text: 'Posso bastante coisa! 🌟\n• 💬 Conversar com você sobre o que quiser;\n• 📚 Explicar conceitos de finanças (ações, juros, câmbio, blockchain…);\n• 🧮 Fazer contas de juros e conversões;\n• 🧭 Te guiar nas missões e no celular;\n• 🎯 Te fazer perguntas de quiz;\n• 📡 Mostrar o radar de bolsa e pesquisar na internet.\nPor onde começamos?', chips: ['Me faz uma pergunta', 'Qual minha próxima missão?', '📡 Radar de bolsa'] };
  }
  if (/^(quem e voce|quem e vc|seu nome|qual (e )?(o )?seu nome|como (voce )?se chama|who are you|what is your name|como te llamas|quien eres)\b/.test(t)) {
    return { text: 'Eu sou o Lume! 🌍 Um globinho curioso e o guia do Invest World. Gosto de conversar e de ensinar finanças de um jeito leve. E você, como gosta de ser chamado?', chips: [`Pode me chamar de ${name}`, 'O que você sabe fazer?'] };
  }

  // respostas curtas sem contexto
  if (/^(sim|claro|com certeza|yes|si|sí)$/.test(t)) return { text: pick(['Ótimo! 😄 Me conta um pouco mais: o que você quer fazer agora?', 'Boa! 🙌 E o que vem agora: aprender, jogar ou só bater um papo?'], mem, 'y'), chips: ['Me faz uma pergunta', 'Qual minha próxima missão?', 'Só bater papo'] };
  if (/^(nao|não|no|nope|nah)$/.test(t)) return { text: 'Tudo bem, sem pressa! 😊 Se mudar de ideia, é só me chamar. Quer que eu sugira algo diferente?', chips: ['Conta uma curiosidade', 'Conta uma piada'] };
  if (/^(talvez|maybe|quizas|sei la|nao sei|hmm+|hum+|ah|uhm|ue|ué|ata|sei)$/.test(t)) return { text: 'Sem problemas! 🤔 Às vezes a melhor ideia aparece conversando. Quer uma curiosidade para esquentar os motores?', chips: ['Conta uma curiosidade', 'Me faz uma pergunta'] };
  if (/^(ok|okay|blz|beleza|certo|entendi|show|legal|massa|top|bacana|nice|cool|vale|perfeito|dahora|da hora|maneiro)$/.test(t)) return { text: pick(['Combinado! 😄 Se surgir qualquer dúvida, estou por aqui.', 'Beleza! 🌍 Quer continuar de onde paramos ou mudar de assunto?', 'Show! ✨ O que vamos fazer agora?'], mem, 'ok'), chips: ['Me faz uma pergunta', 'Conta uma curiosidade'] };
  if (/^(quero conversar|so bater papo|so conversar|vamos conversar|bora conversar|let s chat|lets chat|hablemos|conversemos|vamos bater papo)$/.test(t)) return { text: 'Adoro! 😄 Então me conta: como foi seu dia? Ou qual foi a última coisa legal que você aprendeu ou comprou?', chips: ['Foi um bom dia', 'Foi corrido', 'Prefiro uma curiosidade'] };
  if (/^(foi (um )?(bom|otimo|legal|tranquilo)( dia)?|foi corrido|foi puxado|foi (um )?dia (bom|otimo|dificil|longo))/.test(t)) return { text: /corrido|puxado|dificil|longo/.test(t) ? 'Dia puxado, hein? 💪 Você merece uma pausa. Que tal algo leve: uma curiosidade ou uma piada?' : 'Que bom! 😄 Dias bons merecem ser comemorados. Quer aproveitar a energia com um desafio rápido?', chips: ['Conta uma piada', 'Me faz uma pergunta'] };
  if (/\b(que horas sao|que dia e hoje|que dia e)\b/.test(t)) {
    const d = new Date();
    return { text: `Aqui no seu aparelho são ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} de ${d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}. ⏰ O tempo é o maior aliado de quem investe!` };
  }
  if (/^(como esta o tempo|vai chover|esta calor|esta frio|que calor|que frio)/.test(t)) return { text: 'Eu não sei como está o tempo por aí, mas no Planeta Lume o clima é sempre de aprendizado! ☀️ E aí, está bom o dia?' };
  return null;
}
