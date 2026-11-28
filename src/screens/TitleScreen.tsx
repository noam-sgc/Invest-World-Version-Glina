import { useState } from 'react';
import { CharacterArt, LumeSVG } from '../components/Characters';
import { Modal } from '../components/Common';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { useNet } from '../net/multiplayer';
import { FuturisticCity, Logo } from '../components/TitleArt';

/** Tela inicial no layout da referência: logo no topo, personagem + Lume à esquerda, menu colorido à direita. */
export default function TitleScreen() {
  const started = useGame((s) => s.started);
  const profile = useGame((s) => s.profile);
  const day = useGame((s) => s.day);
  const go = useUI((s) => s.go);
  const netStatus = useNet((s) => s.status);
  const [confirmNew, setConfirmNew] = useState(false);
  const [about, setAbout] = useState(false);

  return (
    <div className="screen title-bg">
      <FuturisticCity />
      <div className="title-top-icons">
        <button className="round-icon" onClick={() => go(started ? 'report' : 'avatar')} aria-label="Meu progresso" title="Meu progresso">
          📊
        </button>
        <button className="round-icon" onClick={() => setAbout(true)} aria-label="Configurações e informações" title="Sobre e configurações">
          ⚙️
        </button>
      </div>
      <div className="title-grid">
        <div className="title-logo-area">
          <Logo />
          <div className="title-ribbon">Aprenda • Explore • Invista</div>
        </div>
        <div className="title-hero">
          <div className="hero-char">
            <CharacterArt a={profile.avatar} height={340} />
          </div>
          <div className="hero-lume">
            <div className="speech hero-speech">
              Olá! Eu sou o Lume!
              <br />
              Vamos aprender sobre finanças juntos?
            </div>
            <div className="bob">
              <LumeSVG size={150} />
            </div>
          </div>
        </div>
        <nav className="title-menu" aria-label="Menu principal">
          <button className="tm-btn tm-green" onClick={() => go('world')} disabled={!started}>
            <span className="tm-ico">▶</span> Continuar
            {started && <span className="tm-sub">Dia {day}</span>}
          </button>
          <button className="tm-btn tm-blue" onClick={() => (started ? setConfirmNew(true) : go('newworld'))}>
            <span className="tm-ico">➕</span> Novo mundo Solo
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

      {confirmNew && (
        <Modal title="Começar um novo mundo?" onClose={() => setConfirmNew(false)}>
          <p>Você já tem um mundo salvo (dia {day}). Um novo mundo apaga o progresso atual — seu avatar e nome são mantidos.</p>
          <div className="row mt">
            <button className="btn ghost grow" onClick={() => setConfirmNew(false)}>
              Cancelar
            </button>
            <button
              className="btn yellow grow"
              onClick={() => {
                setConfirmNew(false);
                go('newworld');
              }}
            >
              Novo mundo
            </button>
          </div>
        </Modal>
      )}
      {about && (
        <Modal title="Sobre o Invest World" onClose={() => setAbout(false)}>
          <p>
            O <b>Invest World</b> é uma plataforma gamificada de educação financeira. Explore a cidade, visite ambientes, assista mini-aulas, cumpra missões e use o
            celular virtual para administrar sua vida financeira — com dinheiro <b>fictício</b>.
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
