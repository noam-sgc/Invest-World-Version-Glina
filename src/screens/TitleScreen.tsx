import { useState } from 'react';
import { AvatarSVG, LumeSVG } from '../components/Characters';
import { Modal } from '../components/Common';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { useNet } from '../net/multiplayer';
import { FuturisticCity, Logo } from '../components/TitleArt';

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
      <div className="title-layout">
        <div className="col" style={{ alignItems: 'center' }}>
          <Logo />
          <div className="tagline">APRENDA · JOGUE · INVISTA</div>
          <div className="title-hero">
            <div className="bob">
              <AvatarSVG a={profile.avatar} size={150} wave />
            </div>
            <LumeSVG size={120} />
          </div>
        </div>
        <nav className="menu" aria-label="Menu principal">
          <button className="menu-btn primary" onClick={() => go('world')} disabled={!started}>
            <span className="ico">▶</span> Continuar
            {started && <span className="tiny" style={{ marginLeft: 'auto', opacity: 0.8 }}>Dia {day}</span>}
          </button>
          <button className="menu-btn" onClick={() => (started ? setConfirmNew(true) : go('newworld'))}>
            <span className="ico">🌐</span> Novo Mundo Solo
          </button>
          <button className="menu-btn" onClick={() => useUI.getState().openLibrary()}>
            <span className="ico">📖</span> Biblioteca Financeira
          </button>
          <button className="menu-btn" onClick={() => go('avatar')}>
            <span className="ico">👕</span> Personalizar Avatar
          </button>
          <button className="menu-btn" onClick={() => go('friends')}>
            <span className="ico">👥</span> Chamar Amigos
            {netStatus === 'online' && <span className="chip" style={{ marginLeft: 'auto', background: '#16a34a' }}>online</span>}
          </button>
          <button className="btn ghost sm" onClick={() => setAbout(true)} style={{ alignSelf: 'center' }}>
            ℹ️ Sobre o jogo
          </button>
        </nav>
      </div>
      <div className="title-caption">Construa seu conhecimento e um futuro financeiro sólido!</div>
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
            Você vai aprender sobre orçamento, renda fixa, Bolsa, fundos, empreendedorismo, <b>cotas tokenizadas</b>, blockchain, câmbio e investimentos internacionais. O
            Lume é seu guia e responde dúvidas com uma IA que roda no seu próprio aparelho.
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
