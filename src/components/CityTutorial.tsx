import { useEffect, useLayoutEffect, useState } from 'react';
import { speak, stopSpeaking } from './Common';
import { LumeSVG } from './Characters';
import { usePauseClock } from '../store/ui';

interface Step {
  /** seletor CSS do elemento destacado (opcional) */
  target?: string;
  icon: string;
  title: string;
  text: string;
  /** só em telas de toque */
  touch?: boolean;
  /** só em computador */
  desktop?: boolean;
}

const STEPS: Step[] = [
  { icon: '👋', title: 'Bem-vindo à Cidade do Dinheiro!', text: 'Eu sou o Lume, seu guia. Em 1 minuto vou mostrar os botões e tudo o que dá para fazer aqui. Toque em Próximo ou use as setas do teclado.' },
  { icon: '🕹️', title: 'Andar pela cidade', text: 'Arraste o joystick para andar. Chegue perto de uma porta e toque no botão que aparece para entrar.', target: '[aria-label="Joystick"]', touch: true },
  { icon: '⌨️', title: 'Andar pela cidade', text: 'Use W A S D ou as setas para andar. Chegue perto de uma porta e aperte Espaço (ou E) para entrar. Clique em moradores e lojas para conversar e ver detalhes.', desktop: true },
  { icon: '🧑', title: 'Sua jornada e nível', text: 'Aqui ficam seu avatar, seu nível e sua experiência (XP). Toque para ver missões, conquistas e seu progresso.', target: '.hud-player' },
  { icon: '🌍', title: 'Trocar de cidade', text: 'Toque aqui para abrir o Planeta Lume, girar o globo e viajar para outros países. Cada cidade tem sua moeda e sua Bolsa — é assim que você aprende investimento internacional.', target: '.city-pill' },
  { icon: '📅', title: 'O calendário', text: 'Cada dia dura cerca de 1 segundo na rua. Dentro dos prédios e no celular o tempo anda mais devagar, e nos testes ele para. Todo dia as cotações mudam e chegam notícias.', target: '.hud-day:not(.city-pill)' },
  { icon: '💰', title: 'Seu dinheiro', text: 'Seu saldo fictício na moeda local. Toque no valor para ver a carteira e no ＋ para ir ao banco.', target: '.hud-money' },
  { icon: '📱', title: 'O celular', text: 'O celular tem os apps: banco, carteira, IW Investimentos (Bolsa), cotas tokenizadas, câmbio, metas, sua empresa e mais. Atalho: tecla C.', target: '[aria-label="Abrir celular"]' },
  { icon: '👁️', title: 'Visão aérea e primeira pessoa', text: 'Use os botões "Visão aérea" e "Visão em primeira pessoa" (ou a tecla V para alternar), na rua e dentro das lojas. Em primeira pessoa você anda para onde olha: W/S frente e trás, A/D de lado, ←/→ ou arrastar a tela para virar. No celular, o joystick anda e vira.', target: '.view-btns' },
  { icon: '⚙️', title: 'Configurações', text: 'Volume, voz, tamanho do texto e o botão para rever este tutorial quando quiser. A porta 🚪 ao lado volta à tela inicial, salvando ou não.', target: '[aria-label="Configurações"]' },
  { icon: '⚡', title: 'Atalhos rápidos', text: 'Carteira, Bolsa, metas, mapa da cidade e celular, sempre à mão aqui embaixo.', target: '.hud-bottom' },
  { icon: '💬', title: 'Fale comigo!', text: 'Toque em mim a qualquer hora: respondo dúvidas, explico cada tela, abro aulas e, se você disser “quero ir ao banco”, eu te levo até lá.', target: '.lume-fab' },
  { icon: '🚀', title: 'O que dá para fazer', text: 'Abrir conta e investir no Banco, comprar ações na Bolsa, criar empresas com vários produtos (ou inventar o seu), dividir em cotas tokenizadas, abrir capital, viajar e trocar moedas, assistir às aulas dos cursos Nacional e Internacional… Siga o farol amarelo da missão para começar!' },
];

/** Mini tutorial animado por cima da cidade, destacando cada botão. */
export default function CityTutorial({ onClose }: { onClose: () => void }) {
  usePauseClock();
  const [isTouch] = useState(() => typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
  const steps = STEPS.filter((s) => (s.touch ? isTouch : s.desktop ? !isTouch : true));
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const step = steps[i];
  const last = i === steps.length - 1;

  useLayoutEffect(() => {
    const find = () => {
      const el = step.target ? (document.querySelector(step.target) as HTMLElement | null) : null;
      setRect(el && el.getBoundingClientRect().width > 0 ? el.getBoundingClientRect() : null);
    };
    find();
    const t = setInterval(find, 400);
    window.addEventListener('resize', find);
    return () => {
      clearInterval(t);
      window.removeEventListener('resize', find);
    };
  }, [step]);

  useEffect(() => { speak(`${step.title}. ${step.text}`, true); }, [step]);
  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') setI((v) => Math.min(steps.length - 1, v + 1));
      else if (e.key === 'ArrowLeft') setI((v) => Math.max(0, v - 1));
      else if (e.key === 'Escape') onClose();
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [steps.length, onClose]);

  const pad = 8;
  // balão abaixo do alvo se ele estiver no topo; acima se estiver embaixo
  const below = rect ? rect.top + rect.height / 2 < window.innerHeight / 2 : false;
  const bubbleStyle: React.CSSProperties = rect
    ? below
      ? { top: Math.min(window.innerHeight - 260, rect.bottom + pad + 14) }
      : { bottom: Math.min(window.innerHeight - 260, window.innerHeight - rect.top + pad + 14) }
    : { top: '50%', transform: 'translateY(-50%)' };

  return (
    <div className="tut-root" role="dialog" aria-modal="true" aria-labelledby="tut-title" aria-describedby="tut-text">
      {rect ? (
        <div
          className="tut-spot"
          style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
          aria-hidden="true"
        />
      ) : (
        <div className="tut-dim" aria-hidden="true" />
      )}
      <div className="tut-bubble" style={bubbleStyle} key={i}>
        <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
          <div className="tut-lume">
            <LumeSVG size={58} mood={last ? 'wow' : 'happy'} talking />
          </div>
          <div className="grow col" style={{ gap: 6, minWidth: 0 }}>
            <div className="tiny bold" style={{ opacity: 0.75 }}>
              Tutorial · {i + 1} de {steps.length}
            </div>
            <h2 id="tut-title" className="tut-title">
              <span className="tut-icon" aria-hidden="true">{step.icon}</span> {step.title}
            </h2>
            <p id="tut-text" className="tut-text">{step.text}</p>
          </div>
        </div>
        <div className="quest-progress" aria-hidden="true">
          {steps.map((_, k) => (
            <div key={k} className={k < i ? 'done' : k === i ? 'on' : ''} />
          ))}
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button className="btn xs ghost" onClick={onClose}>
            Pular tutorial
          </button>
          <span className="grow" />
          {i > 0 && (
            <button className="btn sm light" onClick={() => setI(i - 1)}>
              ← Voltar
            </button>
          )}
          <button className={`btn sm ${last ? 'green' : 'yellow'}`} onClick={() => (last ? onClose() : setI(i + 1))} autoFocus>
            {last ? '🧭 Começar a jogar!' : 'Próximo →'}
          </button>
        </div>
      </div>
    </div>
  );
}
