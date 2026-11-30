import { useState } from 'react';
import { INTERIORS } from '../../interiors/data';
import { panelContent } from '../../interiors/InteriorScreen';
import { PLACE_MAP } from '../../data/lessons';
import { envUnlocked, lockText } from '../../data/progression';
import { useGame } from '../../store/game';
import { levelFromXp } from '../../utils';
import type { PlaceId } from '../../types';

/** Lugares da cidade no celular: as mesmas atividades dos prédios, para fazer de qualquer lugar. Contam para as missões. */
const SKIP = new Set(['exit', 'worldmap']);
const PLACES_ORDER: PlaceId[] = ['banco', 'financeiro', 'empresarial', 'digital', 'cambio', 'global', 'conectada', 'mercado', 'shopping', 'restaurante'];

export function LugaresApp() {
  const xp = useGame((s) => s.xp);
  const visited = useGame((s) => s.visited);
  const mode = useGame((s) => s.mode);
  const journeyDone = useGame((s) => s.journey.done);
  const level = levelFromXp(xp);
  const [open, setOpen] = useState<{ place: PlaceId; id: string } | null>(null);

  if (open) {
    const st = INTERIORS[open.place].stations.find((x) => x.id === open.id);
    return (
      <div className="col" style={{ gap: 8 }}>
        <button className="btn xs light" style={{ alignSelf: 'flex-start' }} onClick={() => setOpen(null)}>← Lugares</button>
        <div className="bold">{st?.icon} {st?.label} · {PLACE_MAP[open.place].name}</div>
        <div className="small muted">{st?.hint}</div>
        {st && panelContent(st.panel, () => setOpen(null))}
      </div>
    );
  }

  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="notice info small">
        📍 Aqui você faz pelo celular o mesmo que faria dentro dos prédios (orçamento, metas, aulas, renda fixa, bolsa…). <b>Vale para as missões</b>, como se você estivesse lá.
      </div>
      {PLACES_ORDER.map((pid) => {
        const def = PLACE_MAP[pid];
        const it = INTERIORS[pid];
        if (!def || !it) return null;
        const ok = mode === 'compacta' || journeyDone || envUnlocked(it.env, level, visited);
        return (
          <section key={pid} className="card-light col" aria-label={def.name} style={{ gap: 6, opacity: ok ? 1 : 0.7 }}>
            <div className="bold">{def.icon} {def.name} {!ok && <span className="chip">🔒 {lockText(it.env, level, visited)}</span>}</div>
            {ok &&
              it.stations
                .filter((x) => !SKIP.has(x.panel.split(':')[0]))
                .map((x) => (
                  <button
                    key={x.id}
                    className="list-item"
                    onClick={() => {
                      const g = useGame.getState();
                      g.markVisit(it.env);
                      if (it.env === 'banco') g.markVisit('cidade');
                      setOpen({ place: pid, id: x.id });
                    }}
                  >
                    <span aria-hidden="true" style={{ fontSize: 22 }}>{x.icon}</span>
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="bold small">{x.label}</div>
                      <div className="tiny muted">{x.verb}</div>
                    </div>
                  </button>
                ))}
          </section>
        );
      })}
    </div>
  );
}
