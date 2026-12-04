import { ExitButton } from '../components/HudButtons';
import { useRef, useState } from 'react';
import Stage3D from './Stage3D';
import { buildMonster, type MonsterApi } from './scenes';
import { LumeSays, brl, fmt, type PhaseProps } from './common';

interface Opt { id: string; title: string; lines: string[]; ok?: boolean }
interface Round { lume: string; ask: string; opts: Opt[]; reveal: string }

// Valores fictícios: "US$" = dólar. As regras de IOF e spread servem para ensinar o raciocínio.
const ROUNDS: Round[] = [
  {
    lume: 'Rrrraaah! Eu sou o Monstro do Câmbio e devoro quem não entende o preço do dólar! Primeiro: qual destas cotações é a do DÓLAR COMERCIAL?',
    ask: 'Hoje o US$ 1 aparece em três vitrines. Qual é o dólar comercial?',
    opts: [
      { id: 'a', title: 'Vitrine 1 · Casa de câmbio do aeroporto', lines: [`US$ 1 = ${brl(5.34)}`, 'Cotação "de balcão", vendida a turistas'] },
      { id: 'b', title: 'Vitrine 2 · Painel dos bancos e empresas', lines: [`US$ 1 = ${brl(5.02)}`, 'Cotação usada em grandes operações e comércio exterior'], ok: true },
      { id: 'c', title: 'Vitrine 3 · Cartão internacional', lines: [`US$ 1 = ${brl(5.18)} + IOF`, 'Cotação do cartão, com imposto na fatura'] },
    ],
    reveal: 'Isso! O dólar COMERCIAL é a cotação-base entre bancos e empresas (comércio exterior). O turista paga a cotação "turismo", mais cara, porque o balcão cobra uma margem (spread) maior.',
  },
  {
    lume: 'Você ganhou uma bolsa de estudos de US$ 500 e precisa comprar os dólares. O IOF (imposto sobre operações financeiras) muda de um caminho para outro! Qual deles sai MAIS BARATO no total?',
    ask: 'Compare o custo total em moeda local (cotação × US$ 500 + IOF):',
    opts: [
      { id: 'a', title: 'Casa de câmbio', lines: ['Cotação 5,30 · IOF 1,1%', `Total: ${fmt(500 * 5.3 * 1.011, 2)}`] },
      { id: 'b', title: 'Cartão internacional', lines: ['Cotação 5,10 · IOF 3,5%', `Total: ${fmt(500 * 5.1 * 1.035, 2)}`] },
      { id: 'c', title: 'Conta de câmbio online', lines: ['Cotação 5,12 · IOF 1,1%', `Total: ${fmt(500 * 5.12 * 1.011, 2)}`], ok: true },
    ],
    reveal: 'Exato! Uma cotação "bonita" não basta: some cotação + imposto + tarifas. O cartão tem a melhor cotação, mas o IOF alto o torna mais caro que a conta online.',
  },
  {
    lume: 'Última mordida! Spread é a diferença entre o preço de COMPRA e de VENDA. Imagine: você compra US$ 1.000 a 5,20 e se arrepende, vendendo de volta na hora a 5,00 (cotação de venda). Quanto você perde?',
    ask: 'Compra a 5,20 · venda a 5,00 · US$ 1.000. Quanto sobra de prejuízo?',
    opts: [
      { id: 'a', title: 'Nada, a cotação é a mesma', lines: ['Comprou e vendeu o mesmo valor'] },
      { id: 'b', title: fmt(200), lines: ['5.200 pagos − 5.000 recebidos'], ok: true },
      { id: 'c', title: fmt(20), lines: ['Só uns centavos por unidade'] },
    ],
    reveal: 'Sim! 5.200 − 5.000 = 200: quase 4% perdidos só no spread, sem o dólar ter se mexido. Por isso converter ida e volta toda hora é caro: o spread é cobrado duas vezes.',
  },
  {
    lume: 'Nível difícil! Agora o Monstro quer ver se você calcula o custo EFETIVO. Você vai enviar US$ 2.000 e o IOF sobe para 3,5% neste caminho. Qual opção fica mais barata no total?',
    ask: 'Compare o total em moeda local de US$ 2.000 (cotação × valor + IOF + tarifa fixa):',
    opts: [
      { id: 'a', title: 'Banco A', lines: ['Cotação 5,08 · IOF 3,5% · tarifa 0', `Total: ${fmt(2000 * 5.08 * 1.035, 2)}`] },
      { id: 'b', title: 'Corretora B', lines: ['Cotação 5,15 · IOF 1,1% · tarifa 25', `Total: ${fmt(2000 * 5.15 * 1.011 + 25, 2)}`], ok: true },
      { id: 'c', title: 'Casa de câmbio C', lines: ['Cotação 5,30 · IOF 1,1% · tarifa 0', `Total: ${fmt(2000 * 5.3 * 1.011, 2)}`] },
    ],
    reveal: 'Muito bem! Mesmo com tarifa fixa, a corretora B fica abaixo dos outros caminhos. Sempre some cotação, IOF e tarifas antes de decidir.',
  },
  {
    lume: 'Última e mais difícil! Câmbio de ida e volta: você compra US$ 1.000 a 5,20 e, uma semana depois, o dólar subiu e a venda está a 5,35 (spread de 0,15 já considerado). Qual é o seu resultado?',
    ask: 'Comprou US$ 1.000 a 5,20 e vendeu a 5,35. Qual o resultado bruto (antes de imposto)?',
    opts: [
      { id: 'a', title: `Lucro de ${fmt(150)}`, lines: ['5.350 recebidos − 5.200 pagos'], ok: true },
      { id: 'b', title: `Lucro de ${fmt(15)}`, lines: ['Só 15 centavos'] },
      { id: 'c', title: 'Prejuízo por causa do spread', lines: ['O spread já está no preço de venda'] },
    ],
    reveal: 'Certo! 5.350 − 5.200 = 150. Esse ganho com variação cambial pode ser tributado no mundo real: guarde os comprovantes das operações.',
  },
];

export default function ExchangeGame({ onFinish, onExit }: PhaseProps) {
  const api = useRef<MonsterApi | null>(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const r = ROUNDS[i];
  const choose = (o: Opt) => {
    if (picked) return;
    setPicked(o.id);
    api.current?.feed(!!o.ok);
    if (o.ok) { setRight((x) => x + 1); api.current?.setHunger(1 - (right + 1) / ROUNDS.length); }
  };
  const next = () => {
    if (i + 1 < ROUNDS.length) { setI(i + 1); setPicked(null); }
    else onFinish(right >= ROUNDS.length - 1 ? 3 : right >= Math.ceil(ROUNDS.length / 2) ? 2 : 1, right * 100, `Você domou o Monstro do Câmbio com ${right} de ${ROUNDS.length} acertos!`);
  };
  const chosen = r.opts.find((o) => o.id === picked);
  return (
    <div className="escape-phase">
      <Stage3D<MonsterApi> label="Caverna do Monstro do Câmbio" build={buildMonster} onReady={(a) => { api.current = a; }} />
      <div className="escape-panel">
        <div className="escape-top"><ExitButton onExit={onExit} title="Sair do jogo" small esc /><span className="chip yellow">Rodada {i + 1} de {ROUNDS.length}</span></div>
        <LumeSays text={picked ? (chosen?.ok ? r.reveal : `Quase! ${r.reveal}`) : r.lume} />
        <h3 className="escape-ask">{r.ask}</h3>
        <div className="escape-opts">
          {r.opts.map((o) => (
            <button key={o.id} className={`escape-opt ${picked ? (o.ok ? 'ok' : o.id === picked ? 'bad' : 'dim') : ''}`} onClick={() => choose(o)} disabled={!!picked}>
              <strong>{o.title}</strong>
              {o.lines.map((l, k) => <span key={k}>{l}</span>)}
            </button>
          ))}
        </div>
        {picked && <button className="btn green big" onClick={next}>{i + 1 < ROUNDS.length ? 'Próxima mordida ▶' : 'Domar o monstro! 🏆'}</button>}
      </div>
    </div>
  );
}
