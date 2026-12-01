import { useState } from 'react';
import { NumberInput } from '../components/Common';
import { useGame } from '../store/game';
import { toast } from '../store/ui';
import { money, pct } from '../utils';

interface Sit { id: string; title: string; story: string; opts: { t: string; ok?: boolean; why: string }[] }
const SITS: Sit[] = [
  { id: 'tax-s1', title: '🏝️ Dividendo do exterior', story: 'Uma empresa estrangeira pagou dividendos a você e o país de lá já reteve 15%. O que fazer?', opts: [
    { t: 'Nada: já pagaram imposto lá', why: 'A retenção lá fora não dispensa a declaração em casa.' },
    { t: 'Declarar com o comprovante e verificar se o imposto pago lá pode ser considerado', ok: true, why: 'Correto: declare e use o comprovante; acordos entre países podem permitir compensar.' },
    { t: 'Esconder o valor', why: 'Esconder rendimentos é infração e pode gerar multas.' } ] },
  { id: 'tax-s2', title: '🪙 Venda de cotas tokenizadas', story: 'Você vendeu cotas tokenizadas com lucro e o dinheiro já está na sua conta.', opts: [
    { t: 'Calcular o ganho (venda − compra), guardar registros e declarar conforme a regra', ok: true, why: 'Certo: a base é o ganho; os registros provam o cálculo.' },
    { t: 'Achar que token não paga imposto', why: 'Tokenizar muda o formato, não as obrigações fiscais.' },
    { t: 'Apagar o histórico de operações', why: 'Sem histórico você não consegue provar nada.' } ] },
  { id: 'tax-s3', title: '💱 Dinheiro no exterior', story: 'Seu saldo em conta no exterior passou do limite de informação do ano.', opts: [
    { t: 'Informar o saldo na declaração de bens no exterior, dentro do prazo', ok: true, why: 'Exato: acima dos limites há obrigação de informar, mesmo sem imposto a pagar.' },
    { t: 'Dividir em várias contas pequenas para não passar do limite', why: 'Fracionar para escapar da regra é um risco fiscal sério.' },
    { t: 'Esperar a Receita perguntar', why: 'Quem corrige por conta própria costuma pagar menos que quem é autuado.' } ] },
  { id: 'tax-s4', title: '🧾 Esqueci de declarar', story: 'Você percebeu um erro na declaração do ano passado.', opts: [
    { t: 'Retificar a declaração e pagar o que for devido', ok: true, why: 'Corrigir cedo reduz multas e juros.' },
    { t: 'Torcer para ninguém ver', why: 'O risco só cresce com o tempo.' },
    { t: 'Fechar a conta e sumir', why: 'Não resolve a obrigação e atrapalha a sua vida financeira.' } ] },
];

/** Guichê fiscal: calculadoras e situações simuladas (alíquotas fictícias, só para treinar o raciocínio). */
export function TaxLab() {
  const decisions = useGame((s) => s.scenarioDecisions);
  const [tab, setTab] = useState<'calc' | 'sit'>('sit');
  const [div, setDiv] = useState(1000);
  const [src, setSrc] = useState(15);
  const [home, setHome] = useState(20);
  const [qty, setQty] = useState(10);
  const [buy, setBuy] = useState(100);
  const [sell, setSell] = useState(150);
  const [rate, setRate] = useState(15);
  const [pick, setPick] = useState<Record<string, number>>({});
  const paid = (div * src) / 100;
  const due = Math.max(0, (div * home) / 100 - paid);
  const gain = (sell - buy) * qty;
  const taxG = Math.max(0, (gain * rate) / 100);
  const answer = (s: Sit, i: number) => {
    if (pick[s.id] !== undefined) return;
    setPick({ ...pick, [s.id]: i });
    useGame.getState().addScenarioDecision(s.id, s.opts[i].t.slice(0, 40));
    if (s.opts[i].ok) toast({ icon: '✅', title: 'Boa decisão fiscal!', body: s.opts[i].why, kind: 'success' });
  };
  return (
    <div className="col">
      <div className="tabs" role="tablist" aria-label="Seções">
        <button role="tab" aria-selected={tab === 'sit'} className={`tab ${tab === 'sit' ? 'active' : ''}`} onClick={() => setTab('sit')}>🎭 Situações</button>
        <button role="tab" aria-selected={tab === 'calc'} className={`tab ${tab === 'calc' ? 'active' : ''}`} onClick={() => setTab('calc')}>🧮 Calculadoras</button>
      </div>
      <div className="notice info small">Alíquotas e regras aqui são <b>fictícias</b>, só para treinar. No mundo real elas mudam por país e por ano: consulte sempre a fonte oficial ou um profissional.</div>
      {tab === 'sit' && SITS.map((s) => (
        <div key={s.id} className="card-light col" style={{ gap: 6 }}>
          <div className="bold">{s.title}</div>
          <div className="small">{s.story}</div>
          {s.opts.map((o, i) => {
            const chosen = pick[s.id];
            const cls = chosen === undefined ? 'ghost' : o.ok ? 'green' : chosen === i ? 'red' : 'ghost';
            return <button key={i} className={`btn xs ${cls}`} disabled={chosen !== undefined} onClick={() => answer(s, i)}>{o.t}</button>;
          })}
          {pick[s.id] !== undefined && <div className="tiny muted">💡 {s.opts[pick[s.id]].why}</div>}
        </div>
      ))}
      {tab === 'sit' && <div className="tiny muted">Situações resolvidas: {SITS.filter((s) => pick[s.id] !== undefined).length}/{SITS.length} · decisões registradas no jogo: {decisions.length}</div>}
      {tab === 'calc' && (
        <>
          <div className="card-light col" style={{ gap: 6 }}>
            <div className="bold">🏝️ Dividendo do exterior</div>
            <label className="small">Dividendo bruto <NumberInput value={div} onChange={setDiv} /></label>
            <label className="small">Imposto retido lá fora (%) <NumberInput value={src} onChange={setSrc} /></label>
            <label className="small">Alíquota no país onde moro (%) <NumberInput value={home} onChange={setHome} /></label>
            <div className="small">Retido lá fora: <b>{money(paid)}</b> · Complemento aqui (após considerar o que já foi pago): <b>{money(due)}</b> · Líquido: <b>{money(div - paid - due)}</b></div>
          </div>
          <div className="card-light col" style={{ gap: 6 }}>
            <div className="bold">🪙 Ganho de capital em cotas tokenizadas</div>
            <label className="small">Quantidade <NumberInput value={qty} onChange={setQty} /></label>
            <label className="small">Preço de compra <NumberInput value={buy} onChange={setBuy} /></label>
            <label className="small">Preço de venda <NumberInput value={sell} onChange={setSell} /></label>
            <label className="small">Alíquota fictícia (%) <NumberInput value={rate} onChange={setRate} /></label>
            <div className="small">Ganho: <b>{money(gain)}</b> ({pct(buy ? sell / buy - 1 : 0)}) · Imposto estimado: <b>{money(taxG)}</b> · Fica com você: <b>{money(gain - taxG)}</b></div>
          </div>
        </>
      )}
    </div>
  );
}
