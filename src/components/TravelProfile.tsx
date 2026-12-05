import { useState } from 'react';
import { Modal } from './Common';
import InvestorProfile from './InvestorProfile';
import { INCOME_BASE, useGame, type InvestorAge, type InvestorProfileName } from '../store/game';
import { useLearn } from '../store/learn';
import { econOf } from '../data/places';

/** orientação principal ao jogador, de acordo com o perfil e a idade */
export const GUIDE: Record<InvestorProfileName, Record<InvestorAge, string>> = {
  Conservador: {
    crianca: 'Sua missão: guardar uma parte da mesada todo mês num lugar seguro, como um cofrinho que rende (poupança ou renda fixa), antes de gastar.',
    adolescente: 'Guarde parte da mesada numa reserva segura e aprenda com valores pequenos antes de arriscar qualquer coisa.',
    adulto: 'Monte primeiro a reserva de emergência (cerca de 6 meses de gastos) em renda fixa com liquidez diária. Só depois experimente pequenas partes em ações ou fundos internacionais.',
  },
  Moderado: {
    crianca: 'Guarde a maior parte da mesada num lugar seguro e use só um pouquinho para aprender como as ações sobem e descem.',
    adolescente: 'Equilibre: a maior parte na reserva e uma parte menor em ações e fundos, para aprender a lidar com a oscilação.',
    adulto: 'Divida o dinheiro: a reserva em renda fixa e uma parte em ações e fundos de vários países, sempre diversificando.',
  },
  Agressivo: {
    crianca: 'Você gosta de emoção! Mesmo assim, primeiro guarde a reserva e use só uma parte pequena para testar investimentos que sobem e descem.',
    adolescente: 'Você aguenta a montanha-russa, mas a reserva vem primeiro: arrisque só uma parte, por bastante tempo, e diversifique.',
    adulto: 'Com a reserva pronta, você aceita mais oscilação: ações, BDRs e cotas tokenizadas, sempre diversificando e pensando no longo prazo. Nunca use o dinheiro da reserva.',
  },
};
const ICON: Record<InvestorProfileName, string> = { Conservador: '🛡️', Moderado: '⚖️', Agressivo: '🚀' };
const AGE_ICON: Record<InvestorAge, string> = { crianca: '🧒', adolescente: '🧑', adulto: '🧑‍💼' };

/** Antes de viajar para a cidade: quem joga (criança, adolescente ou adulto), o perfil de investidor e quanto vai ganhar por mês. */
export default function TravelProfile({ cityName, nation, onGo, onClose }: { cityName?: string; nation: { name: string; sym: string }; onGo: () => void; onClose: () => void }) {
  const escola = useLearn((s) => s.escola);
  const saved = useGame((s) => s.investor);
  const lng = useGame((s) => s.settings.lang) ?? 'pt';
  const T = (pt: string, en: string, es: string) => (lng === 'en' ? en : lng === 'es' ? es : pt);
  const who = (a: InvestorAge) => T(INCOME_BASE[a].who, { crianca: 'Child', adolescente: 'Teen', adulto: 'Adult' }[a], { crianca: 'Niño/a', adolescente: 'Adolescente', adulto: 'Adulto' }[a]);
  const lab = (a: InvestorAge) => T(INCOME_BASE[a].label, { crianca: 'Allowance', adolescente: 'Allowance + side job', adulto: 'Salary' }[a], { crianca: 'Mesada', adolescente: 'Mesada + changa', adulto: 'Salario' }[a]);
  const [step, setStep] = useState<'resumo' | 'idade' | 'quiz' | 'fim'>(saved ? 'resumo' : 'idade');
  const [age, setAge] = useState<InvestorAge>(saved?.age ?? 'adulto');
  const [profile, setProfile] = useState<InvestorProfileName>(saved?.profile ?? 'Moderado');
  const ages: InvestorAge[] = escola ? ['crianca', 'adolescente', 'adulto'] : ['crianca', 'adulto'];
  const k = econOf(nation.name).inc;
  const defAmt = (a: InvestorAge) => Math.round(INCOME_BASE[a].local * k);
  // a pessoa digita a própria mesada ou salário (na moeda da cidade)
  const [amt, setAmt] = useState<string>(String(saved?.base ? Math.round(saved.base * k) : defAmt(saved?.age ?? 'adulto')));
  const amtNum = Math.min(10_000_000, Math.round(Number(amt.replace(/[^\d]/g, '')) || 0));
  const inc = (a: InvestorAge) => `${nation.sym} ${(a === age ? amtNum : defAmt(a)).toLocaleString('pt-BR')}`;
  const field = (
    <label className="col" style={{ gap: 4 }}>
      <b className="small">{age === 'adulto' ? T('Quanto é o seu salário por mês?', 'How much is your monthly salary?', '¿Cuánto es tu salario al mes?') : T('Quanto é a sua mesada por mês?', 'How much is your monthly allowance?', '¿Cuánto es tu mesada al mes?')}</b>
      <span className="row" style={{ gap: 6, alignItems: 'center' }}>
        <span className="bold">{nation.sym}</span>
        <input className="input grow" inputMode="numeric" aria-label={lab(age)} value={amt} onChange={(e) => setAmt(e.target.value.replace(/[^\d]/g, '').slice(0, 8))} placeholder={String(defAmt(age))} style={{ color: '#0f172a', background: '#fff' }} />
      </span>
      <small className="muted">{T('Digite o valor que você recebe (ou imagina receber). Ele entra na sua carteira todo mês no jogo.', 'Type the amount you get (or imagine getting). It goes into your in-game wallet every month.', 'Escribe el valor que recibes (o imaginas recibir). Entra en tu cartera del juego cada mes.')}</small>
    </label>
  );
  const goText = cityName ? `✈️ ${T('Viajar para', 'Travel to', 'Viajar a')} ${cityName}` : `✅ ${T('Salvar meu perfil', 'Save my profile', 'Guardar mi perfil')}`;
  const go = (p: InvestorProfileName = profile) => { useGame.getState().setInvestor({ age, profile: p, base: (amtNum || defAmt(age)) / k }); onGo(); };

  const summary = (
    <div className="col" style={{ gap: 10 }}>
      <div className="row" style={{ gap: 10, alignItems: 'center' }}>
        <span style={{ fontSize: 40 }} aria-hidden="true">{ICON[profile]}</span>
        <div className="grow">
          <div className="tiny muted">{T('Perfil de investidor', 'Investor profile', 'Perfil de inversor')} · {AGE_ICON[age]} {who(age)}</div>
          <h3 style={{ margin: 0 }}>{profile}</h3>
        </div>
      </div>
      <div className="notice small" style={{ background: '#dcfce7', color: '#14532d', borderColor: '#86efac' }}>
        💰 <b>{`${lab(age)}: ${inc(age)} ${T('por mês', 'a month', 'al mes')}`}</b> {T('— entra na sua carteira todo mês, e chega uma notícia mostrando quanto você ganhou.', '— it goes into your wallet every month, and a news alert shows how much you earned.', '— entra en tu cartera cada mes y llega una noticia que muestra cuánto ganaste.')}
      </div>
      {field}
      <div className="notice small" style={{ background: '#e0f2fe', color: '#0c4a6e', borderColor: '#7dd3fc' }}>
        🧭 <b>{T('Sua orientação principal:', 'Your main guidance:', 'Tu orientación principal:')}</b> {GUIDE[profile][age]}
      </div>
      <small className="muted">{T('É um retrato das suas respostas, não uma recomendação de investimento.', 'This reflects your answers; it is not investment advice.', 'Es un retrato de tus respuestas, no una recomendación de inversión.')}</small>
    </div>
  );

  return (
    <Modal title={cityName ? `🧭 ${T('Antes de entrar em', 'Before entering', 'Antes de entrar en')} ${cityName}` : `🧭 ${T('Seu perfil de investidor', 'Your investor profile', 'Tu perfil de inversor')}`} onClose={onClose} light>
      {step === 'resumo' && (
        <div className="col" style={{ gap: 12 }}>
          {summary}
          <div className="row wrap" style={{ gap: 8 }}>
            <button className="btn yellow big grow" onClick={() => go()}>{goText}</button>
            <button className="btn ghost" onClick={() => setStep('idade')}>{T('↻ Refazer o perfil', '↻ Redo the profile', '↻ Rehacer el perfil')}</button>
          </div>
        </div>
      )}
      {step === 'idade' && (
        <div className="col" style={{ gap: 12 }}>
          <p style={{ margin: 0 }}>{T('Quem vai jogar? Isso define quanto você ganha por mês e as perguntas do perfil de investidor.', "Who's playing? This sets how much you earn each month and the investor profile questions.", '¿Quién va a jugar? Esto define cuánto ganas por mes y las preguntas del perfil de inversor.')}{escola ? ' ' + T('🎒 Modo Escola: perfis para crianças e adolescentes.', '🎒 School Mode: profiles for children and teens.', '🎒 Modo Escuela: perfiles para niños y adolescentes.') : ''}</p>
          <div className="col" style={{ gap: 8 }}>
            {ages.map((a) => (
              <button key={a} className={`btn light ip-opt ${age === a ? 'sel' : ''}`} style={{ textAlign: 'left' }} onClick={() => { setAge(a); setAmt(String(defAmt(a))); }}>
                <span style={{ fontSize: 24, marginRight: 8 }} aria-hidden="true">{AGE_ICON[a]}</span>
                <b>{who(a)}</b>{` · ${lab(a)} ${T('de', 'of', 'de')} ${inc(a)} ${T('por mês', 'a month', 'al mes')}`}
              </button>
            ))}
          </div>
          {field}
          <button className="btn yellow big" disabled={!amtNum} onClick={() => setStep('quiz')}>{T('Continuar ➜', 'Continue ➜', 'Continuar ➜')}</button>
          {!escola && <small className="muted">{T('No 🎒 Modo Escola (tela inicial) também aparece o perfil para adolescentes.', 'In 🎒 School Mode (start screen) there is also a profile for teens.', 'En el 🎒 Modo Escuela (pantalla de inicio) también aparece el perfil para adolescentes.')}</small>}
        </div>
      )}
      {step === 'quiz' && (
        <InvestorProfile kids={age !== 'adulto'} skipIntro onBack={() => setStep('idade')} goLabel={goText} onGo={(n) => go(n as InvestorProfileName)} onResult={(n) => { setProfile(n as InvestorProfileName); setStep('fim'); }} />
      )}
      {step === 'fim' && (
        <div className="col" style={{ gap: 12 }}>
          {summary}
          <button className="btn yellow big" onClick={() => go()}>{goText}</button>
        </div>
      )}
    </Modal>
  );
}
