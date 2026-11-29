import { useMemo, useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { MultiLine } from '../components/Charts';
import { NumberInput } from '../components/Common';
import { LessonPlayer, QuestionCard, TopicCard } from '../components/Lesson';
import { BASE_FX, FX_SPREAD } from '../data/assets';
import { GLOSSARY, MODULES, TOPIC_MAP } from '../data/library';
import { DesafioBasico, TokenLimits } from '../components/Desafio';
import PhoneGuideLibrary from '../components/PhoneGuideLibrary';
import { COURSE, COURSES, COURSE_MAP, LENSES } from '../data/course';
import { LESSONS, LESSON_MAP, ENV_MAP, lessonRange } from '../data/lessons';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { InflationActivity, PortfolioCompare } from '../buildings/Activities';
import { TypesComparison, CotaGrid, CotaLegend } from '../phone/apps/BusinessApps';
import { money, normalize, pct, shuffle } from '../utils';
import LumeWidget from '../components/LumeWidget';

type Tab = 'modulos' | 'nacional' | 'internacional' | 'celular' | 'videos' | 'glossario' | 'simuladores' | 'comparadores' | 'quizzes' | 'progresso';

export default function LibraryScreen() {
  const ui = useUI();
  const tab = ((ui.libraryTab as Tab) || 'modulos') as Tab;
  // a aba fica no estado global para ter endereço próprio (#/biblioteca/<aba>) e funcionar com o "voltar" do navegador
  const setTab = (t: Tab) => useUI.setState({ libraryTab: t });
  const [mod, setMod] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(ui.libraryTopic);
  const [video, setVideo] = useState<string | null>(() => {
    const l = useUI.getState().libraryLesson;
    if (l) useUI.setState({ libraryLesson: null });
    return l;
  });
  const read = useGame((s) => s.topicsRead);

  const leave = () => {
    useUI.setState({ libraryTopic: null });
    ui.back();
  };

  const module = MODULES.find((m) => m.id === mod);

  return (
    <div className="page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={leave} aria-label="Voltar">
          ←
        </button>
        <h1 className="grow">📚 Biblioteca Financeira</h1>
        <span className="chip">{read.length}/{Object.keys(TOPIC_MAP).length} lidos</span>
      </div>
      <div style={{ padding: '8px 14px 0' }}>
        <div className="tabs" role="tablist" aria-label="Seções">
          {(['modulos', 'nacional', 'internacional', 'celular', 'videos', 'glossario', 'simuladores', 'comparadores', 'quizzes', 'progresso'] as Tab[]).map((t) => (
            <button
              key={t}
              role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`}
              onClick={() => {
                setTab(t);
                setTopic(null);
                setVideo(null);
                setMod(null);
              }}
            >
              {{ modulos: '📘 Cursos e módulos', nacional: '🏠 Curso Nacional', internacional: '🌍 Curso Internacional', celular: '📱 Guia do celular', videos: '🎬 Mini-aulas', glossario: '🔤 Glossário', simuladores: '🧮 Simuladores', comparadores: '⚖️ Comparadores', quizzes: '❓ Quizzes', progresso: '📈 Progresso' }[t]}
            </button>
          ))}
        </div>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        <div className="container col" style={{ gap: 12 }}>
          {topic ? (
            <>
              <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setTopic(null)}>
                ← Voltar
              </button>
              <TopicCard topic={TOPIC_MAP[topic]} />
              <TopicNav current={topic} onGo={setTopic} />
            </>
          ) : tab === 'modulos' ? (
            module ? (
              <>
                <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setMod(null)}>
                  ← Módulos
                </button>
                <ModulePage id={module.id} onTopic={setTopic} onLesson={(l) => { setTab('videos'); setVideo(l); }} />
              </>
            ) : (
              <>
                <div className="row" style={{ alignItems: 'flex-end' }}>
                  <LumeSVG size={70} talking />
                  <div className="speech left" style={{ marginBottom: 20 }}>Cada módulo junta as aulas do tema e sempre tem os mesmos 6 conteúdos: cotas, registro, blockchain, tokenização, carteira e offshore.</div>
                </div>
                {COURSES.map((c) => (
                  <CoursePage key={c.id} course={c.id} onModule={setMod} compact />
                ))}
              </>
            )
          ) : tab === 'nacional' || tab === 'internacional' ? (
            module ? (
              <>
                <button className="btn sm ghost" style={{ alignSelf: 'flex-start' }} onClick={() => setMod(null)}>
                  ← {tab === 'nacional' ? 'Curso de Investimento Nacional' : 'Curso de Investimento Internacional'}
                </button>
                <ModulePage id={module.id} onTopic={setTopic} onLesson={(l) => { setTab('videos'); setVideo(l); }} />
              </>
            ) : (
              <CoursePage course={tab} onModule={setMod} />
            )
          ) : tab === 'celular' ? (
            <PhoneGuideLibrary />
          ) : tab === 'videos' ? (
            video ? (
              <div className="panel">
                <LessonPlayer lessonId={video} onClose={() => setVideo(null)} />
              </div>
            ) : (
              <>
                <div className="notice dark small">🎬 Mini-aulas narradas pelo Lume (ative o som). Cada uma termina com um quiz e conta como aula concluída.</div>
                {COURSE.map((m) => (
                  <div key={m.id} className="col" style={{ gap: 8 }}>
                    <div className="bold">{m.course === 'nacional' ? '🏠 Curso Nacional' : '🌍 Curso Internacional'} · Módulo {COURSE.filter((x) => x.course === m.course).indexOf(m) + 1} · {m.icon} {m.title} · {lessonRange(m.lessons)}</div>
                    <div className="grid c2">
                      {m.lessons.map((l) => (
                        <VideoCard key={l} id={l} onPlay={() => setVideo(l)} />
                      ))}
                    </div>
                  </div>
                ))}
              </>
            )
          ) : tab === 'glossario' ? (
            <Glossary onTopic={setTopic} />
          ) : tab === 'simuladores' ? (
            <Simulators />
          ) : tab === 'comparadores' ? (
            <>
              <h3>Ação × cota tokenizada × token</h3>
              <TypesComparison />
              <h3>Carteiras</h3>
              <PortfolioCompare />
              <h3>Renda fixa</h3>
              <div className="notice dark small">Compare títulos no app Tesouro (aba Comparar) dentro da cidade. Lembre: taxa, prazo, liquidez, impostos e garantias juntos.</div>
            </>
          ) : tab === 'quizzes' ? (
            <Quizzes />
          ) : (
            <Progress />
          )}
        </div>
      </div>
      <LumeWidget />
    </div>
  );
}

function TopicNav({ current, onGo }: { current: string; onGo: (t: string) => void }) {
  const mod = MODULES.find((m) => m.topics.includes(current))!;
  const i = mod.topics.indexOf(current);
  return (
    <div className="row">
      {i > 0 && <button className="btn sm ghost" onClick={() => onGo(mod.topics[i - 1])}>← {TOPIC_MAP[mod.topics[i - 1]].title}</button>}
      <div className="spacer" />
      {i < mod.topics.length - 1 && <button className="btn sm yellow" onClick={() => onGo(mod.topics[i + 1])}>{TOPIC_MAP[mod.topics[i + 1]].title} →</button>}
    </div>
  );
}

function VideoCard({ id, onPlay }: { id: string; onPlay: () => void }) {
  const l = LESSONS.find((x) => x.id === id)!;
  const done = useGame((s) => s.completedLessons.includes(id));
  const env = ENV_MAP[l.env];
  return (
    <button className={`activity-card ${done ? 'done' : ''}`} onClick={onPlay}>
      <div className="ico" style={{ background: env.accent, fontSize: 26 }}>{done ? '✅' : '▶️'}</div>
      <div className="grow">
        <div className="tiny bold" style={{ color: env.color }}>CURSO {l.course?.toUpperCase()} · AULA {l.number} · {env.name}</div>
        <div className="bold">{l.title}</div>
        <div className="tiny muted">{l.topics.length * 3} cenas · {l.topics.length} perguntas</div>
      </div>
    </button>
  );
}

function Glossary({ onTopic }: { onTopic: (t: string) => void }) {
  const [q, setQ] = useState('');
  const list = GLOSSARY.filter((g) => !q || normalize(g.term + ' ' + g.def).includes(normalize(q)));
  return (
    <>
      <input className="input" placeholder="Buscar termo (ex.: liquidez, token, RSDR)…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar no glossário" />
      <div className="grid c2">
        {list.map((g) => {
          const t = Object.values(TOPIC_MAP).find((x) => normalize(x.title).includes(normalize(g.term).split(' ')[0]));
          return (
            <div key={g.term} className="card-light">
              <div className="bold">{g.term}</div>
              <div className="small">{g.def}</div>
              {t && <button className="btn xs light mt" onClick={() => onTopic(t.id)}>📘 {t.title}</button>}
            </div>
          );
        })}
      </div>
    </>
  );
}

function Simulators() {
  const [sim, setSim] = useState<'juros' | 'inflacao' | 'cambio' | 'carteira' | 'cotas'>('juros');
  return (
    <>
      <div className="tabs" role="tablist" aria-label="Seções">
        {(['juros', 'inflacao', 'cambio', 'carteira', 'cotas'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={sim === t} className={`tab ${sim === t ? 'active' : ''}`} onClick={() => { setSim(t); useGame.getState().markSimulator(t); }}>
            {{ juros: '❄️ Juros', inflacao: '📈 Inflação', cambio: '💱 Câmbio', carteira: '🧺 Carteira', cotas: '🪙 Cotas' }[t]}
          </button>
        ))}
      </div>
      {sim === 'juros' && <InterestSim />}
      {sim === 'inflacao' && <InflationActivity />}
      {sim === 'cambio' && <FxSim />}
      {sim === 'carteira' && <PortfolioCompare />}
      {sim === 'cotas' && <CotaSim />}
    </>
  );
}

function InterestSim() {
  const [P, setP] = useState(1000);
  const [rate, setRate] = useState(10);
  const [years, setYears] = useState(10);
  const [monthly, setMonthly] = useState(50);
  const data = useMemo(() => {
    const s: number[] = [];
    const c: number[] = [];
    const ap: number[] = [];
    let comp = P;
    for (let y = 0; y <= years; y++) {
      s.push(P * (1 + (rate / 100) * y));
      ap.push(P + monthly * 12 * y);
      c.push(comp);
      for (let m = 0; m < 12; m++) comp = comp * Math.pow(1 + rate / 100, 1 / 12) + monthly;
    }
    return { s, c, ap };
  }, [P, rate, years, monthly]);
  return (
    <div className="card-light col">
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))' }}>
        <label className="field">Valor inicial<NumberInput value={P} onChange={setP} /></label>
        <label className="field">Aporte mensal<NumberInput value={monthly} onChange={setMonthly} /></label>
        <label className="field">Taxa ao ano (%)<NumberInput value={rate} onChange={setRate} step={0.5} /></label>
        <label className="field">Anos<NumberInput value={years} onChange={(v) => setYears(Math.min(50, Math.round(v)))} /></label>
      </div>
      <MultiLine series={[{ data: data.ap, color: '#94a3b8' }, { data: data.s, color: '#3b82f6' }, { data: data.c, color: '#16a34a' }]} height={140} />
      <div className="row small"><span className="legend-dot" style={{ background: '#94a3b8' }} /> Só guardando (sem juros): <b>{money(data.ap[years])}</b></div>
      <div className="row small"><span className="legend-dot" style={{ background: '#3b82f6' }} /> Juros simples (só sobre o inicial, sem aportes): <b>{money(data.s[years])}</b></div>
      <div className="row small"><span className="legend-dot" style={{ background: '#16a34a' }} /> Juros compostos + aportes: <b>{money(data.c[years])}</b></div>
      <div className="notice info small">Tempo e constância fazem a bola de neve crescer. Simulação sem impostos, inflação ou variação de taxa — e taxas reais não são garantidas.</div>
    </div>
  );
}

function FxSim() {
  const [brl, setBrl] = useState(1000);
  const [rate, setRate] = useState(BASE_FX.USD);
  const [change, setChange] = useState(0);
  const ask = rate * (1 + FX_SPREAD / 2);
  const bid = rate * (1 + change / 100) * (1 - FX_SPREAD / 2);
  const usd = brl / ask;
  const back = usd * bid;
  return (
    <div className="card-light col">
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <label className="field">Valor em SR$<NumberInput value={brl} onChange={setBrl} /></label>
        <label className="field">Cotação do dólar siliciano<NumberInput value={rate} onChange={setRate} step={0.05} /></label>
      </div>
      <label className="field">
        Variação do dólar siliciano até você converter de volta: {change > 0 ? '+' : ''}{change}%
        <input type="range" min={-20} max={20} value={change} onChange={(e) => setChange(+e.target.value)} />
      </label>
      <div className="small">1) Comprando a {ask.toFixed(3)}: você recebe <b>SD$ {usd.toFixed(2)}</b></div>
      <div className="small">2) Vendendo a {bid.toFixed(3)}: volta <b>{money(back)}</b> ({pct(back / brl - 1)})</div>
      <div className="notice info small">Mesmo com variação 0%, você perde ~{(FX_SPREAD * 100).toFixed(0)}% pelo spread de ida e volta. A variação cambial pode aumentar ou reduzir o resultado — é o risco cambial.</div>
    </div>
  );
}

function CotaSim() {
  const [total, setTotal] = useState(100);
  const [owner, setOwner] = useState(60);
  const [mine, setMine] = useState(10);
  const [price, setPrice] = useState(10);
  const [newPrice, setNewPrice] = useState(12);
  const maxMine = total - owner;
  const m = Math.min(mine, maxMine);
  return (
    <div className="card-light col">
      <div className="notice info small">Exemplo do jogo: Mundo Tech tem 100 cotas a SR$ 10. A dona mantém 60 e oferece 40. Você compra 10 → 10%.</div>
      <label className="field">Total de cotas: {total}<input type="range" min={10} max={500} step={10} value={total} onChange={(e) => { setTotal(+e.target.value); setOwner(Math.min(owner, +e.target.value)); }} /></label>
      <label className="field">Cotas do dono: {owner}<input type="range" min={1} max={total} value={owner} onChange={(e) => setOwner(+e.target.value)} /></label>
      <label className="field">Cotas que você compra: {m}<input type="range" min={0} max={maxMine} value={m} onChange={(e) => setMine(+e.target.value)} /></label>
      <CotaGrid total={total} owner={owner} mine={m} others={0} />
      <CotaLegend />
      <div className="grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <label className="field">Preço de compra<NumberInput value={price} onChange={setPrice} /></label>
        <label className="field">Preço simulado depois<NumberInput value={newPrice} onChange={setNewPrice} /></label>
      </div>
      <div className="small">
        Sua participação: <b>{((m / total) * 100).toFixed(1)}%</b> · investiu {money(m * price)} · agora vale <b>{money(m * newPrice)}</b>{' '}
        (<span className={newPrice >= price ? 'up' : 'down'}>{newPrice >= price ? 'valorização' : 'desvalorização'} de {pct(newPrice / price - 1)}</span>)
      </div>
      <div className="notice warn small">Cotas do jogo são fictícias. Valorização e desvalorização são simuladas e não representam ativos reais.</div>
    </div>
  );
}

function Quizzes() {
  const [mod, setMod] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const module = MODULES.find((m) => m.id === mod);
  const qs = useMemo(() => (module ? shuffle(module.topics).map((t) => TOPIC_MAP[t]) : []), [module]);
  if (!module)
    return (
      <div className="grid c3">
        {MODULES.map((m) => (
          <button key={m.id} className="module-card" style={{ background: `linear-gradient(135deg, ${m.color}, #1e3a8a)`, minHeight: 100 }} onClick={() => { setMod(m.id); setI(0); setScore(0); }}>
            <span className="mi">{m.icon}</span>
            <span className="bold">Quiz: {m.title}</span>
            <span className="tiny">{m.topics.length} perguntas com correção</span>
          </button>
        ))}
      </div>
    );
  if (i >= qs.length)
    return (
      <div className="panel col" style={{ alignItems: 'center', textAlign: 'center' }}>
        <LumeSVG size={90} mood="wow" />
        <h2>{score}/{qs.length} acertos</h2>
        <p className="muted">{score === qs.length ? 'Perfeito!' : 'Revise os conteúdos em que teve dúvida no módulo.'}</p>
        <button className="btn yellow" onClick={() => setMod(null)}>Outros quizzes</button>
      </div>
    );
  return (
    <>
      <div className="row">
        <button className="btn sm ghost" onClick={() => setMod(null)}>←</button>
        <b className="grow">{module.title} · {i + 1}/{qs.length}</b>
        <span className="chip">✅ {score}</span>
      </div>
      <QuestionCard q={qs[i].question} onAnswered={(ok) => { setAnswered(true); if (ok) setScore(score + 1); }} />
      <button className="btn green" disabled={!answered} onClick={() => { setAnswered(false); setI(i + 1); }}>Próxima</button>
    </>
  );
}

function Progress() {
  const s = useGame();
  return (
    <div className="col">
      {MODULES.map((m) => {
        const done = m.topics.filter((t) => s.topicsRead.includes(t)).length;
        return (
          <div key={m.id} className="card-light">
            <div className="row">
              <span style={{ fontSize: 22 }}>{m.icon}</span>
              <b className="grow">{m.title}</b>
              <span className="small">{done}/{m.topics.length}</span>
            </div>
            <div className="progress mt"><div style={{ width: `${(done / m.topics.length) * 100}%` }} /></div>
          </div>
        );
      })}
      <div className="card-light small">
        🎬 Aulas concluídas: <b>{s.completedLessons.length}/{LESSONS.length}</b> · 🧮 Simuladores usados: <b>{s.simulatorsUsed.length}</b>
      </div>
    </div>
  );
}

/** Página de um módulo: aulas do tema, os 6 conteúdos fixos e as leituras. */
function ModulePage({ id, onTopic, onLesson }: { id: string; onTopic: (t: string) => void; onLesson: (l: string) => void }) {
  const m = COURSE_MAP[id];
  const read = useGame((s) => s.topicsRead);
  const done = useGame((s) => s.completedLessons);
  const idx = COURSE.filter((x) => x.course === m.course).findIndex((x) => x.id === id);
  return (
    <div className="col" style={{ gap: 12 }}>
      <div className="card-light" style={{ background: `linear-gradient(135deg, ${m.color}, #1e3a8a)`, color: '#fff' }}>
        <div className="tiny bold" style={{ opacity: 0.85 }}>CURSO {m.course === 'nacional' ? 'NACIONAL' : 'INTERNACIONAL'} · MÓDULO {idx + 1} · {lessonRange(m.lessons)}</div>
        <h2 style={{ margin: '2px 0' }}>{m.icon} {m.title}</h2>
        <div className="small">{m.intro}</div>
      </div>
      <h3>🎬 Aulas do módulo</h3>
      <div className="grid c2">
        {m.lessons.map((l) => {
          const ls = LESSON_MAP[l];
          return (
            <button key={l} className={`activity-card ${done.includes(l) ? 'done' : ''}`} onClick={() => onLesson(l)}>
              <div className="ico" style={{ background: '#e0e7ff' }}>{done.includes(l) ? '✅' : '▶️'}</div>
              <div className="grow">
                <div className="tiny bold" style={{ color: '#6366f1' }}>CURSO {ls.course?.toUpperCase()} · AULA {ls.number}</div>
                <div className="bold">{ls.title}</div>
                <div className="tiny muted">{ls.topics.length} conteúdos · quiz</div>
              </div>
            </button>
          );
        })}
      </div>
      <h3>🧩 Os 6 conteúdos deste módulo</h3>
      <div className="grid c3">
        {LENSES.map((l) => (
          <div key={l.key} className="card-light col" style={{ gap: 4, borderTop: `5px solid ${l.color}` }}>
            <div className="bold">{l.icon} {l.label}</div>
            <div className="small">{m.lenses[l.key]}</div>
          </div>
        ))}
      </div>
      {(id === 'm6' || id === 'mi7') && (
        <>
          <h3>🧩 O que o token representa (e o que não representa)</h3>
          <TokenLimits />
        </>
      )}
      <h3>📖 Leituras</h3>
      <div className="grid c2">
        {m.topics.map((t) => (
          <button key={t} className="activity-card" onClick={() => onTopic(t)}>
            <div className="ico" style={{ background: '#eef2ff' }}>{TOPIC_MAP[t].icon}</div>
            <div className="grow">
              <div className="bold">{TOPIC_MAP[t].title} {read.includes(t) && '✅'}</div>
              <div className="tiny muted">Explicação · analogia · ilustração · situação · pergunta</div>
            </div>
          </button>
        ))}
      </div>
      {id === 'm10d' && (
        <>
          <h3>🎯 Prática guiada: meu primeiro investimento internacional</h3>
          <DesafioBasico />
        </>
      )}
    </div>
  );
}

/** Curso (Nacional ou Internacional): apresentação e os módulos dele. */
function CoursePage({ course, onModule, compact }: { course: 'nacional' | 'internacional'; onModule: (id: string) => void; compact?: boolean }) {
  const c = COURSES.find((x) => x.id === course)!;
  const read = useGame((s) => s.topicsRead);
  const done = useGame((s) => s.completedLessons);
  const mods = COURSE.filter((m) => m.course === course);
  const lessons = mods.flatMap((m) => m.lessons);
  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="card-light" style={{ background: `linear-gradient(135deg, ${c.color}, #0b1a4a)`, color: '#fff' }}>
        <h2 style={{ margin: 0 }}>{c.icon} {c.title}</h2>
        {!compact && <div className="small" style={{ marginTop: 4 }}>{c.intro}</div>}
        <div className="tiny" style={{ marginTop: 6, opacity: 0.9 }}>
          {mods.length} módulos · {lessons.length} aulas · {lessons.filter((l) => done.includes(l)).length} concluídas · cada módulo com os 6 conteúdos (cotas, registro, blockchain, tokenização, carteira e offshore)
        </div>
      </div>
      <div className="grid c3">
        {mods.map((m) => {
          const i = mods.indexOf(m);
          const r = m.topics.filter((t) => read.includes(t)).length;
          return (
            <button key={m.id} className="module-card" style={{ background: `linear-gradient(135deg, ${m.color}, #1e3a8a)` }} onClick={() => onModule(m.id)}>
              <span className="mi">{m.icon}</span>
              <span className="tiny bold" style={{ opacity: 0.85 }}>MÓDULO {i + 1}</span>
              <span className="bold" style={{ fontSize: 17 }}>{m.title}</span>
              <div className="progress" style={{ width: '100%' }}>
                <div style={{ width: `${(r / m.topics.length) * 100}%` }} />
              </div>
              <span className="tiny">{lessonRange(m.lessons)} · {r}/{m.topics.length} leituras · 6 conteúdos</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
