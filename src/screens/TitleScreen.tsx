import { useEffect, useState } from 'react';
import { cheerOnEnter, type Cheer } from '../data/cheers';
import { speak, useSpeech } from '../components/Common';
import { Modal } from '../components/Common';
import { LangSwitch } from '../components/LangSwitch';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { useNet } from '../net/multiplayer';
import { FuturisticCity, Logo } from '../components/TitleArt';
import SavesModal from '../components/SavesModal';
import { useSaves } from '../store/saves';
import LinaVideo from '../components/LinaVideo';
import { LumeSVG } from '../components/Characters';
import { useLearn } from '../store/learn';
import { startFreshGames } from '../store/newGames';

/** Tela inicial no layout da referência: logo no topo, personagem + Lume à esquerda, menu colorido à direita. */
export default function TitleScreen() {
  const started = useGame((s) => s.started);
  const go = useUI((s) => s.go);
  const netStatus = useNet((s) => s.status);
  const [about, setAbout] = useState(false);
  const [saves, setSaves] = useState(false);
  const slotCount = useSaves((s) => s.slots.length);
  const escola = useLearn((s) => s.escola);
  const [hi, setHi] = useState(false);
  // falas animadas de vez em quando, ao voltar para a página inicial
  const [cheer, setCheer] = useState<Cheer | null>(null);
  const sp = useSpeech();
  const voiceOn = useGame((g) => g.settings.lumeSpeaks !== false);
  useEffect(() => {
    const c = cheerOnEnter('title'); // a primeira entrada (logo depois da abertura) fica sem fala
    if (!c) return;
    const t0 = setTimeout(() => { setCheer(c); if (voiceOn) speak(c.text, true, 'main', { character: c.who, cheer: true }); }, 700);
    const t1 = setTimeout(() => setCheer(null), 700 + Math.max(4500, c.text.length * 85));
    return () => { clearTimeout(t0); clearTimeout(t1); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const lumeTalking = !!cheer && cheer.who === 'lume' && (!voiceOn || (sp.speaking && sp.who === 'lume'));
  // a Lina só mexe a boca enquanto fala; depois para (boca fechada)
  const linaTalking = !!cheer && cheer.who === 'lina' && (!voiceOn || (sp.speaking && sp.who === 'lina'));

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
          <div className="glina-ribbon">Invest World · Versão Glina</div>
        </div>
        <div className="title-hero">
          <div className="hero-lina">
            <LinaVideo clip="inteira" alt="Lina, sua guia" talking={linaTalking} />
            {cheer?.who === 'lina' && !hi && <div className="cheer-bubble lina-cheer" role="status" aria-live="polite" key={cheer.text}>{cheer.text}</div>}
            {hi && (
              <div className="school-bubble" role="status" aria-live="polite">
                {escola
                  ? 'E aí! Modo Escola ligado: agora eu explico com exemplos do seu dia a dia, como mesada, celular, games e lanche.'
                  : 'Modo Escola desligado: voltei a explicar para todas as idades.'}
              </div>
            )}
          </div>
          {/* o Lume fica ao lado da Lina */}
          <div className={`hero-lume-wrap ${lumeTalking ? 'cheering' : ''}`}>
            {cheer?.who === 'lume' && <div className="cheer-bubble lume-cheer" role="status" aria-live="polite" key={cheer.text}>{cheer.text}</div>}
            <button className="hero-lume-m" onClick={() => useUI.getState().setLume(true, null)} aria-label="Conversar com o Lume">
              <LumeSVG size={96} talking={lumeTalking} mood={cheer?.who === 'lume' ? 'wow' : 'happy'} />
            </button>
          </div>
        </div>
        <nav className="title-menu" aria-label="Menu principal">
          {(started || slotCount > 0) && (
            <button className="tm-btn tm-green" onClick={() => (started || slotCount > 0 ? setSaves(true) : go('newworld'))}>
              <span className="tm-ico">▶</span> Continuar
              {slotCount > 0 ? <span className="tm-sub">{slotCount} {slotCount === 1 ? 'jornada' : 'jornadas'}</span> : <span className="tm-sub">começar</span>}
            </button>
          )}
          <button className="tm-btn tm-blue" onClick={() => { startFreshGames(); go('games'); }}>
            <span className="tm-ico">🎮</span> Novo Invest Games
          </button>
          <button className="tm-btn tm-purple" onClick={() => useUI.getState().openLibrary()}>
            <span className="tm-ico">📖</span> Biblioteca Financeira
          </button>
          <button className="tm-btn tm-orange" onClick={() => go('avatar')}>
            <span className="tm-ico">👤</span> Personalizar avatar
          </button>
          <button className={`tm-btn tm-school ${escola ? 'on' : ''}`} aria-pressed={escola} onClick={() => { useLearn.getState().setEscola(!escola); setHi(true); setTimeout(() => setHi(false), 6000); }}
            title="Versão da Lina para adolescentes de escolas: linguagem e exemplos da idade deles">
            <span className="tm-ico">🎒</span> Modo Escola
            <span className="tm-sub">{escola ? 'ligado · adolescentes' : 'para adolescentes'}</span>
          </button>
          <button className="tm-btn tm-teal" onClick={() => go('friends')}>
            <span className="tm-ico">👥</span> Chamar amigos
            {netStatus === 'online' && <span className="tm-sub">online</span>}
          </button>
        </nav>
      </div>
      <div className="disclaimer">ⓘ Todos os valores e ativos fazem parte de uma simulação educacional. Não realizamos investimentos reais nem fazemos recomendações.</div>

      {saves && <SavesModal onClose={() => setSaves(false)} />}
      {about && (
        <Modal title="Sobre o Invest World" onClose={() => setAbout(false)}>
          <p>
            O Invest World é uma plataforma gamificada de educação financeira internacional. Explore a cidade, visite ambientes, assista mini-aulas, cumpra missões e use o
            celular virtual para administrar sua vida financeira — sem usar dinheiro de verdade.
          </p>
          <p>
            🌍 <b>O jogo ensina você sobre investimento internacional:</b> câmbio, ações e fundos de fora, BDRs, offshore, tokenização e como investir no exterior
            com segurança — e você pratica tudo viajando pelas cidades do Planeta Lume, cada uma com a sua moeda e a sua Bolsa.
          </p>
          <p>
            Você vai aprender sobre orçamento, câmbio, Bolsas de outros países, fundos internacionais, cotas tokenizadas, blockchain, impostos sobre
            investimentos no exterior e como montar uma carteira global. A Lina e o Lume são seus guias e o Lume responde dúvidas com uma IA que roda no seu próprio aparelho.
          </p>
          <p>
            🎒 <b>Modo Escola:</b> no botão da tela inicial, a Lina passa a explicar com a linguagem e os exemplos de adolescentes (mesada, celular, games, lanche).
            E quando alguém erra uma pergunta, ela explica de outro jeito e a trilha ganha reforços nos assuntos que ficaram difíceis.
          </p>
          <p className="small muted">
            Princípios: aprender explorando; linguagem simples; mostrar riscos e limitações; diferenciar ativos reais de representações simuladas; nunca prometer rentabilidade
            nem recomendar investimentos reais.
          </p>
        </Modal>
      )}
    </div>
  );
}
