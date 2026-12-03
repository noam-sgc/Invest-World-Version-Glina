import { useState } from 'react';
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

/** Tela inicial no layout da referência: logo no topo, personagem + Lume à esquerda, menu colorido à direita. */
export default function TitleScreen() {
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
          <div className="glina-ribbon">Invest World · Versão Glina</div>
        </div>
        <div className="title-hero">
          <div className="hero-lina">
            <LinaVideo clip="inteira" alt="Lina, sua guia" talking />
          </div>
          {/* no celular o Lume fica ao lado da Lina (o Lume flutuante some nessa largura) */}
          <button className="hero-lume-m" onClick={() => useUI.getState().setLume(true, null)} aria-label="Conversar com o Lume">
            <LumeSVG size={96} talking={false} />
          </button>
        </div>
        <nav className="title-menu" aria-label="Menu principal">
          {(started || slotCount > 0) && (
            <button className="tm-btn tm-green" onClick={() => (started || slotCount > 0 ? setSaves(true) : go('newworld'))}>
              <span className="tm-ico">▶</span> Continuar
              {slotCount > 0 ? <span className="tm-sub">{slotCount} {slotCount === 1 ? 'jornada' : 'jornadas'}</span> : <span className="tm-sub">começar</span>}
            </button>
          )}
          <button className="tm-btn tm-blue" onClick={() => go('games')}>
            <span className="tm-ico">🎮</span> Novo Invest Games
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
            O <b>Invest World</b> é uma plataforma gamificada de educação financeira internacional. Explore a cidade, visite ambientes, assista mini-aulas, cumpra missões e use o
            celular virtual para administrar sua vida financeira — com dinheiro <b>fictício</b>.
          </p>
          <p>
            🌍 <b>O jogo ensina você sobre investimento internacional:</b> câmbio, ações e fundos de fora, BDRs, offshore, tokenização e como investir no exterior
            com segurança — e você pratica tudo viajando pelas cidades do Planeta Lume, cada uma com a sua moeda e a sua Bolsa.
          </p>
          <p>
            Você vai aprender sobre orçamento, câmbio, Bolsas de outros países, fundos internacionais, <b>cotas tokenizadas</b>, blockchain, impostos sobre
            investimentos no exterior e como montar uma carteira global. A Lina e o Lume são seus guias e o Lume responde dúvidas com uma IA que roda no seu próprio aparelho.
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
