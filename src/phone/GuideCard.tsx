import { useEffect, useRef, useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { MiniCard } from './apps/Explainers';
import { currentStep, isStepDone, trailFor } from './guide';
import { allActivities } from '../data/countryActivities';
import { useGame } from '../store/game';
import { toast, useUI } from '../store/ui';
import type { AppId } from '../types';

/** Observa o jogo e conclui sozinho os passos da trilha (com um aviso do Lume). Fica montado o tempo todo. */
export function GuideWatcher() {
  const track = useGame((s) => s.track);
  const started = useGame((s) => s.started);
  const doneKey = useGame((s) => trailFor(s.track).filter((st) => st.done(s)).map((st) => st.id).join(','));
  const primed = useRef(false);
  // missões dos países (Passaporte) concluem sozinhas quando a ação é feita
  const missionKey = useGame((s) => allActivities(s).filter((a) => a.kind === 'missao' && a.check?.(s) && s.countryDone?.[a.id] === undefined).map((a) => a.id).join(','));
  useEffect(() => {
    if (!missionKey) return;
    const g = useGame.getState();
    for (const a of allActivities(g)) {
      if (missionKey.split(',').includes(a.id)) {
        g.completeActivity(a.id, a.xp, true);
        toast({ icon: '🛂', title: `Missão do Passaporte concluída: ${a.title}`, body: a.lesson, kind: 'success' });
      }
    }
  }, [missionKey]);
  useEffect(() => {
    if (!started) return;
    const g = useGame.getState();
    const ids = doneKey ? doneKey.split(',') : [];
    const fresh = ids.filter((id) => !(g.guideDone ?? []).includes(id));
    fresh.forEach((id) => g.markGuide(id));
    if (primed.current && fresh.length && !g.guideOff) {
      const st = trailFor(g.track).find((x) => x.id === fresh[0]);
      g.addXp(15 * fresh.length);
      const next = currentStep(useGame.getState());
      toast({ icon: '✅', title: `Passo concluído: ${st?.title ?? ''}`, body: next ? `Próximo: ${next.step.title}. Abra o celular e eu te mostro como.` : 'Você terminou a trilha do celular! 🎉', kind: 'success' });
      if (next) useUI.getState().setHint(`✅ Muito bem! Próximo passo no celular: ${next.step.title}. ${next.step.todo}`);
    }
    primed.current = true;
  }, [doneKey, started, track]);
  return null;
}

/** Cartão do Lume dentro do celular: explica o passo atual, diz o que tocar e avisa o pré-requisito. */
export default function GuideCard({ app }: { app: AppId | null }) {
  const s = useGame();
  const cur = currentStep(s);
  const [openList, setOpenList] = useState(false);
  const [openMini, setOpenMini] = useState(false);
  const trail = trailFor(s.track);

  if (s.guideOff) {
    return (
      <button className="btn xs light" style={{ margin: '0 12px 8px', alignSelf: 'flex-start' }} onClick={() => useGame.getState().setGuideOff(false)}>
        🧭 Ligar o guia do Lume
      </button>
    );
  }
  if (!cur) {
    return app ? null : (
      <div className="notice ok small" style={{ margin: '0 12px 8px' }}>
        🎉 Você concluiu a trilha do celular! Continue explorando ou pergunte ao Lume qualquer dúvida.
      </div>
    );
  }
  const { step, index, total } = cur;
  // dentro de um app, só aparece se o passo atual for deste app
  if (app && step.app !== app) return null;
  const pre = step.prereq?.(s) ?? null;
  const here = app === step.app;
  const mini = step.mini;

  return (
    <section className="guide-card" aria-label="Guia do Lume" style={{ margin: app ? '0 0 10px' : '0 12px 8px' }}>
      <div className="row" style={{ alignItems: 'flex-start', gap: 8 }}>
        <LumeSVG size={42} talking />
        <div className="grow col" style={{ gap: 4, minWidth: 0 }}>
          <div className="tiny bold" style={{ opacity: 0.8 }}>
            🧭 Guia do Lume · {s.track === 'internacional' ? 'Internacional' : 'Nacional'} · passo {index + 1} de {total}
          </div>
          <div className="bold">{step.title}</div>
          <div className="small">{step.lume}</div>
          <div className="small guide-todo">👉 {step.todo}</div>
          {step.where && <div className="tiny" style={{ opacity: 0.75 }}>Onde: {step.where}</div>}
        </div>
      </div>
      <div className="quest-progress" aria-hidden="true">
        {trail.map((t, i) => (
          <div key={t.id} className={isStepDone(t, s) ? 'done' : i === index ? 'on' : ''} />
        ))}
      </div>
      {pre && (
        <div className="notice warn small col" style={{ gap: 4 }}>
          <span>⚠️ {pre.msg}</span>
          <button className="btn xs yellow" onClick={() => useUI.getState().openPhone(pre.app)}>{pre.label}</button>
        </div>
      )}
      <div className="row wrap" style={{ gap: 6 }}>
        {!here && (
          <button className="btn xs yellow" onClick={() => useUI.getState().openPhone(step.app)}>
            Ir para o app
          </button>
        )}
        {mini && (
          <button className="btn xs light" aria-expanded={openMini} onClick={() => setOpenMini(!openMini)}>
            📖 {openMini ? 'Esconder explicação' : 'Explicação simples'}
          </button>
        )}
        <button className="btn xs light" onClick={() => useGame.getState().markGuide(step.id)} title="Já sei fazer: pular este passo">
          Já sei, pular
        </button>
        <button className="btn xs ghost" onClick={() => setOpenList(!openList)} aria-expanded={openList}>
          {openList ? 'Fechar trilha' : 'Ver trilha'}
        </button>
        <button className="btn xs ghost" onClick={() => useGame.getState().setGuideOff(true)}>
          Desligar guia
        </button>
      </div>
      {openMini && mini && <MiniCard id={mini} open />}
      {openList && (
        <ol className="small" style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 2 }}>
          {trail.map((t, i) => (
            <li key={t.id} style={{ opacity: isStepDone(t, s) ? 0.6 : 1 }}>
              {isStepDone(t, s) ? '✅' : i === index ? '👉' : '⬜'} {t.title}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
