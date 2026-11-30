import { EN } from './en';
import { ES } from './es';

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
const PATTERNS: Record<Exclude<Lang, 'pt'>, [RegExp, string][]> = {
  en: [
    [/^Nível (\d+)$/, 'Level $1'],
    [/^Mês (\d+)$/, 'Month $1'],
    [/^(\d+) cidades? para conhecer$/, '$1 cities to discover'],
    [/^Planeta Lume — (\d+) cidades para conhecer$/, 'Planet Lume — $1 cities to discover'],
  ],
  es: [
    [/^Nível (\d+)$/, 'Nivel $1'],
    [/^Mês (\d+)$/, 'Mes $1'],
    [/^(\d+) cidades? para conhecer$/, '$1 ciudades por conocer'],
    [/^Planeta Lume — (\d+) cidades para conhecer$/, 'Planeta Lume — $1 ciudades por conocer'],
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
  for (const [re, to] of PATTERNS[lang]) if (re.test(m[2])) return m[1] + m[2].replace(re, to) + m[3];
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
