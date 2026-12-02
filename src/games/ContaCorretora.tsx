import { useState } from 'react';
import { useGame } from '../store/game';
import { earn } from './earn';
import { localSymbol } from '../utils';

const CUR = [
  { code: 'USD', name: 'Dólar americano', sym: 'US$' },
  { code: 'EUR', name: 'Euro', sym: '€' },
  { code: 'GBP', name: 'Libra esterlina', sym: '£' },
  { code: 'JPY', name: 'Iene', sym: '¥' },
] as const;
const STOCKS = [
  { id: 'AAPL', name: 'Apple (tecnologia)', usd: 190 },
  { id: 'KO', name: 'Coca-Cola (bebidas)', usd: 62 },
  { id: 'MSFT', name: 'Microsoft (software)', usd: 410 },
];

/** Primeiro passo para investir no exterior: celular com abertura de conta, câmbio e compra de uma ação estrangeira. */
export default function ContaCorretora() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'conta' | 'cambio' | 'acao' | 'fim'>('conta');
  const [f, setF] = useState({ nome: '', email: '', senha: '' });
  const [cur, setCur] = useState<(typeof CUR)[number]>(CUR[0]);
  const [local, setLocal] = useState(500);
  const [stock, setStock] = useState(STOCKS[0]);
  const fx = useGame((s) => s.market.fx);
  const cash = useGame((s) => s.cash);
  const rate = fx?.[cur.code as keyof typeof fx] ?? 5;
  const foreign = local / rate;
  const err = !f.nome.trim() ? 'Preencha o nome.' : !/^\S+@\S+\.\S+$/.test(f.email) ? 'Digite um e-mail válido.' : f.senha.length < 6 ? 'A senha precisa de 6 ou mais caracteres.' : '';

  if (!open) {
    return (
      <button className="phone-mock" onClick={() => setOpen(true)} aria-label="Abrir o celular da corretora">
        <div className="phone-mock-frame"><div className="phone-mock-screen"><b>📲 Abra sua conta</b><small>Toque aqui</small></div></div>
        <div className="small muted" style={{ marginTop: 6 }}>Abra uma conta em uma corretora (experiência no celular), faça seu primeiro câmbio de moedas e compre uma ação estrangeira.</div>
      </button>
    );
  }
  return (
    <div className="phone-mock-open col" style={{ gap: 8 }}>
      <div className="small bold">📱 Corretora Mundo · {step === 'conta' ? '1/3 Abrir conta' : step === 'cambio' ? '2/3 Primeiro câmbio' : step === 'acao' ? '3/3 Comprar uma ação' : 'Pronto!'}</div>
      {step === 'conta' && (
        <>
          <input className="input" placeholder="Nome" aria-label="Nome" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
          <input className="input" placeholder="E-mail" aria-label="E-mail" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input className="input" placeholder="Senha (mín. 6)" aria-label="Senha" type="password" value={f.senha} onChange={(e) => setF({ ...f, senha: e.target.value })} />
          <div className="tiny muted">Simulação: nada é enviado e nenhum dado fica guardado.</div>
          {err && <div className="tiny" style={{ color: '#fca5a5' }}>{err}</div>}
          <button className="btn yellow" disabled={!!err} onClick={() => setStep('cambio')}>Criar conta</button>
        </>
      )}
      {step === 'cambio' && (
        <>
          <div className="small">Troque dinheiro da sua moeda ({localSymbol()}) por moeda estrangeira. Você tem {cash.toLocaleString('pt-BR')}.</div>
          <select className="input" aria-label="Moeda" value={cur.code} onChange={(e) => setCur(CUR.find((c) => c.code === e.target.value)!)}>
            {CUR.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.sym})</option>)}
          </select>
          <input className="input" type="number" min={50} max={cash} aria-label="Valor" value={local} onChange={(e) => setLocal(Math.max(0, Number(e.target.value)))} />
          <div className="small">Você recebe ≈ <b>{cur.sym} {foreign.toFixed(2)}</b> (1 {cur.name.toLowerCase()} = {rate.toFixed(2)} {localSymbol()}). IOF de 0,38% será cobrado na vida real.</div>
          <button className="btn yellow" disabled={local < 50 || local > cash} onClick={() => { useGame.setState((s) => ({ cash: s.cash - local })); earn(50, 'Primeiro câmbio feito!'); setStep('acao'); }}>Converter</button>
        </>
      )}
      {step === 'acao' && (
        <>
          <div className="small">Você tem {cur.sym} {foreign.toFixed(2)}. Escolha uma ação estrangeira (preços de simulação):</div>
          {STOCKS.map((s) => (
            <button key={s.id} className={`btn sm light ${stock.id === s.id ? 'green' : ''}`} onClick={() => setStock(s)}>{s.name} · US$ {s.usd}</button>
          ))}
          <button className="btn yellow" onClick={() => { earn(100, `Primeira ação: ${stock.name}`); setStep('fim'); }}>Comprar 1 ação</button>
        </>
      )}
      {step === 'fim' && <div className="notice dark">🎉 Você abriu a conta, fez o primeiro câmbio e comprou {stock.name}. Esse é o primeiro passo para investir no exterior!</div>}
    </div>
  );
}
