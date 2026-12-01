import { useEffect, useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { Modal, speakHint, stopSpeaking, whenSpeechDone, speak } from '../components/Common';
import { LangSwitch } from '../components/LangSwitch';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { useNet } from '../net/multiplayer';
import { FuturisticCity, Logo } from '../components/TitleArt';
import SavesModal from '../components/SavesModal';
import { useSaves } from '../store/saves';

/** Tela inicial no layout da referência: logo no topo, personagem + Lume à esquerda, menu colorido à direita. */
export default function TitleScreen() {
  const [linaOn, setLinaOn] = useState(false);
  // a Lina responde depois que o Lume termina de falar
  useEffect(() => {
    let cancel = () => {};
    const t = setTimeout(() => { cancel = whenSpeechDone(() => { setLinaOn(true); speak('Vamos! Eu sou a Lina: vamos aprender e entender como investir pelo mundo!'); }, 9000); }, 1800);
    return () => { clearTimeout(t); cancel(); };
  }, []);
  useEffect(() => { const t = setTimeout(() => speakHint('Olá! Eu sou o Lume! Vamos aprender sobre finanças juntos?'), 600); return () => { clearTimeout(t); stopSpeaking(); }; }, []);
  const started = useGame((s) => s.started);
  const go = useUI((s) => s.go);
  const netStatus = useNet((s) => s.status);
  const [about, setAbout] = useState(false);
  const [saves, setSaves] = useState(false);
  const slotCount = useSaves((s) => s.slots.length);

  return (
    <div className="screen title-bg">
      <LangSwitch />
      <FuturisticCity />
      <div className="title-top-icons">
        <button className="round-icon" onClick={() => go(started ? 'report' : 'avatar')} aria-label="Meu progresso" title="Meu progresso">
          📊
        </button>
        <button className="round-icon" onClick={() => useUI.getState().setSettings(true)} aria-label="Configurações" title="Configurações (voz, volume, idioma)">
          ⚙️
        </button>
        <button className="round-icon info" onClick={() => setAbout(true)} aria-label="Sobre o jogo" title="Sobre o jogo">
          ℹ️
        </button>
      </div>
      <div className="title-grid">
        <div className="title-logo-area">
          <Logo />
          <div className="title-ribbon">Aprenda • Explore • Invista</div>
        </div>
        <div className="title-hero">
          <div className="title-lina">
            <div className="lina-card" aria-hidden="true"><video className="lina-video" autoPlay muted loop playsInline preload="auto" poster="/lina/poster.jpg"><source src="/lina/ola.webm" type="video/webm" /><source src="/lina/ola.mp4" type="video/mp4" /></video></div>
            {linaOn && <div className="lina-bubble" role="status">Vamos! Eu sou a Lina: vamos aprender e entender como investir pelo mundo! 🌍</div>}
            <button className="btn xs ghost" onClick={() => go('avatar')} title="Personalizar avatar" aria-label="Personalizar avatar">✏️ Personalizar avatar</button>
          </div>
          <div className="hero-lume">
            <div className="speech hero-speech">
              Olá! Eu sou o Lume!
              <br />
              Vamos aprender sobre finanças juntos?
            </div>
            <button className="bob hero-click" onClick={() => useUI.getState().setLume(true, null)} title="Conversar com o Lume" aria-label="Conversar com o Lume">
              <LumeSVG size={150} />
              <span className="hero-tip">💬 Conversar</span>
            </button>
          </div>
        </div>
        <nav className="title-menu" aria-label="Menu principal">
          <button className="tm-btn tm-green" onClick={() => (started || slotCount > 0 ? setSaves(true) : go('newworld'))}>
            <span className="tm-ico">▶</span> Continuar
            {slotCount > 0 ? <span className="tm-sub">{slotCount} {slotCount === 1 ? 'jornada' : 'jornadas'}</span> : <span className="tm-sub">começar</span>}
          </button>
          <button className="tm-btn tm-blue" onClick={() => go('newworld')}>
            <span className="tm-ico">➕</span> Novo Mundo de Investidor
          </button>
          <button className="tm-btn tm-purple" onClick={() => useUI.getState().openLibrary()}>
            <span className="tm-ico">📖</span> Biblioteca Financeira
          </button>
          <button className="tm-btn tm-orange" onClick={() => go('avatar')}>
            <span className="tm-ico">👤</span> Personalizar avatar
          </button>
          <button className="tm-btn tm-teal" onClick={() => go('friends')}>
            <span className="tm-ico">👥</span> Chamar amigos
            {netStatus === 'online' && <span className="tm-sub">online</span>}
          </button>
        </nav>
      </div>
      <div className="disclaimer">ⓘ Todos os valores e ativos são fictícios, parte de uma simulação educacional. Não realizamos investimentos reais nem fazemos recomendações.</div>

      {saves && <SavesModal onClose={() => setSaves(false)} />}
      {about && (
        <Modal title="Sobre o Invest World" onClose={() => setAbout(false)}>
          <p>
            O <b>Invest World</b> é uma plataforma gamificada de educação financeira. Explore a cidade, visite ambientes, assista mini-aulas, cumpra missões e use o
            celular virtual para administrar sua vida financeira — com dinheiro <b>fictício</b>.
          </p>
          <p>
            🎓 <b>O jogo ensina você sobre investimentos nacionais e internacionais:</b> no curso <b>Investimento Nacional</b> você aprende poupança, renda fixa, ações,
            fundos, cotas e registro aqui dentro do país; no curso <b>Investimento Internacional</b> você aprende câmbio, ações e fundos de fora, RSDRs/RSDRs, offshore,
            tokenização e como investir no exterior com segurança — e pratica tudo viajando pelas cidades do Planeta Lume.
          </p>
          <p>
            Você vai aprender sobre orçamento, renda fixa, Bolsa de Valores, fundos, empreendedorismo, <b>cotas tokenizadas</b>, blockchain, câmbio e investimentos
            internacionais. O Lume é seu guia e responde dúvidas com uma IA que roda no seu próprio aparelho.
          </p>
          <p className="small muted">
            Princípios: aprender explorando; linguagem simples; mostrar riscos e limitações; diferenciar ativos reais de representações fictícias; nunca prometer rentabilidade
            nem recomendar investimentos reais.
          </p>
        </Modal>
      )}
    </div>
  );
}
