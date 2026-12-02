import { useUI, type Screen } from './store/ui';
import type { AppId, PlaceId } from './types';

/**
 * Cada tela do jogo tem um endereço próprio (#/cidade, #/cidade/shopping, #/cidade/celular/empresa…).
 * O botão "voltar" do navegador volta uma tela dentro do jogo em vez de sair dele.
 */
const SCREEN_SLUG: Record<Screen, string> = {
  title: 'inicio',
  avatar: 'avatar',
  newworld: 'novo-mundo',
  games: 'invest-games',
  worldmap: 'planeta',
  world: 'cidade',
  library: 'biblioteca',
  friends: 'amigos',
  journey: 'jornada',
  pretest: 'desafio-inicial',
  report: 'relatorio',
};
const SLUG_SCREEN = Object.fromEntries(Object.entries(SCREEN_SLUG).map(([k, v]) => [v, k])) as Record<string, Screen>;

type UIState = ReturnType<typeof useUI.getState>;

export function pathOf(s: Pick<UIState, 'screen' | 'building' | 'store' | 'phoneOpen' | 'phoneApp' | 'libraryTab'>) {
  const parts = [SCREEN_SLUG[s.screen] ?? 'inicio'];
  if (s.screen === 'world' && s.building && !(s.store && !s.store.from)) parts.push(s.building);
  if (s.screen === 'world' && s.store) parts.push('loja', s.store.id);
  if (s.screen === 'library' && s.libraryTab) parts.push(s.libraryTab);
  if (s.screen === 'world' && s.phoneOpen) parts.push('celular', ...(s.phoneApp ? [s.phoneApp] : []));
  return `#/${parts.join('/')}`;
}

function parse(hash: string) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const screen = SLUG_SCREEN[parts[0] ?? 'inicio'] ?? 'title';
  const rest = parts.slice(1);
  const ci = rest.indexOf('celular');
  const phone = ci >= 0;
  const phoneApp = phone ? ((rest[ci + 1] as AppId) ?? null) : null;
  let before = phone ? rest.slice(0, ci) : rest;
  const li = before.indexOf('loja');
  const store = li >= 0 ? before[li + 1] ?? null : null;
  if (li >= 0) before = before.slice(0, li);
  return { store, screen, building: screen === 'world' ? ((before[0] as PlaceId) ?? null) : null, libraryTab: screen === 'library' ? before[0] : undefined, phone, phoneApp };
}

let applying = false;

export function startRouter() {
  if (typeof window === 'undefined') return;
  // entrada "guarda": voltar a partir do início não sai do jogo
  history.replaceState({ iw: 'guard' }, '', '#/');
  history.pushState({ iw: 1 }, '', pathOf(useUI.getState()));

  useUI.subscribe((s, prev) => {
    if (applying) return;
    const next = pathOf(s);
    if (next !== pathOf(prev) && next !== location.hash) history.pushState({ iw: 1 }, '', next);
  });

  window.addEventListener('popstate', (e) => {
    if ((e.state as { iw?: unknown } | null)?.iw === 'guard' || !location.hash || location.hash === '#/') {
      // chegou ao começo do histórico: fica no jogo, no início
      applying = true;
      const u = useUI.getState();
      if (u.screen !== 'title') u.home();
      applying = false;
      history.pushState({ iw: 1 }, '', pathOf(useUI.getState()));
      return;
    }
    const t = parse(location.hash);
    const u = useUI.getState();
    applying = true;
    try {
      if (t.screen !== u.screen) {
        if (t.screen === 'title') u.home();
        else if (t.screen === 'library') u.openLibrary(null, t.libraryTab ?? 'modulos');
        else u.go(t.screen);
      }
      const v = useUI.getState();
      if (t.screen === 'library' && t.libraryTab && v.libraryTab !== t.libraryTab) useUI.setState({ libraryTab: t.libraryTab });
      if (t.screen === 'world') {
        if (t.store) {
          if (v.store?.id !== t.store) v.enterStore(t.store, t.building);
        } else if (v.store) {
          v.leaveStore();
          if (useUI.getState().building !== t.building) useUI.getState().enterBuilding(t.building);
        } else if (v.building !== t.building) v.enterBuilding(t.building);
        if (!t.phone && useUI.getState().phoneOpen) useUI.getState().closePhone();
        if (t.phone) useUI.getState().openPhone(t.phoneApp);
      }
    } finally {
      applying = false;
    }
    // se o estado não pôde reproduzir o endereço (ex.: sem jogo carregado), corrige a URL
    const real = pathOf(useUI.getState());
    if (real !== location.hash) history.replaceState({ iw: 1 }, '', real);
  });
}
