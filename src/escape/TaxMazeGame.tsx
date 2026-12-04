import { ExitButton } from '../components/HudButtons';
import { useCallback, useEffect, useRef, useState } from 'react';
import Stage3D from './Stage3D';
import { buildTaxMaze, makeGrid, isWall, type TaxApi } from './scenes';
import { Dpad, LumeSays, RunJumpButtons, useArrowKeys, useRunJump, type PhaseProps } from './common';

const GRID = makeGrid([
  '###############',
  'S.............#',
  '#####.#######.#',
  '#############.#',
  '#.............#',
  '#.#############',
  '#.#####.#######',
  '#.............#',
  '#####.#######.#',
  '#######.#####.#',
  '#E............#',
  '###############',
]);
const GATES: [number, number][] = [[13, 2], [7, 4], [1, 5], [13, 8], [7, 10]];
const TIPS: Record<string, string> = {
  '5,2': 'Dica escondida: ao enviar dinheiro ao exterior, use sempre canais oficiais (bancos e corretoras autorizadas) e guarde o comprovante da operação.',
  '7,9': 'Dica escondida: cotas tokenizadas e outros ativos digitais também podem gerar obrigações fiscais; registre as compras, vendas e valores em cada data.',
  '7,6': 'Dica escondida: rendimentos de investimentos no exterior (como dividendos) geralmente precisam ser informados na declaração anual, mesmo que o país de origem já tenha cobrado imposto na fonte.',
  '5,8': 'Dica escondida: guarde os comprovantes! Informe de rendimentos, extratos da corretora e notas de operação ajudam a declarar certo e a provar o imposto já pago lá fora.',
};
interface Q { lume: string; ask: string; opts: { t: string; ok?: boolean }[]; why: string }
const QS: Q[] = [
  {
    lume: 'Portão 1 do Labirinto dos Impostos! A Declaração Anual não é um monstro: é só o "extrato do ano" que você entrega à Receita. Escolha a porta certa!',
    ask: 'Quem deve ficar atento à declaração anual de imposto de renda?',
    opts: [
      { t: 'Só quem é rico e tem empresa' },
      { t: 'Quem recebeu renda ou tem bens acima dos limites do ano — e quem vendeu investimentos com ganho — conforme as regras do país', ok: true },
      { t: 'Ninguém: investir é isento de qualquer jeito' },
    ],
    why: 'Os limites mudam de ano para ano e de país para país. O importante: renda, bens, ganhos na venda de ativos e investimentos no exterior costumam entrar na conta. Confira sempre a regra do ano.',
  },
  {
    lume: 'Portão 2! Imagine que sua carteira tem ações de uma empresa de Nova York e ela pagou dividendos a você. O país de lá já "reteve" uma parte do imposto antes de o dinheiro chegar.',
    ask: 'E agora, o que fazer com esse dividendo do exterior?',
    opts: [
      { t: 'Nada: se já pagaram imposto lá, posso esquecer' },
      { t: 'Esconder: ninguém fica sabendo' },
      { t: 'Informar na declaração anual, com os comprovantes; o imposto pago lá fora pode ser considerado conforme as regras e acordos entre os países', ok: true },
    ],
    why: 'Imposto retido lá fora NÃO dispensa a declaração aqui. Dependendo das regras (e dos acordos entre países), ele pode ser compensado total ou parcialmente. Esconder rendimentos é infração — nunca é o caminho.',
  },
  {
    lume: 'Última porta! A saída do labirinto está logo depois. Vamos falar de prazo e de erro.',
    ask: 'Você percebeu que esqueceu de informar um investimento. O que é mais sensato?',
    opts: [
      { t: 'Esperar: se ninguém notar, tudo bem' },
      { t: 'Corrigir logo com uma declaração retificadora e regularizar, em vez de deixar o erro crescer', ok: true },
      { t: 'Apagar o comprovante' },
    ],
    why: 'Quem corrige por conta própria costuma pagar bem menos que quem é autuado depois. Declarar no prazo e retificar quando necessário evita multas e juros.',
  },
  {
    lume: 'Portão 4! Você comprou cotas tokenizadas na sua carteira digital e elas valorizaram.',
    ask: 'Sobre o ganho com cotas tokenizadas, o mais correto é…',
    opts: [
      { t: 'Ser tokenizada significa que nunca há imposto' },
      { t: 'Verificar a regra de tributação do seu país, registrar as operações e declarar o que for exigido', ok: true },
      { t: 'Esperar a Receita avisar antes de qualquer registro' },
    ],
    why: 'Tokenizar muda o formato do ativo, não as obrigações fiscais: ganhos, vendas e saldos podem ter regras próprias. Registre tudo e confira a norma do ano. (No jogo, as cotas são fictícias.)',
  },
  {
    lume: 'Último portão! A saída está atrás dele.',
    ask: 'Qual é a melhor forma de reduzir riscos fiscais com investimentos no exterior?',
    opts: [
      { t: 'Manter tudo em segredo, sem comprovantes' },
      { t: 'Organizar extratos e comprovantes, declarar dentro do prazo e, em caso de dúvida, buscar orientação profissional', ok: true },
      { t: 'Fazer várias pequenas transferências para o dinheiro "passar despercebido"' },
    ],
    why: 'Organização, prazo e transparência protegem você de multas. Fracionar operações para escapar da fiscalização é irregular e arriscado.',
  },
];

export default function TaxMazeGame({ onFinish, onExit }: PhaseProps) {
  const api = useRef<TaxApi | null>(null);
  const [, setPos] = useState<[number, number]>([0, 1]);
  const [open, setOpen] = useState<boolean[]>(GATES.map(() => false));
  const [qIdx, setQIdx] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [view, setView] = useState<'top' | 'player'>('top');
  const [picked, setPicked] = useState<number | null>(null);
  const [say, setSay] = useState('Bem-vindo ao Labirinto dos Impostos! 🧭 Use as setas (ou os botões) para andar. Os portões dourados só abrem se você responder certo. Entre pela abertura verde (ENTRADA) e, se quiser, toque em 👁️ Visão individual para ver de dentro do labirinto. Procure também as dicas escondidas nos cantinhos!');
  const [tips, setTips] = useState<string[]>([]);
  const done = useRef(false);
  // estado lido pelas teclas fica em ref (teclas rápidas não podem ler um valor antigo)
  const S = useRef({ pos: [0, 1] as [number, number], open: GATES.map(() => false), q: null as number | null, mistakes: 0, tips: [] as string[] });
  const [runOn, setRunOn] = useState(false);
  const hop = useCallback(() => api.current?.hop(), []);
  const shiftRun = useRunJump(hop);

  const move = useCallback((dx: number, dy: number) => {
    const st = S.current;
    if (st.q !== null || done.current) return;
    const { pos, open, mistakes, tips } = st;
    const nx = pos[0] + dx, ny = pos[1] + dy;
    if (isWall(GRID, nx, ny)) { api.current?.bump(); return; }
    const gi = GATES.findIndex(([x, y]) => x === nx && y === ny);
    if (gi >= 0 && !open[gi]) { st.q = gi; setQIdx(gi); setPicked(null); setSay(QS[gi].lume); return; }
    let fx = nx, fy = ny;
    if ((runOn || shiftRun.current) && !isWall(GRID, nx + dx, ny + dy) && !GATES.some(([x, y]) => x === nx + dx && y === ny + dy) && !TIPS[`${nx + dx},${ny + dy}`] && GRID.rows[ny + dy][nx + dx] !== 'E') { fx = nx + dx; fy = ny + dy; }
    st.pos = [fx, fy];
    setPos([fx, fy]);
    api.current?.setPlayer(fx, fy);
    const key = `${nx},${ny}`;
    if (TIPS[key] && !tips.includes(key)) { st.tips = [...tips, key]; setTips(st.tips); setSay(TIPS[key]); }
    if (GRID.rows[ny][nx] === 'E') {
      done.current = true;
      const stars = mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      setSay('Você escapou do Labirinto dos Impostos! 🎉');
      setTimeout(() => onFinish(stars, Math.max(0, 300 - mistakes * 50) + tips.length * 20, `Você atravessou o labirinto com ${mistakes} erro(s) e ${tips.length} dica(s) escondida(s).`), 900);
    }
  }, [onFinish, runOn, shiftRun]);
  useArrowKeys(move, true);
  // visão individual: a câmera entra no labirinto e acompanha o personagem (tecla V alterna)
  useEffect(() => { api.current?.setView(view); }, [view]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key.toLowerCase() === 'v') setView((v) => (v === 'top' ? 'player' : 'top')); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  const answer = (k: number) => {
    if (qIdx === null || picked !== null) return;
    setPicked(k);
    const q = QS[qIdx];
    if (q.opts[k].ok) setSay(`Porta certa! ${q.why}`);
    else { S.current.mistakes++; setMistakes((m) => m + 1); api.current?.bump(); setSay(`Essa porta estava trancada. ${q.why}`); }
  };
  const proceed = () => {
    if (qIdx === null) return;
    if (QS[qIdx].opts[picked ?? 0].ok) {
      S.current.open = S.current.open.map((v, i) => (i === qIdx ? true : v));
      setOpen(S.current.open);
      api.current?.openGate(qIdx);
      S.current.q = null;
      setQIdx(null);
      setSay('O portão se abriu! Siga em frente. 🚪');
    } else setPicked(null);
  };
  return (
    <div className="escape-phase">
      <Stage3D<TaxApi> label="Labirinto dos Impostos em 3D" build={(c) => buildTaxMaze(c, GRID, GATES)} onReady={(a) => { api.current = a; a.setPlayer(0, 1); }} />
      <div className="escape-panel">
        <div className="escape-top"><ExitButton onExit={onExit} title="Sair do jogo" small esc /><span className="chip yellow">Portões {open.filter(Boolean).length}/{GATES.length}</span><span className="chip">Dicas {tips.length}/{Object.keys(TIPS).length}</span><span className="chip red">Erros {mistakes}</span></div>
        <div className="row" style={{ gap: 6 }}>
          <button className={`btn xs ${view === 'player' ? 'yellow' : 'light'}`} onClick={() => setView('player')} aria-pressed={view === 'player'}>👁️ Visão individual <kbd>V</kbd></button>
          <button className={`btn xs ${view === 'top' ? 'yellow' : 'light'}`} onClick={() => setView('top')} aria-pressed={view === 'top'}>🗺️ Mapa do alto</button>
        </div>
        <LumeSays text={say} />
        {qIdx !== null ? (
          <>
            <h3 className="escape-ask">{QS[qIdx].ask}</h3>
            <div className="escape-opts">
              {QS[qIdx].opts.map((o, k) => (
                <button key={k} className={`escape-opt ${picked !== null ? (o.ok ? 'ok' : k === picked ? 'bad' : 'dim') : ''}`} onClick={() => answer(k)} disabled={picked !== null}><span>🚪 {o.t}</span></button>
              ))}
            </div>
            {picked !== null && <button className="btn green" onClick={proceed}>{QS[qIdx].opts[picked].ok ? 'Abrir portão ▶' : 'Tentar de novo ↻'}</button>}
          </>
        ) : (<><Dpad onDir={move} /><RunJumpButtons run={shiftRun} onJump={hop} runOn={runOn} setRunOn={setRunOn} /></>)}
        <p className="tiny muted">Jogo educativo e fictício: as regras de cada país mudam; consulte sempre a orientação oficial.</p>
      </div>
    </div>
  );
}
