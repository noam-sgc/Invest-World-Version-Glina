import { useUI } from '../store/ui';
import { moveFlags, turnCamera } from '../world/moveFlags';

/** Celular (C) e Pular (J); correr segue na tecla Shift. Funciona na cidade, nos prédios, nas lojas e na primeira pessoa. */
export function MoveButtons() {
  // correr continua na tecla Shift; no lugar do botão de correr fica o celular (mesmo tamanho)
  return (
    <div className="view-btns" role="group" aria-label="Movimento">
      <button className="view-btn" onClick={() => useUI.getState().openPhone()} aria-label="Abrir o celular" title="Celular (tecla C)">
        <span aria-hidden="true">📱</span>
        <span className="lbl">Celular <kbd>C</kbd></span>
      </button>
      <button className="view-btn" onPointerDown={(e) => { e.preventDefault(); moveFlags.jump = true; }} onKeyDown={(e) => { if (e.key === 'Enter') moveFlags.jump = true; }} aria-label="Pular" title="Pular (tecla J)">
        <span aria-hidden="true">⤴️</span>
        <span className="lbl">Pular <kbd>J</kbd></span>
      </button>
    </div>
  );
}

/** Dois botões: Visão aérea e Visão em primeira pessoa (a tecla V alterna entre as duas). */
export function ViewButtons() {
  const firstPerson = useUI((s) => s.firstPerson);
  const inside = useUI((s) => s.screen !== 'world' || !!s.building);
  const set = (v: boolean) => useUI.getState().setFirstPerson(v);
  return (
    <div className="ctl-dock" role="toolbar" aria-label="Controles de visão e movimento">
    <div className="view-btns" role="group" aria-label="Tipo de visão">
      <button className={`view-btn ${!firstPerson ? 'on' : ''}`} onClick={() => set(false)} aria-pressed={!firstPerson} aria-label="Visão aérea" title="Visão aérea (V alterna)">
        <span aria-hidden="true">🗺️</span>
        <span className="lbl">Visão aérea</span>
      </button>
      <button className={`view-btn ${firstPerson ? 'on' : ''}`} onClick={() => set(true)} aria-pressed={firstPerson} aria-label="Visão em primeira pessoa" title="Visão em primeira pessoa (V alterna)">
        <span aria-hidden="true">👁️</span>
        <span className="lbl lbl-full">Visão em primeira pessoa</span>
        <span className="lbl lbl-short">Primeira pessoa</span>
      </button>
    </div>
    {!firstPerson && !inside && (
      <div className="view-btns cam-btns" role="group" aria-label="Girar a câmera">
        <button className="view-btn" onClick={() => turnCamera(1)} aria-label="Girar a câmera para a esquerda" title="Girar a câmera (Q)">
          <span aria-hidden="true">⟲</span>
          <span className="lbl">Girar <kbd>Q</kbd></span>
        </button>
        <button className="view-btn" onClick={() => turnCamera(-1)} aria-label="Girar a câmera para a direita" title="Girar a câmera (E)">
          <span aria-hidden="true">⟳</span>
          <span className="lbl">Girar <kbd>E</kbd></span>
        </button>
      </div>
    )}
    <MoveButtons />
    </div>
  );
}
