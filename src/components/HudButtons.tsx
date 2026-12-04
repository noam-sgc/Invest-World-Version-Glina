import { useEffect } from 'react';
import { useUI } from '../store/ui';

/** há outra janela aberta por cima (celular, Lume, configurações ou um diálogo)? então o Esc é dela */
export const overlayOpen = () => { const u = useUI.getState(); return u.phoneOpen || u.lumeOpen || u.settingsOpen || u.exitOpen || u.mapOpen || !!document.querySelector('[role=dialog]'); };

/**
 * Botões padrão do jogo (iguais na cidade, nos prédios, no mapa e nos jogos):
 * 🚪 Sair (tecla Esc) e 📱 Celular (tecla C), sempre com o mesmo visual e o mesmo atalho.
 */
export function ExitButton({ onExit, title = 'Sair', small = false, esc = false }: { onExit: () => void; title?: string; small?: boolean; /** liga o atalho Esc aqui (telas que ainda não têm o seu) */ esc?: boolean }) {
  useEffect(() => {
    if (!esc) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape' && !overlayOpen()) onExit(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [esc, onExit]);
  return (
    <button className={`icon-btn exit-btn ${small ? 'exit-sm' : ''}`} onClick={onExit} aria-label={title} title={`${title} (Esc)`}>
      🚪 <span>Sair</span> <kbd className="hud-kbd">Esc</kbd>
    </button>
  );
}

export function PhoneButton() {
  return (
    <button className="icon-btn phone-btn" onClick={() => useUI.getState().openPhone()} aria-label="Abrir celular" title="Celular (C)">
      📱 <kbd className="hud-kbd">C</kbd>
    </button>
  );
}

export function SettingsButton() {
  return (
    <button className="icon-btn" onClick={() => useUI.getState().setSettings(true)} aria-label="Configurações" title="Configurações">
      ⚙️
    </button>
  );
}
