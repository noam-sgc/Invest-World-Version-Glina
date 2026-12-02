import { useRef, useState } from 'react';
import { useGame } from '../../store/game';
import { useUI } from '../../store/ui';
import { earn } from '../../games/earn';
import { CambioApp, BolsaApp } from './MarketApps';

/**
 * Edifício 1 · Primeiro passo para investir no exterior, dentro do celular do jogo:
 * 1) abrir conta numa corretora (nome, e-mail, senha); 2) primeiro câmbio de verdade; 3) comprar uma ação estrangeira.
 */
export function ContaApp() {
  const seen = useGame((g) => g.dlgSeen ?? []);
  const fx = useGame((g) => g.fxBalance);
  const positions = useGame((g) => g.positions);
  const [f, setF] = useState({ nome: '', email: '', senha: '' });
  const base = useRef(Object.keys(positions).length); // quantas posições havia ao abrir o passo 3
  const opened = seen.includes('conta-aberta');
  const cambioOk = seen.includes('conta-cambio');
  const acaoOk = seen.includes('conta-acao');
  const hasFx = Object.values(fx).some((v) => v > 0);
  const boughtStock = Object.keys(positions).length > base.current;
  const err = !f.nome.trim() ? 'Preencha o nome.' : !/^\S+@\S+\.\S+$/.test(f.email) ? 'Digite um e-mail válido.' : f.senha.length < 6 ? 'A senha precisa de 6 ou mais caracteres.' : '';
  const mark = (id: string) => useGame.getState().markDlg(id);
  const step = !opened ? 1 : !cambioOk ? 2 : !acaoOk ? 3 : 4;

  return (
    <div className="col" style={{ gap: 10 }}>
      <div className="notice info small">
        <b>Abra uma conta em uma corretora</b> (experiência no celular), faça seu <b>primeiro câmbio de moedas</b> e <b>compre uma ação estrangeira</b>.
        <div className="tiny" style={{ marginTop: 4 }}>{[1, 2, 3].map((n) => <span key={n} style={{ marginRight: 8, opacity: step >= n ? 1 : 0.45 }}>{step > n ? '✅' : step === n ? '👉' : '⬜'} {n === 1 ? 'Abrir conta' : n === 2 ? 'Câmbio' : 'Ação estrangeira'}</span>)}</div>
      </div>
      {step === 1 && (
        <div className="col" style={{ gap: 8 }}>
          <div className="bold">1 · Abrir conta na corretora</div>
          <input className="input" placeholder="Nome completo" aria-label="Nome" value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
          <input className="input" placeholder="E-mail" aria-label="E-mail" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input className="input" placeholder="Senha (mínimo 6 caracteres)" aria-label="Senha" type="password" value={f.senha} onChange={(e) => setF({ ...f, senha: e.target.value })} />
          <div className="tiny muted">Simulação: nada é enviado e nenhum dado fica guardado. Na vida real, a corretora também pede documentos.</div>
          {err && <div className="tiny" style={{ color: '#dc2626' }}>{err}</div>}
          <button className="btn yellow" disabled={!!err} onClick={() => { mark('conta-aberta'); earn(50, 'Conta na corretora aberta!'); }}>Criar minha conta</button>
        </div>
      )}
      {step === 2 && (
        <div className="col" style={{ gap: 8 }}>
          <div className="bold">2 · Faça seu primeiro câmbio</div>
          <div className="small">Conta criada! Agora troque um pouco da sua moeda por moeda estrangeira no app de câmbio abaixo.</div>
          <CambioApp />
          <button className="btn green" disabled={!hasFx} onClick={() => { mark('conta-cambio'); earn(50, 'Primeiro câmbio feito!'); base.current = Object.keys(useGame.getState().positions).length; }}>{hasFx ? 'Já fiz meu câmbio ➜' : 'Compre alguma moeda para continuar'}</button>
        </div>
      )}
      {step === 3 && (
        <div className="col" style={{ gap: 8 }}>
          <div className="bold">3 · Compre uma ação estrangeira</div>
          <div className="small">Escolha uma empresa de outro país na Bolsa Mundial e compre pelo menos uma ação.</div>
          <BolsaApp scope="global" />
          <button className="btn green" disabled={!boughtStock} onClick={() => { mark('conta-acao'); earn(100, 'Primeira ação estrangeira!'); }}>{boughtStock ? 'Concluir ➜' : 'Compre uma ação para concluir'}</button>
        </div>
      )}
      {step === 4 && (
        <div className="notice dark">
          🎉 Você abriu a conta, fez o primeiro câmbio e comprou uma ação estrangeira. Esse é o primeiro passo para investir no exterior!
          <div className="row mt"><button className="btn yellow sm" onClick={() => useUI.getState().closePhone()}>Fechar o celular</button></div>
        </div>
      )}
    </div>
  );
}
