import { useUI } from './store/ui';

/**
 * Caixas de texto flutuantes (balões da Lina e do Lume, dicas e cartões de próximo passo):
 * ao tocar/clicar em qualquer ponto delas, elas somem da tela.
 */
const PLAIN = '.lina-dock, .lina-bubble, .hero-speech, .lume-fab .bubble';
const WITH_BUTTONS = '.mission-card';
const MISSION = '[aria-label="Jornada de Aprendizado Rápido"]';

function hide(el: HTMLElement) {
  const prev = el.style.display;
  el.style.display = 'none';
  // se o conteúdo mudar (novo passo/dica), a caixa volta a aparecer
  const text = el.textContent;
  const mo = new MutationObserver(() => {
    if (el.textContent !== text) { el.style.display = prev; mo.disconnect(); }
  });
  mo.observe(el, { childList: true, subtree: true, characterData: true });
}

export function startFloatDismiss() {
  if (typeof document === 'undefined') return;
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement | null;
    if (!t || !t.closest) return;
    const plain = t.closest<HTMLElement>(PLAIN);
    if (plain) {
      e.stopPropagation();
      e.preventDefault();
      if (plain.matches('.lume-fab .bubble')) useUI.getState().setHint(null);
      hide(plain);
      return;
    }
    if (t.closest('button, a, input, select, textarea')) return;
    const card = t.closest<HTMLElement>(WITH_BUTTONS);
    if (card) { hide(card); return; }
    // painel da missão do Lume: tocar no texto = "Agora não, quero ver a cidade"
    const mission = t.closest<HTMLElement>(MISSION);
    if (mission) mission.querySelector<HTMLButtonElement>('button.ghost')?.click();
  }, true);
}
