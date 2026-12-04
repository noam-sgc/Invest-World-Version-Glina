import { useEffect, useMemo, useRef, useState } from 'react';
import { Reforco, TrilhaAdaptada } from '../components/Reforco';
import { LEAN } from '../edition';
import { LumeSVG } from '../components/Characters';
import { MultiLine, LineChart } from '../components/Charts';
import { Modal, speak, stopSpeaking, whenSpeechDone } from '../components/Common';
import { EXPLAIN_CHOICES } from '../data/tests';
import { CotaGrid, CotaLegend, TypesComparison } from '../phone/apps/BusinessApps';
import { fxAsk, useGame } from '../store/game';
import { toast, useUI } from '../store/ui';
import { validateChain } from '../sim/ledger';
import { localSymbol, money, pct, pushHistory } from '../utils';
import { LearningTest, ReportView } from './LearningTest';
import LinaImg from '../components/LinaImg';

const STEPS = ['Início', 'Teste inicial', 'Cota', 'Tokenização', 'Carteira', 'Risco', 'Internacional', 'Comparar', 'Explique', 'Teste final', 'Relatório'];

function setMundoTech(price: number, troubled = false) {
  useGame.setState((s) => ({
    cotaMarket: s.cotaMarket.map((l) => (l.id === 'mundotech' ? { ...l, price, troubled, history: pushHistory(l.history, price, 60) } : l)),
  }));
}

/** Guias da jornada: o Lume explica e a Lina completa, em linguagem simples (diálogo em balões, com voz de cada um). */
function Lume({ children, mood = 'happy', lina }: { children: React.ReactNode; mood?: 'happy' | 'wow' | 'think'; lina?: React.ReactNode }) {
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (LEAN || useGame.getState().settings.lumeSpeaks === false) return; // Glina: sem a fala do Lume (só o personagem)
    let cancel = () => {};
    const t = setTimeout(() => {
      speak(a.current?.textContent ?? '', true, 'main', { character: 'lume' });
      if (lina) cancel = whenSpeechDone(() => { speak(b.current?.textContent ?? '', true, 'main', { character: 'lina' }); }, 30000);
    }, 500);
    return () => { clearTimeout(t); cancel(); stopSpeaking(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="col" style={{ gap: 4 }}>
      <div className="row" style={{ alignItems: 'flex-end', gap: 10 }}>
        <div style={{ flexShrink: 0 }}>
          <LumeSVG size={80} talking mood={mood} />
        </div>
        {!LEAN && <div className="speech left" style={{ marginBottom: 24, flex: 1 }}>
          <b className="guide-name">Lume</b>
          <div ref={a}>{children}</div>
        </div>}
      </div>
      {lina && !LEAN && (
        <div className="row" style={{ alignItems: 'flex-end', gap: 10, flexDirection: 'row-reverse' }}>
          <span style={{ flexShrink: 0 }} className="journey-lina"><LinaImg src="/lina/lina2.png" /></span>
          <div className="speech right" style={{ marginBottom: 12, flex: 1 }}>
            <b className="guide-name">Lina</b>
            <div ref={b}>{lina}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function JourneyScreen() {
  const j = useGame((s) => s.journey);
  const setJ = useGame((s) => s.setJourney);
  const pre = useGame((s) => s.preTest);
  const go = useUI((s) => s.go);
  const [step, setStep] = useState(() => (j.done ? 10 : Math.max(j.step, 0)));
  const next = () => {
    const n = step + 1;
    setStep(n);
    setJ({ step: n, started: true });
    document.querySelector('.page-body')?.scrollTo({ top: 0 });
  };

  return (
    <div className="page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={() => useUI.getState().back()} aria-label="Sair da jornada">
          ✕
        </button>
        <div className="grow">
          <div className="tiny bold" style={{ color: 'var(--yellow)' }}>MISSÃO ESPECIAL · {step + 1}/{STEPS.length} · {STEPS[step]}</div>
          <h1 style={{ fontSize: 19 }}>🌍 Meu Primeiro Investimento Internacional</h1>
        </div>
      </div>
      <div style={{ padding: '8px 14px' }}>
        <div className="journey-steps">
          {STEPS.map((_, k) => (
            <div key={k} className={k < step ? 'done' : k === step ? 'on' : ''} />
          ))}
        </div>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        <div className="container col" style={{ gap: 14, maxWidth: 760 }}>
          {step === 0 && <Intro onNext={() => (pre ? setStep(2) : next())} />}
          {step === 1 && (
            <LearningTest
              kind="pre"
              onDone={(r) => {
                useGame.getState().savePreTest(r);
                toast({ icon: '📝', title: `Teste inicial: ${r.correct}/${r.total}`, body: 'Vamos ver quanto isso muda no final!', kind: 'info' });
                next();
              }}
            />
          )}
          {step === 2 && <><TrilhaAdaptada /><Reforco concepts={['cota', 'acao']} /><StepCota onNext={next} /></>}
          {step === 3 && <><Reforco concepts={['tokenizacao', 'registro']} /><StepToken onNext={next} /></>}
          {step === 4 && <><Reforco concepts={['carteira']} /><StepWallet onNext={next} /></>}
          {step === 5 && <><Reforco concepts={['risco', 'golpes']} /><StepRisk onNext={next} /></>}
          {step === 6 && <><Reforco concepts={['diversificacao', 'cambio', 'internacional']} /><StepInternational onNext={next} /></>}
          {step === 7 && <StepCompare onNext={next} />}
          {step === 8 && <StepExplain onNext={next} />}
          {step === 9 && (
            <LearningTest
              kind="post"
              onDone={(r) => {
                useGame.getState().savePostTest(r);
                setJ({ done: true });
                if (useGame.getState().award('investidor-global')) useUI.getState().showAchievement('investidor-global');
                next();
              }}
            />
          )}
          {step === 10 && (
            <>
              <Lume mood="wow" lina={<>Que jornada! Agora é só explorar a cidade e usar o que aprendeu. Eu e o Lume estamos por perto!</>}>Parabéns! Você completou a missão e ganhou a conquista <b>Investidor Global</b> 🏆. Veja seu relatório de aprendizagem.</Lume>
              <ReportView />
              <div className="row wrap">
                <button className="btn yellow big grow" onClick={() => go('world')}>
                  Explorar a cidade completa →
                </button>
                <button className="btn ghost" onClick={() => { useGame.getState().resetJourney(); setStep(0); }}>
                  Refazer missão
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Intro({ onNext }: { onNext: () => void }) {
  return (
    <>
      <Lume lina={<>Oi, eu sou a Lina! Se alguma palavra parecer difícil, eu explico em linguagem de todo dia. Cota, por exemplo, é só um pedacinho de uma empresa.</>}>
        Olá! Eu sou o Lume 🌍. Nesta missão (≈15 min) você vai entender, na prática, o que é uma <b>cota tokenizada</b>: o que ela representa, o que <b>não</b> garante e quais
        riscos e perguntas considerar antes de investir — inclusive fora do Brasil.
      </Lume>
      <div className="panel col">
        <h3>Os 5 conceitos da missão</h3>
        <div className="grid c2">
          {[
            ['🍰', 'Cota', 'uma parte de um conjunto'],
            ['🪙', 'Tokenização', 'representação digital'],
            ['👛', 'Carteira', 'onde você acompanha seus ativos'],
            ['⛓️', 'Registro', 'o que fica gravado — e seus limites'],
            ['⚠️', 'Risco', 'possibilidade de perdas'],
          ].map(([i, t, d]) => (
            <div key={t} className="row" style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 10 }}>
              <span style={{ fontSize: 28 }}>{i}</span>
              <div>
                <div className="bold">{t}</div>
                <div className="small muted">{d}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="notice warn small">Tudo aqui é fictício e educativo: não é recomendação de investimento e nenhuma operação é real.</div>
      </div>
      <button className="btn yellow big" onClick={onNext}>
        Começar →
      </button>
    </>
  );
}

export function StepCota({ onNext }: { onNext: () => void }) {
  const l = useGame((s) => s.cotaMarket.find((x) => x.id === 'mundotech'))!;
  const holding = useGame((s) => s.cotaHoldings.find((h) => h.companyId === 'mundotech'));
  const [qty, setQty] = useState(10);
  const [ans, setAns] = useState<number | null>(null);
  const mine = holding?.qty ?? 0;
  return (
    <>
      <Lume lina={<>Pense numa pizza de 100 fatias: cada cota é uma fatia. Quem tem mais fatias recebe mais do lucro. Compre algumas e responda à pergunta ao lado!</>}>
        Esta é a <b>Mundo Tech</b>, uma startup (empresa limitada). O capital dela foi dividido em <b>100 cotas</b> iguais: cada uma é <b>1%</b> da empresa e dá direito a 1% dos
        lucros (e das perdas). A dona, Ana, ficou com 60 e ofereceu 40, a {localSymbol()} {l.price.toFixed(2)} cada.
      </Lume>
      <div className="card-light col">
        <div className="cota-split">
          <div className="col" style={{ gap: 8 }}>
            <CotaGrid total={100} owner={60} mine={mine} others={Math.max(0, 40 - l.available - mine)} />
            <CotaLegend />
          </div>
          <div className="col" style={{ gap: 8 }}>
            {mine === 0 ? (
              <>
                <label className="field">
                  Quantas cotas você quer comprar? {qty} = {qty}% · {money(qty * l.price)}
                  <input type="range" min={1} max={Math.min(40, l.available)} value={qty} onChange={(e) => setQty(+e.target.value)} />
                </label>
                <button
                  className="btn green"
                  onClick={() => {
                    const r = useGame.getState().buyNpcCota('mundotech', qty);
                    useGame.getState().setJourney({ cotasBought: qty });
                    toast({ icon: '🍰', title: r.msg, kind: r.ok ? 'success' : 'warn' });
                  }}
                >
                  Comprar {qty} cotas
                </button>
              </>
            ) : (
              <>
                <div className="bold">Se a Mundo Tech distribuir {localSymbol()} 1.000 de resultados entre as cotas, quanto você recebe?</div>
                {[mine * 1, mine * 10, mine * 100].map((v, i) => (
                  <button key={i} className={`quiz-opt ${ans !== null ? (i === 1 ? 'right' : ans === i ? 'wrong' : '') : ''}`} disabled={ans !== null} onClick={() => setAns(i)}>
                    {money(v)}
                  </button>
                ))}
                {ans !== null && <div className={`notice ${ans === 1 ? 'ok' : 'warn'}`}>{localSymbol()} 1.000 ÷ 100 cotas = {localSymbol()} 10 por cota. Com {mine} cotas: {money(mine * 10)}. Participação proporcional!</div>}
              </>
            )}
          </div>
        </div>
        {mine > 0 && (
          <div className="notice ok">
            Você tem <b>{mine} cotas = {mine}%</b> da Mundo Tech. A Ana mantém 60%, e ainda restam {l.available} cotas disponíveis.
          </div>
        )}
      </div>
      <button className="btn yellow big" disabled={mine === 0 || ans === null} onClick={onNext}>
        Continuar →
      </button>
    </>
  );
}

const ROLES = [
  { id: 'emissor', label: '🏢 Emissor', fn: 'Cria a cota/token e é responsável pelo que ele representa' },
  { id: 'custodia', label: '🔐 Custódia', fn: 'Guarda o ativo ou as chaves de acesso em nome do investidor' },
  { id: 'rede', label: '🌐 Rede', fn: 'Sistema onde o registro das transferências acontece' },
  { id: 'contrato', label: '🤖 Contrato inteligente', fn: 'Programa que executa regras automaticamente' },
];

export function StepToken({ onNext }: { onNext: () => void }) {
  const ledger = useGame((s) => s.ledger);
  const [tampered, setTampered] = useState(false);
  const [match, setMatch] = useState<Record<string, string>>({});
  const [pickRole, setPickRole] = useState<string | null>(null);
  const fns = useMemo(() => [...ROLES].sort(() => Math.random() - 0.5), []);
  const last = ledger.filter((b) => b.data.includes('Mundo Tech')).slice(-1)[0] ?? ledger[ledger.length - 1];
  const prevBlock = ledger.find((b) => b.index === last.index - 1);
  const correct = Object.entries(match).filter(([r, f]) => r === f).length;
  const allDone = Object.keys(match).length === ROLES.length;
  const bad = validateChain(ledger);

  return (
    <>
      <Lume lina={<>Hash é como uma impressão digital: se alguém mudar o bloco, a impressão digital muda e todo mundo percebe. Por isso o registro é confiável.</>}>
        Sua compra foi <b>tokenizada</b>: virou um registro digital. Olhe o bloco abaixo: ele guarda a transferência e o <b>hash</b> (impressão digital) do bloco anterior.
      </Lume>
      <div className="chain">
        {prevBlock && (
          <div className="block">
            <b>Bloco #{prevBlock.index}</b>
            <div className="small" style={{ minHeight: 30 }}>{prevBlock.data}</div>
            <div className="hash">hash: {prevBlock.hash.slice(0, 20)}…</div>
          </div>
        )}
        <div className="block-link">🔗</div>
        <div className={`block ${bad !== -1 ? 'bad' : ''}`}>
          <b>Bloco #{last.index}</b>
          <div className="small" style={{ minHeight: 30 }}>{last.data}</div>
          <div className="hash">anterior: {last.prevHash.slice(0, 20)}…</div>
          <div className="hash">hash: <b>{last.hash.slice(0, 20)}…</b></div>
        </div>
      </div>
      {!tampered ? (
        <button
          className="btn red"
          onClick={() => {
            if (prevBlock && prevBlock.index > 0) useGame.getState().tamperBlock(prevBlock.index, prevBlock.data + ' (ALTERADO)');
            setTampered(true);
            useGame.getState().setJourney({ tamperTried: true });
          }}
        >
          🕵️ Tentar alterar o bloco anterior
        </button>
      ) : (
        <div className="card-light col">
          <div className={`notice ${bad !== -1 ? 'err' : 'ok'}`}>{bad !== -1 ? '❌ A cadeia quebrou! O hash do bloco alterado não confere mais — a fraude ficou evidente.' : 'O registro foi verificado.'}</div>
          <div className="small">
            ✅ O que o registro <b>garante</b>: histórico organizado e alterações evidentes.
            <br />❌ O que ele <b>não garante</b>: que a empresa vá bem, que a cota valorize, que você consiga vender quando quiser, nem que recupere dinheiro em caso de erro ou golpe.
          </div>
          {bad !== -1 && <button className="btn xs light" onClick={() => useGame.getState().repairChain()}>🔧 Restaurar o registro</button>}
        </div>
      )}
      <div className="card-light col">
        <div className="bold">Quem é quem? Toque em um papel e depois na função correta.</div>
        <div className="row wrap">
          {ROLES.map((r) => (
            <button key={r.id} className={`btn sm ${pickRole === r.id ? 'yellow' : match[r.id] ? (match[r.id] === r.id ? 'green' : 'red') : 'light'}`} onClick={() => setPickRole(r.id)} disabled={!!match[r.id]}>
              {r.label}
            </button>
          ))}
        </div>
        {fns.map((f) => {
          const owner = Object.entries(match).find(([, v]) => v === f.id)?.[0];
          return (
            <button
              key={f.id}
              className={`quiz-opt ${owner ? (owner === f.id ? 'right' : 'wrong') : ''}`}
              disabled={!pickRole || !!owner}
              onClick={() => {
                if (!pickRole) return;
                const m = { ...match, [pickRole]: f.id };
                setMatch(m);
                setPickRole(null);
                if (Object.keys(m).length === ROLES.length) useGame.getState().setJourney({ rolesCorrect: Object.entries(m).filter(([a, b]) => a === b).length });
              }}
            >
              {f.fn} {owner && `→ ${ROLES.find((r) => r.id === owner)!.label}`}
            </button>
          );
        })}
        {allDone && (
          <div className={`notice ${correct === 4 ? 'ok' : 'warn'}`}>
            {correct}/4 corretos. Cada papel pode falhar: emissor ir mal, custodiante perder chaves, rede ficar congestionada, contrato ter bug.
            {correct < 4 && <button className="btn xs light" style={{ marginLeft: 6 }} onClick={() => setMatch({})}>Tentar de novo</button>}
          </div>
        )}
      </div>
      <button className="btn yellow big" disabled={!tampered || !allDone} onClick={onNext}>
        Continuar →
      </button>
    </>
  );
}

export function StepWallet({ onNext }: { onNext: () => void }) {
  const holding = useGame((s) => s.cotaHoldings.find((h) => h.companyId === 'mundotech'));
  const l = useGame((s) => s.cotaMarket.find((x) => x.id === 'mundotech'))!;
  const cash = useGame((s) => s.cash);
  const [advanced, setAdvanced] = useState(false);
  const qty = holding?.qty ?? 0;
  return (
    <>
      <Lume lina={<>É aqui que você confere quanto tem e quanto cada cota vale hoje. Olhar a carteira com frequência é um hábito de quem investe com calma.</>}>
        Sua <b>carteira</b> é onde você acompanha tudo: saldo, ativos, cotas e resultados. Vamos avançar alguns dias e ver o que acontece com a Mundo Tech.
      </Lume>
      <div className="card-light col">
        <div className="tiny muted bold">👛 MINHA CARTEIRA</div>
        <div className="row"><span className="grow">Saldo disponível</span><b>{money(cash)}</b></div>
        <div className="row"><span className="grow">🪙 Mundo Tech · {qty} cotas ({qty}%)</span><b>{money(qty * l.price)}</b></div>
        <div className="row small muted"><span className="grow">Preço médio pago</span><span>{money(holding?.avgPrice ?? 0)}</span></div>
        <LineChart data={l.history.slice(-15)} height={80} />
        <div className={`bold ${l.price >= (holding?.avgPrice ?? 0) ? 'up' : 'down'}`}>
          Preço atual {money(l.price)} · {pct(l.price / (holding?.avgPrice || l.price) - 1)}
        </div>
      </div>
      {!advanced ? (
        <button
          className="btn"
          onClick={() => {
            useGame.getState().tick(3);
            setMundoTech(12);
            useGame.getState().pushNews({ key: 'j-mt-up', title: 'Mundo Tech lança app e atrai clientes', body: 'O novo aplicativo da startup fictícia fez sucesso. As cotas valorizaram.', sectors: ['Cotas tokenizadas'], effect: {}, tone: 'positivo', lesson: 'o-que-e-cota' });
            setAdvanced(true);
          }}
        >
          ⏩ Avançar 3 dias
        </button>
      ) : (
        <div className="notice ok">📈 Boa notícia: o app da Mundo Tech fez sucesso e o valor simulado da cota subiu de 10 para 12 (+20%). Suas {qty} cotas agora valem {money(qty * 12)}. Mas lembre: é um valor simulado — só vira dinheiro se alguém comprar.</div>
      )}
      <button className="btn yellow big" disabled={!advanced} onClick={onNext}>
        Continuar →
      </button>
    </>
  );
}

export function StepRisk({ onNext }: { onNext: () => void }) {
  const [phase, setPhase] = useState(0);
  const [decision, setDecision] = useState<string | null>(null);
  const [scam, setScam] = useState<number | null>(null);
  const [riskType, setRiskType] = useState<number | null>(null);
  const holding = useGame((s) => s.cotaHoldings.find((h) => h.companyId === 'mundotech'));
  const qty = holding?.qty ?? 0;
  const lose = () => {
    useGame.getState().tick(1);
    setMundoTech(7, true);
    useGame.getState().pushNews({ key: 'j-mt-down', title: 'Mundo Tech perde seu principal cliente', body: 'A startup fictícia perdeu o contrato que gerava metade da receita. As cotas despencaram.', sectors: ['Cotas tokenizadas'], effect: {}, tone: 'negativo', lesson: 'riscos-tipos' });
    setPhase(1);
  };
  return (
    <>
      <Lume mood={phase ? 'think' : 'happy'} lina={<>Risco é a chance de o valor cair. Não dá para eliminar, mas dá para entender e espalhar o dinheiro. E aqui errar é treino, sem perder nada de verdade!</>}>Agora vamos ver o outro lado: o <b>risco</b>. Toda participação pode perder valor.</Lume>
      {phase === 0 && (
        <button className="btn red big" onClick={lose}>
          📰 Ler a notícia do dia
        </button>
      )}
      {phase >= 1 && (
        <div className="card-light col" style={{ borderLeft: '6px solid #dc2626' }}>
          <div className="bold">📰 Mundo Tech perde seu principal cliente</div>
          <div className="small">A startup fictícia perdeu o contrato que gerava metade da receita. O valor simulado da cota caiu de {localSymbol()} 12 para <b>{localSymbol()} 7</b> (−42%).</div>
          <div className="small">Suas {qty} cotas: {money(qty * 12)} → <b className="down">{money(qty * 7)}</b> (perda simulada de {money(qty * 5)} em relação ao pico, {pct(7 / (holding?.avgPrice || 10) - 1)} sobre o que você pagou).</div>
        </div>
      )}
      {phase >= 1 && (
        <div className="card-light col">
          <div className="bold">Que tipo de risco é esse?</div>
          {['Risco de mercado (a economia toda caiu)', 'Risco da empresa emissora (problema no negócio dela)', 'Risco tecnológico (falha de sistema)'].map((o, i) => (
            <button key={i} className={`quiz-opt ${riskType !== null ? (i === 1 ? 'right' : riskType === i ? 'wrong' : '') : ''}`} disabled={riskType !== null} onClick={() => setRiskType(i)}>
              {o}
            </button>
          ))}
          {riskType !== null && <div className="notice info small">É o <b>risco da empresa emissora</b>. A tokenização e o registro não protegem contra isso! Outros riscos: de mercado, tecnológico (bugs, hackers), operacional (erros) e de liquidez (não haver comprador).</div>}
        </div>
      )}
      {riskType !== null && (
        <div className="card-light col">
          <div className="bold">E agora, o que você faz com suas cotas?</div>
          {[
            ['vender', '💸 Vender agora e aceitar a perda'],
            ['manter', '🧘 Manter e acompanhar a empresa'],
            ['comprar', '🛒 Comprar mais, pois está "barato"'],
          ].map(([id, label]) => (
            <button key={id} className={`quiz-opt ${decision === id ? 'sel' : ''}`} disabled={!!decision} onClick={() => { setDecision(id); useGame.getState().setJourney({ riskDecision: id as 'vender' }); }}>
              {label}
            </button>
          ))}
          {decision && (
            <div className="notice info small">
              Não existe resposta certa garantida. <b>Vender</b> realiza a perda, mas evita quedas maiores. <b>Manter</b> pode recuperar — ou cair mais. <b>Comprar mais</b> aumenta a concentração
              em um ativo que acabou de mostrar problemas. Perguntas úteis: a empresa tem plano para substituir o cliente? Quanto do meu patrimônio está nela? Qual meu prazo?
            </div>
          )}
        </div>
      )}
      {decision && (
        <div className="card-light col">
          <div className="bold">📱 Chega uma mensagem: "Cotas tokenizadas da CriptoMax com 40% de lucro GARANTIDO ao mês! Só hoje, indique amigos e ganhe bônus!"</div>
          {['Ótima chance de recuperar a perda!', 'É sinal de golpe: lucro alto garantido, pressa e bônus por indicação'].map((o, i) => (
            <button key={i} className={`quiz-opt ${scam !== null ? (i === 1 ? 'right' : scam === i ? 'wrong' : '') : ''}`} disabled={scam !== null} onClick={() => { setScam(i); useGame.getState().setJourney({ scamSpotted: i === 1 }); if (i === 1 && useGame.getState().award('anti-golpe')) useUI.getState().showAchievement('anti-golpe'); }}>
              {o}
            </button>
          ))}
          {scam !== null && <div className={`notice ${scam === 1 ? 'ok' : 'err'} small`}>Nenhum investimento com risco pode garantir lucro — muito menos 40% ao mês. Pressa e bônus por indicação são marcas de pirâmides. Perdas não se recuperam com promessas!</div>}
        </div>
      )}
      <button className="btn yellow big" disabled={scam === null} onClick={onNext}>
        Continuar →
      </button>
    </>
  );
}

const PROFILE_QS = [
  { q: 'Qual seu objetivo com este dinheiro fictício?', opts: [['Reserva para emergências', 0], ['Uma viagem daqui a 2 anos', 1], ['Construir patrimônio em 10+ anos', 2]] },
  { q: 'Quando vai precisar do dinheiro?', opts: [['Em menos de 1 ano', 0], ['Entre 1 e 5 anos', 1], ['Daqui a mais de 5 anos', 2]] },
  { q: 'Se seus investimentos caíssem 20% em um mês, você…', opts: [['Venderia tudo, nervoso(a)', 0], ['Ficaria preocupado(a), mas esperaria', 1], ['Manteria o plano com tranquilidade', 2]] },
] as const;

const OPTIONS = [
  { id: 'reais', label: '☀️ Renda fixa em Real (Tesouro Selic)', ret: { base: 0.1, usdUp: 0.1, usdDown: 0.1, crash: 0.1 } },
  { id: 'etf', label: '💠 ETF 500 Gigantes Estados Unidos (em dólar)', ret: { base: 0.08, usdUp: 0.08 + 0.15, usdDown: 0.08 - 0.12, crash: -0.2 } },
  { id: 'tbond', label: '💠 Título do Tesouro dos Estados Unidos (em dólar)', ret: { base: 0.045, usdUp: 0.045 + 0.15, usdDown: 0.045 - 0.12, crash: 0.05 } },
  { id: 'cota', label: '🪙 Cotas da Mundo Tech', ret: { base: 0.15, usdUp: 0.15, usdDown: 0.15, crash: -0.45 } },
];
const SCENARIOS = [
  { id: 'base', label: '😐 Ano normal' },
  { id: 'usdUp', label: '💵 Dólar americano sobe 15%' },
  { id: 'usdDown', label: '💵 Dólar americano cai 12%' },
  { id: 'crash', label: '📉 Crise global' },
] as const;

export function StepInternational({ onNext }: { onNext: () => void }) {
  const s = useGame();
  const [answers, setAnswers] = useState<number[]>([]);
  const [alloc, setAlloc] = useState<Record<string, number>>({ reais: 40, etf: 30, tbond: 20, cota: 10 });
  const [converted, setConverted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const score = answers.reduce((a, b) => a + b, 0);
  const profile = answers.length < 3 ? null : score <= 2 ? 'conservador' : score <= 4 ? 'moderado' : 'arrojado';
  const total = Object.values(alloc).reduce((a, b) => a + b, 0);
  const amount = 2000;
  const result = (sc: keyof (typeof OPTIONS)[0]['ret']) => OPTIONS.reduce((a, o) => a + (amount * (alloc[o.id] / (total || 1))) * (1 + o.ret[sc]), 0);
  const series = useMemo(() => SCENARIOS.map((sc) => result(sc.id)), [alloc]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Lume lina={<>Investir fora do país traz câmbio e regras de imposto diferentes. Por isso, primeiro descubra seu perfil: mais calmo, moderado ou arrojado?</>}>Hora de olhar para o mundo! Antes de qualquer decisão, conheça seu <b>perfil</b>: objetivo, prazo e quanto de oscilação você aguenta.</Lume>
      <div className="card-light col">
        {PROFILE_QS.map((pq, k) => (
          <div key={k} className="col" style={{ gap: 4 }}>
            <div className="bold small">{k + 1}. {pq.q}</div>
            <div className="row wrap" style={{ gap: 6 }}>
              {pq.opts.map(([label, v]) => (
                <button key={label} className={`btn xs ${answers[k] === v ? 'yellow' : 'light'}`} onClick={() => { const a = [...answers]; a[k] = v; setAnswers(a); }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        ))}
        {profile && (
          <div className="notice ok">
            Seu perfil fictício: <b>{profile}</b>.{' '}
            {profile === 'conservador' ? 'Prioriza segurança e liquidez; oscilações fortes não combinam com seu prazo.' : profile === 'moderado' ? 'Aceita alguma oscilação em busca de diversificação.' : 'Tolera oscilações fortes pensando no longo prazo — sem garantia de ganho.'}
          </div>
        )}
      </div>
      {profile && (
        <div className="card-light col">
          <div className="bold">💱 Passo 1: converter para dólar</div>
          <div className="small">Investimentos nos Estados Unidos pedem dólares. Cotação de compra hoje: <b>{fxAsk(s, 'USD').toFixed(3)}</b> (já com spread).</div>
          {!converted ? (
            <button
              className="btn"
              onClick={() => {
                const r = s.convert('BRL', 'USD', 1000);
                toast({ icon: '💱', title: r.msg, kind: r.ok ? 'success' : 'warn' });
                if (r.ok) setConverted(true);
              }}
            >
              Converter {localSymbol()} 1.000 em dólares fictícios
            </button>
          ) : (
            <div className="notice ok small">Feito! Você tem US$ {s.fxBalance.USD.toFixed(2)}. Note o custo do spread: na volta, você receberia um pouco menos mesmo sem variação.</div>
          )}
        </div>
      )}
      {converted && (
        <div className="card-light col">
          <div className="bold">🧺 Passo 2: monte uma carteira internacional demonstrativa com {localSymbol()} {amount}</div>
          {OPTIONS.map((o) => (
            <label key={o.id} className="field">
              {o.label}: {alloc[o.id]}%
              <input type="range" min={0} max={100} step={5} value={alloc[o.id]} onChange={(e) => setAlloc({ ...alloc, [o.id]: +e.target.value })} />
            </label>
          ))}
          <div className={`notice ${total === 100 ? 'ok' : 'warn'} small`}>Total: {total}% {total !== 100 && '(ajuste para 100%)'}</div>
          <div className="bold small">Resultado simulado em 1 ano por cenário:</div>
          {SCENARIOS.map((sc, i) => (
            <div key={sc.id} className="row small">
              <span className="grow">{sc.label}</span>
              <b className={series[i] >= amount ? 'up' : 'down'}>{money(series[i])} ({pct(series[i] / amount - 1)})</b>
            </div>
          ))}
          <MultiLine series={[{ data: series, color: '#2563eb' }, { data: SCENARIOS.map(() => amount), color: '#94a3b8' }]} height={70} />
          <div className="notice info small">
            Repare: o dólar alto ajuda a parte internacional e o dólar baixo atrapalha (<b>risco cambial</b>); a crise derruba ações e cotas; a renda fixa estabiliza. Misturar moedas e
            ativos <b>diversifica</b> — reduz o impacto de um único cenário, sem garantir ganhos. Custos, impostos e obrigações de declaração também existem.{' '}
            <button className="btn xs light" onClick={() => setShowModal(true)}>Caminhos e custos</button>
          </div>
          <button
            className="btn green"
            disabled={total !== 100}
            onClick={() => {
              s.setJourney({ profile: profile!, allocation: alloc });
              onNext();
            }}
          >
            Salvar carteira e continuar →
          </button>
        </div>
      )}
      {showModal && (
        <Modal title="De Brasil para o mundo: caminhos" onClose={() => setShowModal(false)}>
          <div className="small col">
            <div>☀️ <b>RSDRs</b> (DRs do Brasil): recibos na B3 — Bolsa do Brasil, em R$, que representam ações estrangeiras.</div>
            <div>🧺 <b>ETFs solarenses de índices internacionais</b>: compra-se no Brasil, em reais.</div>
            <div>🏦 <b>Conta em corretora no exterior</b>: compra direta de ações, ETFs e títulos; exige câmbio.</div>
            <div>✅ Use apenas <b>instituições habilitadas</b>; confira custos de câmbio (spread, impostos), corretagem e taxas.</div>
            <div>🧾 Há regras de <b>tributação e declaração</b> específicas — consulte fontes oficiais.</div>
            <div>⚠️ Riscos: cambial, de mercado, do país, da empresa e de liquidez.</div>
          </div>
        </Modal>
      )}
    </>
  );
}

const STATEMENTS = [
  { t: 'É uma parte do capital de uma sociedade anônima (S.A.).', a: 'acao' },
  { t: 'É uma parte do capital de uma empresa limitada (Ltda); os sócios ficam no contrato social.', a: 'cota' },
  { t: 'Unidade digital que pode representar diferentes coisas, dependendo de quem o emitiu.', a: 'token' },
  { t: 'Para vender, normalmente é preciso alterar o contrato da empresa e combinar com os outros sócios.', a: 'cota' },
  { t: 'Em empresas de capital aberto, é negociada na bolsa (como a B3 — Bolsa do Brasil) por meio de corretoras.', a: 'acao' },
  { t: 'Seu significado e seus direitos dependem de quem o emitiu e das regras da rede.', a: 'token' },
];

export function StepCompare({ onNext }: { onNext: () => void }) {
  const [ans, setAns] = useState<Record<number, string>>({});
  const correct = STATEMENTS.filter((st, i) => ans[i] === st.a).length;
  const done = Object.keys(ans).length === STATEMENTS.length;
  return (
    <>
      <Lume lina={<>Ação é um pedacinho de empresa negociado na bolsa. Cota é um pedacinho de uma empresa menor. Token é o registro digital. São parecidos, mas não iguais!</>}>Vamos comparar! Classifique cada frase como <b>Ação</b>, <b>Cota</b> ou <b>Token</b>.</Lume>
      {STATEMENTS.map((st, i) => (
        <div key={i} className="card-light col" style={{ gap: 6 }}>
          <div className="small bold">{st.t}</div>
          <div className="row wrap" style={{ gap: 6 }}>
            {[['acao', '📄 Ação'], ['cota', '🤝 Cota'], ['token', '🪙 Token']].map(([id, label]) => (
              <button
                key={id}
                className={`btn xs ${ans[i] ? (id === st.a ? 'green' : ans[i] === id ? 'red' : 'light') : 'light'}`}
                disabled={!!ans[i]}
                onClick={() => setAns({ ...ans, [i]: id })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ))}
      {done && (
        <>
          <div className={`notice ${correct >= 5 ? 'ok' : 'warn'}`}>{correct}/{STATEMENTS.length} corretas. Veja o quadro completo:</div>
          <TypesComparison />
        </>
      )}
      <button
        className="btn yellow big"
        disabled={!done}
        onClick={() => {
          useGame.getState().setJourney({ compareCorrect: correct });
          onNext();
        }}
      >
        Continuar →
      </button>
    </>
  );
}

export function StepExplain({ onNext }: { onNext: () => void }) {
  const [pick, setPick] = useState<Record<string, number>>({});
  const all = EXPLAIN_CHOICES.every((c) => pick[c.key] !== undefined);
  const right = EXPLAIN_CHOICES.filter((c) => pick[c.key] === c.answer).length;
  const finish = () => {
    useGame.getState().setJourney({ explanations: Object.fromEntries(EXPLAIN_CHOICES.map((c) => [c.label, c.options[pick[c.key]]])) });
    onNext();
  };
  return (
    <>
      <Lume lina={<>Agora é a sua vez de explicar com as suas palavras. Se errar, eu e o Lume mostramos o caminho!</>}>Agora é com você! Para cada conceito, <b>toque na frase que explica melhor</b>. Eu digo na hora se acertou.</Lume>
      {EXPLAIN_CHOICES.map((c) => {
        const p = pick[c.key];
        return (
          <div key={c.key} className="card-light col">
            <div className="bold">{c.q}</div>
            {c.options.map((o, k) => (
              <button
                key={k}
                className={`quiz-opt ${p === undefined ? '' : k === c.answer ? 'right' : k === p ? 'wrong' : ''}`}
                disabled={p !== undefined}
                onClick={() => setPick({ ...pick, [c.key]: k })}
              >
                {String.fromCharCode(65 + k)}) {o}
              </button>
            ))}
            {p !== undefined && <div className={`notice ${p === c.answer ? 'ok' : 'warn'} small`}>{p === c.answer ? '✅ Isso mesmo!' : `💡 A melhor frase é: "${c.options[c.answer]}"`}</div>}
          </div>
        );
      })}
      {all && (
        <>
          <Lume>Você acertou {right} de {EXPLAIN_CHOICES.length}! Falta só o desafio final.</Lume>
          <button className="btn yellow big" onClick={finish}>
            Continuar para o desafio final →
          </button>
        </>
      )}
    </>
  );
}
