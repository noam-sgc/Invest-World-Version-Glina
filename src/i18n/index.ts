import { EN } from './en';
import { ES } from './es';
import { EXTRA1 } from './extra1';
import { EXTRA2 } from './extra2';
import { EXTRA3 } from './extra3';
import { EXTRA4 } from './extra4';
import { EXTRA5 } from './extra5';
import { EXTRA6 } from './extra6';
import { EXTRA7 } from './extra7';
import { EXTRA8 } from './extra8';
import { EXTRA9 } from './extra9';
import { EXTRA10 } from './extra10';

// junta as traduções extras (português | inglês | espanhol) nos dicionários, sem sobrescrever as que já existem
for (const line of (EXTRA1 + EXTRA2 + EXTRA3 + EXTRA4 + EXTRA5 + '\n' + EXTRA6 + '\n' + EXTRA7 + '\n' + EXTRA8 + '\n' + EXTRA9 + '\n' + EXTRA10).split('\n')) {
  const [pt, en, es] = line.split('|').map((x) => x?.replace(/\\n/g, '\n'));
  if (!pt || !en || !es) continue;
  if (!(pt in EN)) EN[pt] = en;
  if (!(pt in ES)) ES[pt] = es;
}

/**
 * Idiomas do jogo: português (original), inglês e espanhol.
 * A interface (botões, menus, nomes de lugares, painéis) é traduzida na hora, trocando o texto de cada elemento
 * pela tradução do dicionário. Lições, perguntas, notícias e respostas do Lume continuam em português por enquanto.
 */
export type Lang = 'pt' | 'en' | 'es';
export const LANGS: { id: Lang; label: string; voice: string }[] = [
  { id: 'pt', label: '🇧🇷 Português', voice: 'pt-BR' },
  { id: 'en', label: '🇺🇸 English', voice: 'en-US' },
  { id: 'es', label: '🇪🇸 Español', voice: 'es-ES' },
];

const DICTS: Record<Exclude<Lang, 'pt'>, Record<string, string>> = { en: EN, es: ES };
type Pat = [RegExp, (m: RegExpExecArray, tr: (x: string) => string) => string];
const WELCOME = /^Bem-vindo a (.+?)! Explore a cidade: entre nos prédios, converse com os moradores ou me diga o que quer fazer\.(.*)$/;
const RADAR_I = /^ 📡 Radar: hoje a melhor oportunidade está em (.+?) \((.+?)\)\. Pergunte "radar de bolsa" para ver o ranking\.$/;
const RADAR_N = /^ 📡 Radar: no seu mercado, hoje o melhor sinal é (.+?)\.$/;
const PATTERNS: Record<Exclude<Lang, 'pt'>, Pat[]> = {
  en: [
    [/^Antes de entrar em (.+)$/, (m, tr) => `Before entering ${tr(m[1])}`],
    [/^💰 Você recebeu seu salário: (.+)$/, (m) => `💰 You got your salary: ${m[1]}`],
    [/^💰 Você recebeu sua mesada \+ bico: (.+)$/, (m) => `💰 You got your allowance + side job: ${m[1]}`],
    [/^💰 Você recebeu sua mesada: (.+)$/, (m) => `💰 You got your allowance: ${m[1]}`],
    [/^Todo mês entra (.+?) na sua carteira\. Antes de gastar, separe uma parte para a reserva e outra para investir de acordo com o seu perfil(?: \((\w+)\))?\.$/, (m, tr) => `Every month ${m[1]} goes into your wallet. Before spending, set aside part for your emergency fund and part to invest according to your profile${m[2] ? ' (' + tr(m[2]) + ')' : ''}.`],
    [/^Perfil (Conservador|Moderado|Agressivo): sua orientação$/, (m, tr) => `${tr(m[1])} profile: your guidance`],
    [/^✅ (Conservador|Moderado|Agressivo) · toque para mudar$/, (m, tr) => `✅ ${tr(m[1])} · tap to change`],
    [/^(Salário|Mesada|Mesada \+ bico) do mês \((.+)\)$/, (m) => `${{ 'Salário': 'Salary', 'Mesada': 'Allowance', 'Mesada + bico': 'Allowance + side job' }[m[1]]} for the month (${m[2]})`],
    [/^Entrar em (.+)$/, (m, tr) => `Enter ${tr(m[1])}`],
    [/^Viajar para (.+)$/, (m, tr) => `Travel to ${tr(m[1])}`],
    [/^Morar em (.+)$/, (m, tr) => `Live in ${tr(m[1])}`],
    [/^Viajando para (.+?)…$/, (m, tr) => `Traveling to ${tr(m[1])}…`],
    [/^Missão concluída: (.+)$/, (m, tr) => `Mission complete: ${tr(m[1])}`],
    [/^(\p{Extended_Pictographic}\uFE0F?\s+)(.+)$/u, (m, tr) => `${m[1]}${tr(m[2])}`],
    [/^([①②③④⑤⑥])\s+(.+)$/, (m, tr) => `${m[1]} ${tr(m[2])}`],
    [/^Bem-vindo a (.+?)! Vamos visitar os pontos turísticos\.$/, (m, tr) => `Welcome to ${tr(m[1])}! Let's visit the landmarks.`],
    [/^Bem-vindo a (.+?)!$/, (m, tr) => `Welcome to ${tr(m[1])}!`],
    [/^Cada prédio é um ponto turístico famoso e ensina um tema: (.+)\. Depois, a bolsa de valores da cidade\.$/, (m, tr) => `Each building is a famous landmark and teaches a topic: ${m[1].split(', ').map(tr).join(', ')}. Then, the city's stock exchange.`],
    [/^Passo concluído! Próximo: (.+)$/, (m, tr) => `Step complete! Next: ${tr(m[1])}`],
    [/^Próximo: (.+)$/, (m, tr) => `Next: ${tr(m[1])}`],
    [/^Estou te levando até (.+?)\. Siga o farol amarelo\.$/, (m, tr) => `I'm taking you to ${tr(m[1])}. Follow the yellow beacon.`],
    [/^(.+?) ainda está fechado$/, (m, tr) => `${tr(m[1])} is still closed`],
    [/^⭐ Missão: (.+)$/, (m, tr) => `⭐ Mission: ${tr(m[1])}`],
    [/^🎉 Parabéns! Você acertou todas as (\d+)! Mandou muito bem\.$/, (m) => `🎉 Congratulations! You got all ${m[1]} right! Great job.`],
    [/^Pergunta (\d+) de (\d+) · tema:$/, (m) => `Question ${m[1]} of ${m[2]} · topic:`],
    [/^Nível (\d+)$/, (m) => `Level ${m[1]}`],
    [/^Mês (\d+)$/, (m) => `Month ${m[1]}`],
    [/^Planeta Lume — (\d+) cidades para conhecer$/, (m) => `Planet Lume — ${m[1]} cities to discover`],
    [WELCOME, (m, tr) => `Welcome to ${m[1]}! Explore the city: enter the buildings, talk to the residents or tell me what you want to do.${tr(m[2])}`],
    [RADAR_I, (m) => ` 📡 Radar: today the best opportunity is in ${m[1]} (${m[2]}). Ask "stock radar" to see the ranking.`],
    [RADAR_N, (m) => ` 📡 Radar: in your market, today the best signal is ${m[1]}.`],
    [/^Cidade de (.+)$/, (m) => `City of ${m[1]}`],
    [/^Aula (\d+)$/, (m) => `Lesson ${m[1]}`],
    [/^CURSO INTERNACIONAL · AULA (\d+)$/, (m) => `INTERNATIONAL COURSE · LESSON ${m[1]}`],
    [/^Abrir (.+) ▶$/, (m, tr) => `Open ${tr(m[1])} ▶`],
    [/^Toque no celular aqui ao lado para abrir o app (.+)\.$/, (m, tr) => `Tap the phone next to this to open the ${tr(m[1])} app.`],
    [/^Aulas (\d+) a (\d+)$/, (m) => `Lessons ${m[1]} to ${m[2]}`],
    [/^(\d+) pontos de (\d+)$/, (m) => `${m[1]} points out of ${m[2]}`],
    [/^Mês (\d+), dia (\d+)$/, (m) => `Month ${m[1]}, day ${m[2]}`],
    [/^História em quadrinhos: (.+)$/, (m, tr) => `Comic: ${tr(m[1])}`],
    [/^🔒 Nível (\d+) \+ visite (.+)$/, (m, tr) => `🔒 Level ${m[1]} + visit ${tr(m[2])}`],
    [/^Dividindo, você nunca fica com o melhor resultado, mas também nunca com o pior\. A diferença entre o melhor e o pior cenário cai para (.+)\. Isso é diversificar!$/, (m) => `By splitting, you never get the best result, but never the worst either. The gap between the best and worst scenario drops to ${m[1]}. That's diversifying!`],
    // atividades dos países (textos montados com o nome do lugar, da moeda e dos setores)
    [/^Quanto custa em (.+)\?$/, (m, tr) => `How much does it cost in ${tr(m[1])}?`],
    [/^Em (.+?) a moeda é o (.+?)\. Compare um produto local com o mesmo tipo de produto na sua casa, já convertendo pela cotação de hoje\.$/, (m, tr) => `In ${tr(m[1])} the currency is the ${tr(m[2])}. Compare a local product with the same kind of product back home, converting at today's rate.`],
    [/^Invista em (.+)$/, (m, tr) => `Invest in ${tr(m[1])}`],
    [/^(.+?) tem empresas listadas na bolsa\. Conhecer o país é bom; participar dele como sócio\(a\) é investir\.$/, (m, tr) => `${tr(m[1])} has companies listed on the stock exchange. Getting to know the country is good; taking part in it as a shareholder is investing.`],
    [/^Estando em (.+?), compre 1 ação de uma empresa do país \(por exemplo (.+?)\)\.$/, (m, tr) => `While in ${tr(m[1])}, buy 1 share of a company from the country (for example ${m[2]}).`],
    [/^Estando em (.+?), converta um valor no Câmbio\.$/, (m, tr) => `While in ${tr(m[1])}, convert an amount at the Exchange.`],
    [/^Os bancos de (.+)$/, (m, tr) => `The banks of ${tr(m[1])}`],
    [/^Energia em (.+)$/, (m, tr) => `Energy in ${tr(m[1])}`],
    [/^Minérios de (.+)$/, (m, tr) => `Minerals of ${tr(m[1])}`],
    [/^Tecnologia em (.+)$/, (m, tr) => `Technology in ${tr(m[1])}`],
    [/^Carros de (.+)$/, (m, tr) => `Cars of ${tr(m[1])}`],
    [/^Consumo em (.+)$/, (m, tr) => `Consumer spending in ${tr(m[1])}`],
    [/^Campo de (.+)$/, (m, tr) => `Farming in ${tr(m[1])}`],
    [/^Telecom de (.+)$/, (m, tr) => `Telecom in ${tr(m[1])}`],
    [/^Conhecendo (.+)$/, (m, tr) => `Getting to know ${tr(m[1])}`],
    [/^Em (.+?), os bancos de (.+?) lucram com a diferença entre os juros que cobram e os que pagam\.$/, (m, tr) => `In ${tr(m[1])}, the banks of ${tr(m[2])} profit from the difference between the interest they charge and the interest they pay.`],
    [/^(.+?) depende do preço do petróleo e da energia, e as empresas de (.+?) reagem a cada notícia\.$/, (m, tr) => `${tr(m[1])} depends on the price of oil and energy, and the companies of ${tr(m[2])} react to every piece of news.`],
    [/^Perto de (.+?), as mineradoras de (.+?) exportam o que extraem e recebem em moeda estrangeira\.$/, (m, tr) => `Near ${tr(m[1])}, the mining companies of ${tr(m[2])} export what they extract and get paid in foreign currency.`],
    [/^(.+?) tem startups e empresas de tecnologia de (.+?) que crescem rápido e oscilam muito\.$/, (m, tr) => `${tr(m[1])} has startups and tech companies from ${tr(m[2])} that grow fast and swing a lot.`],
    [/^As montadoras de (.+?) fabricam perto de (.+?) e vendem para vários países\.$/, (m, tr) => `The carmakers of ${tr(m[1])} build cars near ${tr(m[2])} and sell to many countries.`],
    [/^As redes de (.+?) vendem ao consumidor de (.+?)\.$/, (m, tr) => `The retail chains of ${tr(m[1])} sell to consumers in ${tr(m[2])}.`],
    [/^Em (.+?), as empresas do campo de (.+?) vendem para dentro e para fora\.$/, (m, tr) => `In ${tr(m[1])}, the farming companies of ${tr(m[2])} sell at home and abroad.`],
    [/^As operadoras de (.+?) cobram assinaturas todos os meses em (.+?)\.$/, (m, tr) => `The carriers of ${tr(m[1])} charge subscriptions every month in ${tr(m[2])}.`],
    [/^(.+?) é uma das cidades de (.+?), cuja moeda é o (.+?)\.$/, (m, tr) => `${tr(m[1])} is one of the cities of ${tr(m[2])}, whose currency is the ${tr(m[3])}.`],
    [/^Em (.+?), a Selic fictícia está em ([\d.]+)% ao ano e a inflação em ([\d.]+)%\. Você quer montar a reserva de emergência\.$/, (m, tr) => `In ${tr(m[1])}, the fictional Selic rate is ${m[2]}% a year and inflation is ${m[3]}%. You want to build your emergency fund.`],
    [/^Dinheiro parado em casa \(perde ([\d.]+)% de poder de compra por ano\)$/, (m) => `Cash sitting at home (loses ${m[1]}% of purchasing power a year)`],
    [/^Poupança \(rende cerca de ([\d.]+)% ao ano no jogo\)$/, (m) => `Savings account (earns about ${m[1]}% a year in the game)`],
    [/^Tesouro Selic \(rende cerca de ([\d.]+)% ao ano, com liquidez diária\)$/, (m) => `Tesouro Selic (earns about ${m[1]}% a year, with daily liquidity)`],
    [/^A força de (.+?): (.+?) e (.+)$/, (m, tr) => `The strength of ${tr(m[1])}: ${tr(m[2])} and ${tr(m[3])}`],
    [/^A economia de (.+?) é forte em (.+?) e (.+?)\. Você tem dinheiro para investir no mercado local\.$/, (m, tr) => `The economy of ${tr(m[1])} is strong in ${tr(m[2])} and ${tr(m[3])}. You have money to invest in the local market.`],
    [/^Colocar tudo em (.+?), porque é o setor mais forte do país$/, (m, tr) => `Put everything in ${tr(m[1])}, because it's the country's strongest sector`],
    [/^Dividir entre (.+?), (.+?) e renda fixa, de acordo com o seu perfil$/, (m, tr) => `Split between ${tr(m[1])}, ${tr(m[2])} and fixed income, according to your profile`],
    [/^Em (.+?), os preços de aparelhos importados sobem sempre que o dólar se valoriza\.$/, (m, tr) => `In ${tr(m[1])}, the prices of imported devices go up whenever the dollar gets stronger.`],
    [/^Abra um negócio em (.+)$/, (m, tr) => `Open a business in ${tr(m[1])}`],
    [/^Empreender em casa é a forma mais direta de participar da economia de (.+?)\.$/, (m, tr) => `Starting a business at home is the most direct way to take part in the economy of ${tr(m[1])}.`],
    [/^Estando em (.+?), crie uma empresa \(qualquer segmento\)\.$/, (m, tr) => `While in ${tr(m[1])}, create a company (any sector).`],
    [/^A bolsa de (.+?) reúne as maiores empresas do país\.$/, (m, tr) => `The stock exchange of ${tr(m[1])} brings together the country's biggest companies.`],
  ],
  es: [
    [/^Antes de entrar em (.+)$/, (m, tr) => `Antes de entrar en ${tr(m[1])}`],
    [/^💰 Você recebeu seu salário: (.+)$/, (m) => `💰 Recibiste tu salario: ${m[1]}`],
    [/^💰 Você recebeu sua mesada \+ bico: (.+)$/, (m) => `💰 Recibiste tu mesada + changa: ${m[1]}`],
    [/^💰 Você recebeu sua mesada: (.+)$/, (m) => `💰 Recibiste tu mesada: ${m[1]}`],
    [/^Todo mês entra (.+?) na sua carteira\. Antes de gastar, separe uma parte para a reserva e outra para investir de acordo com o seu perfil(?: \((\w+)\))?\.$/, (m, tr) => `Cada mes entra ${m[1]} en tu cartera. Antes de gastar, separa una parte para la reserva y otra para invertir según tu perfil${m[2] ? ' (' + tr(m[2]) + ')' : ''}.`],
    [/^Perfil (Conservador|Moderado|Agressivo): sua orientação$/, (m, tr) => `Perfil ${tr(m[1])}: tu orientación`],
    [/^✅ (Conservador|Moderado|Agressivo) · toque para mudar$/, (m, tr) => `✅ ${tr(m[1])} · toca para cambiar`],
    [/^(Salário|Mesada|Mesada \+ bico) do mês \((.+)\)$/, (m) => `${{ 'Salário': 'Salario', 'Mesada': 'Mesada', 'Mesada + bico': 'Mesada + changa' }[m[1]]} del mes (${m[2]})`],
    [/^Entrar em (.+)$/, (m, tr) => `Entrar en ${tr(m[1])}`],
    [/^Viajar para (.+)$/, (m, tr) => `Viajar a ${tr(m[1])}`],
    [/^Morar em (.+)$/, (m, tr) => `Vivir en ${tr(m[1])}`],
    [/^Viajando para (.+?)…$/, (m, tr) => `Viajando a ${tr(m[1])}…`],
    [/^Missão concluída: (.+)$/, (m, tr) => `Misión cumplida: ${tr(m[1])}`],
    [/^(\p{Extended_Pictographic}\uFE0F?\s+)(.+)$/u, (m, tr) => `${m[1]}${tr(m[2])}`],
    [/^([①②③④⑤⑥])\s+(.+)$/, (m, tr) => `${m[1]} ${tr(m[2])}`],
    [/^Bem-vindo a (.+?)! Vamos visitar os pontos turísticos\.$/, (m, tr) => `¡Bienvenido a ${tr(m[1])}! Vamos a visitar los lugares turísticos.`],
    [/^Bem-vindo a (.+?)!$/, (m, tr) => `¡Bienvenido a ${tr(m[1])}!`],
    [/^Cada prédio é um ponto turístico famoso e ensina um tema: (.+)\. Depois, a bolsa de valores da cidade\.$/, (m, tr) => `Cada edificio es un lugar turístico famoso y enseña un tema: ${m[1].split(', ').map(tr).join(', ')}. Después, la bolsa de valores de la ciudad.`],
    [/^Passo concluído! Próximo: (.+)$/, (m, tr) => `¡Paso completado! Siguiente: ${tr(m[1])}`],
    [/^Próximo: (.+)$/, (m, tr) => `Siguiente: ${tr(m[1])}`],
    [/^Estou te levando até (.+?)\. Siga o farol amarelo\.$/, (m, tr) => `Te estoy llevando hasta ${tr(m[1])}. Sigue el faro amarillo.`],
    [/^(.+?) ainda está fechado$/, (m, tr) => `${tr(m[1])} todavía está cerrado`],
    [/^⭐ Missão: (.+)$/, (m, tr) => `⭐ Misión: ${tr(m[1])}`],
    [/^🎉 Parabéns! Você acertou todas as (\d+)! Mandou muito bem\.$/, (m) => `🎉 ¡Felicitaciones! ¡Acertaste las ${m[1]}! Muy bien.`],
    [/^Pergunta (\d+) de (\d+) · tema:$/, (m) => `Pregunta ${m[1]} de ${m[2]} · tema:`],
    [/^Nível (\d+)$/, (m) => `Nivel ${m[1]}`],
    [/^Mês (\d+)$/, (m) => `Mes ${m[1]}`],
    [/^Planeta Lume — (\d+) cidades para conhecer$/, (m) => `Planeta Lume — ${m[1]} ciudades por conocer`],
    [WELCOME, (m, tr) => `¡Bienvenido a ${m[1]}! Explora la ciudad: entra en los edificios, habla con los vecinos o dime qué quieres hacer.${tr(m[2])}`],
    [RADAR_I, (m) => ` 📡 Radar: hoy la mejor oportunidad está en ${m[1]} (${m[2]}). Pregunta "radar de bolsa" para ver el ranking.`],
    [RADAR_N, (m) => ` 📡 Radar: en tu mercado, hoy la mejor señal es ${m[1]}.`],
    [/^Cidade de (.+)$/, (m) => `Ciudad de ${m[1]}`],
    [/^Aula (\d+)$/, (m) => `Clase ${m[1]}`],
    [/^CURSO INTERNACIONAL · AULA (\d+)$/, (m) => `CURSO INTERNACIONAL · CLASE ${m[1]}`],
    [/^Abrir (.+) ▶$/, (m, tr) => `Abrir ${tr(m[1])} ▶`],
    [/^Toque no celular aqui ao lado para abrir o app (.+)\.$/, (m, tr) => `Toca el celular aquí al lado para abrir la app ${tr(m[1])}.`],
    [/^Aulas (\d+) a (\d+)$/, (m) => `Clases ${m[1]} a ${m[2]}`],
    [/^(\d+) pontos de (\d+)$/, (m) => `${m[1]} puntos de ${m[2]}`],
    [/^Mês (\d+), dia (\d+)$/, (m) => `Mes ${m[1]}, día ${m[2]}`],
    [/^História em quadrinhos: (.+)$/, (m, tr) => `Historieta: ${tr(m[1])}`],
    [/^🔒 Nível (\d+) \+ visite (.+)$/, (m, tr) => `🔒 Nivel ${m[1]} + visita ${tr(m[2])}`],
    [/^Dividindo, você nunca fica com o melhor resultado, mas também nunca com o pior\. A diferença entre o melhor e o pior cenário cai para (.+)\. Isso é diversificar!$/, (m) => `Dividiendo, nunca obtienes el mejor resultado, pero tampoco el peor. La diferencia entre el mejor y el peor escenario baja a ${m[1]}. ¡Eso es diversificar!`],
    // atividades dos países
    [/^Quanto custa em (.+)\?$/, (m, tr) => `¿Cuánto cuesta en ${tr(m[1])}?`],
    [/^Em (.+?) a moeda é o (.+?)\. Compare um produto local com o mesmo tipo de produto na sua casa, já convertendo pela cotação de hoje\.$/, (m, tr) => `En ${tr(m[1])} la moneda es el ${tr(m[2])}. Compara un producto local con el mismo tipo de producto en tu país, convirtiendo con la cotización de hoy.`],
    [/^Invista em (.+)$/, (m, tr) => `Invierte en ${tr(m[1])}`],
    [/^(.+?) tem empresas listadas na bolsa\. Conhecer o país é bom; participar dele como sócio\(a\) é investir\.$/, (m, tr) => `${tr(m[1])} tiene empresas que cotizan en bolsa. Conocer el país está bien; participar en él como socio(a) es invertir.`],
    [/^Estando em (.+?), compre 1 ação de uma empresa do país \(por exemplo (.+?)\)\.$/, (m, tr) => `Estando en ${tr(m[1])}, compra 1 acción de una empresa del país (por ejemplo ${m[2]}).`],
    [/^Estando em (.+?), converta um valor no Câmbio\.$/, (m, tr) => `Estando en ${tr(m[1])}, convierte un monto en la Casa de cambio.`],
    [/^Os bancos de (.+)$/, (m, tr) => `Los bancos de ${tr(m[1])}`],
    [/^Energia em (.+)$/, (m, tr) => `Energía en ${tr(m[1])}`],
    [/^Minérios de (.+)$/, (m, tr) => `Minerales de ${tr(m[1])}`],
    [/^Tecnologia em (.+)$/, (m, tr) => `Tecnología en ${tr(m[1])}`],
    [/^Carros de (.+)$/, (m, tr) => `Autos de ${tr(m[1])}`],
    [/^Consumo em (.+)$/, (m, tr) => `Consumo en ${tr(m[1])}`],
    [/^Campo de (.+)$/, (m, tr) => `El campo de ${tr(m[1])}`],
    [/^Telecom de (.+)$/, (m, tr) => `Telecomunicaciones de ${tr(m[1])}`],
    [/^Conhecendo (.+)$/, (m, tr) => `Conociendo ${tr(m[1])}`],
    [/^Em (.+?), os bancos de (.+?) lucram com a diferença entre os juros que cobram e os que pagam\.$/, (m, tr) => `En ${tr(m[1])}, los bancos de ${tr(m[2])} ganan con la diferencia entre los intereses que cobran y los que pagan.`],
    [/^(.+?) depende do preço do petróleo e da energia, e as empresas de (.+?) reagem a cada notícia\.$/, (m, tr) => `${tr(m[1])} depende del precio del petróleo y de la energía, y las empresas de ${tr(m[2])} reaccionan a cada noticia.`],
    [/^Perto de (.+?), as mineradoras de (.+?) exportam o que extraem e recebem em moeda estrangeira\.$/, (m, tr) => `Cerca de ${tr(m[1])}, las mineras de ${tr(m[2])} exportan lo que extraen y cobran en moneda extranjera.`],
    [/^(.+?) tem startups e empresas de tecnologia de (.+?) que crescem rápido e oscilam muito\.$/, (m, tr) => `${tr(m[1])} tiene startups y empresas de tecnología de ${tr(m[2])} que crecen rápido y oscilan mucho.`],
    [/^As montadoras de (.+?) fabricam perto de (.+?) e vendem para vários países\.$/, (m, tr) => `Las automotrices de ${tr(m[1])} fabrican cerca de ${tr(m[2])} y venden a varios países.`],
    [/^As redes de (.+?) vendem ao consumidor de (.+?)\.$/, (m, tr) => `Las cadenas de ${tr(m[1])} venden al consumidor de ${tr(m[2])}.`],
    [/^Em (.+?), as empresas do campo de (.+?) vendem para dentro e para fora\.$/, (m, tr) => `En ${tr(m[1])}, las empresas del campo de ${tr(m[2])} venden dentro y fuera del país.`],
    [/^As operadoras de (.+?) cobram assinaturas todos os meses em (.+?)\.$/, (m, tr) => `Las operadoras de ${tr(m[1])} cobran suscripciones todos los meses en ${tr(m[2])}.`],
    [/^(.+?) é uma das cidades de (.+?), cuja moeda é o (.+?)\.$/, (m, tr) => `${tr(m[1])} es una de las ciudades de ${tr(m[2])}, cuya moneda es el ${tr(m[3])}.`],
    [/^Em (.+?), a Selic fictícia está em ([\d.]+)% ao ano e a inflação em ([\d.]+)%\. Você quer montar a reserva de emergência\.$/, (m, tr) => `En ${tr(m[1])}, la tasa Selic ficticia está en ${m[2]}% al año y la inflación en ${m[3]}%. Quieres armar tu fondo de emergencia.`],
    [/^Dinheiro parado em casa \(perde ([\d.]+)% de poder de compra por ano\)$/, (m) => `Dinero guardado en casa (pierde ${m[1]}% de poder de compra al año)`],
    [/^Poupança \(rende cerca de ([\d.]+)% ao ano no jogo\)$/, (m) => `Cuenta de ahorro (rinde cerca de ${m[1]}% al año en el juego)`],
    [/^Tesouro Selic \(rende cerca de ([\d.]+)% ao ano, com liquidez diária\)$/, (m) => `Tesouro Selic (rinde cerca de ${m[1]}% al año, con liquidez diaria)`],
    [/^A força de (.+?): (.+?) e (.+)$/, (m, tr) => `La fuerza de ${tr(m[1])}: ${tr(m[2])} y ${tr(m[3])}`],
    [/^A economia de (.+?) é forte em (.+?) e (.+?)\. Você tem dinheiro para investir no mercado local\.$/, (m, tr) => `La economía de ${tr(m[1])} es fuerte en ${tr(m[2])} y ${tr(m[3])}. Tienes dinero para invertir en el mercado local.`],
    [/^Colocar tudo em (.+?), porque é o setor mais forte do país$/, (m, tr) => `Poner todo en ${tr(m[1])}, porque es el sector más fuerte del país`],
    [/^Dividir entre (.+?), (.+?) e renda fixa, de acordo com o seu perfil$/, (m, tr) => `Repartir entre ${tr(m[1])}, ${tr(m[2])} y renta fija, según tu perfil`],
    [/^Em (.+?), os preços de aparelhos importados sobem sempre que o dólar se valoriza\.$/, (m, tr) => `En ${tr(m[1])}, los precios de los aparatos importados suben siempre que el dólar se aprecia.`],
    [/^Abra um negócio em (.+)$/, (m, tr) => `Abre un negocio en ${tr(m[1])}`],
    [/^Empreender em casa é a forma mais direta de participar da economia de (.+?)\.$/, (m, tr) => `Emprender en casa es la forma más directa de participar en la economía de ${tr(m[1])}.`],
    [/^Estando em (.+?), crie uma empresa \(qualquer segmento\)\.$/, (m, tr) => `Estando en ${tr(m[1])}, crea una empresa (de cualquier sector).`],
    [/^A bolsa de (.+?) reúne as maiores empresas do país\.$/, (m, tr) => `La bolsa de ${tr(m[1])} reúne a las mayores empresas del país.`],
  ],
};

let current: Lang = 'pt';
export const getLang = () => current;

/** Traduz um texto da interface (o que não está no dicionário continua em português). */
export function translate(s: string, lang: Lang = current): string {
  if (lang === 'pt' || !s) return s;
  const d = DICTS[lang];
  const hit = d[s];
  if (hit !== undefined) return hit;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  if (!m || !m[2]) return s;
  const core = d[m[2]];
  if (core !== undefined) return m[1] + core + m[3];
  for (const [re, fn] of PATTERNS[lang]) {
    const hit = re.exec(s);
    if (hit) return fn(hit, (x) => translate(x, lang));
  }
  // em desenvolvimento, guarda os textos sem tradução (para completar os dicionários)
  if (import.meta.env?.DEV && /[a-zà-ú]{3}/i.test(s)) ((window as unknown as { __iwMiss?: Set<string> }).__iwMiss ??= new Set()).add(m[2]);
  return s;
}
export const t = translate;

// ------------------------------------------------------------------
// Tradutor da tela: troca os textos e rótulos dos elementos, e desfaz ao voltar para o português
// ------------------------------------------------------------------
const origText = new WeakMap<Text, string>();
const lastText = new WeakMap<Text, string>();
const origAttr = new WeakMap<Element, Record<string, string>>();
const lastAttr = new WeakMap<Element, Record<string, string>>();
const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
const SKIP = 'script, style, textarea, code, [data-notranslate], [contenteditable="true"]';

function doText(n: Text) {
  const parent = n.parentElement;
  if (!parent || parent.closest(SKIP)) return;
  const cur = n.data;
  if (lastText.get(n) !== cur) origText.set(n, cur); // o React escreveu um texto novo: é o novo original
  const orig = origText.get(n) ?? cur;
  const out = translate(orig);
  if (out !== cur) n.data = out;
  lastText.set(n, out);
}

function doEl(el: Element) {
  if (el.closest(SKIP)) return;
  for (const a of ATTRS) {
    const cur = el.getAttribute(a);
    if (cur === null) continue;
    const orig = origAttr.get(el) ?? {};
    const last = lastAttr.get(el) ?? {};
    if (last[a] !== cur) orig[a] = cur;
    const out = translate(orig[a] ?? cur);
    if (out !== cur) el.setAttribute(a, out);
    last[a] = out;
    origAttr.set(el, orig);
    lastAttr.set(el, last);
  }
}

function walk(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return doText(root as Text);
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  doEl(el);
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null = tw.nextNode();
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) doText(n as Text);
    else doEl(n as Element);
    n = tw.nextNode();
  }
}

let observer: MutationObserver | null = null;
const listeners = new Set<(l: Lang) => void>();
export const onLangChange = (fn: (l: Lang) => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function startTranslator() {
  if (observer || typeof document === 'undefined') return;
  observer = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') doText(m.target as Text);
      else if (m.type === 'attributes') doEl(m.target as Element);
      else m.addedNodes.forEach((n) => walk(n));
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  walk(document.body);
}

export function setLang(l: Lang) {
  if (l === current) return;
  current = l;
  if (typeof document !== 'undefined') {
    document.documentElement.lang = l === 'pt' ? 'pt-BR' : l;
    startTranslator();
    walk(document.body);
  }
  listeners.forEach((fn) => fn(l));
}
