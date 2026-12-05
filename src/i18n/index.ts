import { EN } from './en';
import { ES } from './es';
import { EXTRA1 } from './extra1';
import { EXTRA2 } from './extra2';
import { EXTRA3 } from './extra3';
import { EXTRA4 } from './extra4';
import { EXTRA5 } from './extra5';
import { EXTRA6 } from './extra6';

// junta as traduções extras (português | inglês | espanhol) nos dicionários, sem sobrescrever as que já existem
for (const line of (EXTRA1 + EXTRA2 + EXTRA3 + EXTRA4 + EXTRA5 + '\n' + EXTRA6).split('\n')) {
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
  ],
  es: [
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
