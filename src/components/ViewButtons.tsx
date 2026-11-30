import { useUI } from '../store/ui';

/** Dois botões: Visão aérea e Visão em primeira pessoa (a tecla V alterna entre as duas). */
export function ViewButtons() {
  const firstPerson = useUI((s) => s.firstPerson);
  const set = (v: boolean) => useUI.getState().setFirstPerson(v);
  return (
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
  );
}
