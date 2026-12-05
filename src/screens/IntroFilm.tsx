import { translate } from '../i18n';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LumeSVG } from '../components/Characters';
import { speak, stopSpeaking, useSpeech, whenSpeechDone } from '../components/Common';
import { useGame } from '../store/game';
import LinaVideo from '../components/LinaVideo';

/**
 * Abertura cinematográfica do Invest World: um filme curto que anda sozinho.
 * Dá para pular um quadro (toque, Espaço ou →) ou a abertura inteira (Esc ou "Pular abertura").
 */
interface Frame {
  /** linhas que entram uma a uma */
  lines: string[];
  /** cena de fundo */
  scene: 'cosmos' | 'planeta' | 'cidade' | 'moedas' | 'lume' | 'lina' | 'hq' | 'titulo';
  /** duração em segundos */
  secs: number;
  /** quem fala neste quadro (a Lina e o Lume dividem as falas da abertura) */
  who?: 'lina' | 'lume';
  /** HQ: legenda amarela no canto do quadro */
  caption?: string;
  /** HQ: onomatopeia */
  sfx?: string;
  /** HQ: mensagem que aparece no celular da Lina */
  phone?: string;
  /** o que é falado, quando difere do texto na tela (ex.: o título, para a voz não soletrar) */
  say?: string;
  /** voz do quadro sem balão */
  voice?: 'lina' | 'lume';
}

const FRAMES: Frame[] = [
  { scene: 'cosmos', who: 'lume', secs: 5.5, lines: ['Em algum lugar do universo,', 'existe um planeta feito de ideias, moedas e oportunidades…'] },
  { scene: 'planeta', who: 'lina', secs: 5.5, lines: ['Ali, o dinheiro não é um fim.', 'É uma ferramenta para realizar sonhos.'] },
  { scene: 'cidade', who: 'lume', secs: 6, lines: ['Cidades que nunca dormem.', 'Bolsas, moedas e empresas ligadas pelo mundo.', 'Tudo para aprender.'] },
  { scene: 'moedas', who: 'lina', secs: 6, lines: ['Cada decisão tem risco, tempo e consequência.', 'Quem entende, escolhe melhor.'] },
  { scene: 'lume', who: 'lume', secs: 6, lines: ['Eu sou o Lume!', 'Vou te guiar neste mundo de investimentos.'] },
  { scene: 'lina', who: 'lina', secs: 6, lines: ['Eu sou a Lina!', 'Vamos aprender e entender como investir pelo mundo.'] },
  // HQ: o problema que o jogo resolve, contado pela Lina e pelo Lume
  { scene: 'hq', who: 'lina', secs: 6, caption: 'Numa tarde qualquer…', sfx: 'PLIM!', phone: '🚀 Invista em token internacional e ganhe 30% por mês. Garantido!', lines: ['Lume, olha essa mensagem que chegou no meu celular!', 'Ganhar 30% por mês, garantido?'] },
  { scene: 'hq', who: 'lume', secs: 6, sfx: 'GOLPE?!', lines: ['Hmm… lucro alto e garantido?', 'Isso tem cara de golpe, Lina! Ninguém pode garantir lucro.'] },
  { scene: 'hq', who: 'lina', secs: 6, lines: ['Eu quero investir fora do país,', 'mas existem termos que não conheço.'] },
  { scene: 'hq', who: 'lume', secs: 6.5, caption: 'Muita gente passa por isso', lines: ['Você não está sozinha!', 'Essas palavras assustam, e quase ninguém explica o risco antes de você investir.'] },
  { scene: 'hq', who: 'lina', secs: 5.5, sfx: 'GLUP!', lines: ['E se eu me enganar?', 'É o meu dinheiro…'] },
  { scene: 'hq', who: 'lume', secs: 6.5, sfx: 'TCHARAM!', lines: ['Por isso, aqui no Invest World,', 'você aprende numa simulação completa: bancos, bolsas, câmbio, notícias e empresas, tudo funcionando junto.'] },
  { scene: 'hq', who: 'lina', secs: 6, lines: ['Então eu posso treinar, tentar de novo,', 'entender o porquê… e só depois decidir?'] },
  { scene: 'hq', who: 'lume', secs: 6, sfx: 'BORA!', caption: 'Desafio 01', lines: ['Exato! Vamos descobrir juntos termos como', 'cota, tokenização, carteira, registro e risco.'] },
  { scene: 'hq', who: 'lina', secs: 5.5, lines: ['Vem com a gente!', 'Antes de investir, a gente aprende a perguntar.'] },
  { scene: 'titulo', secs: 5.5, voice: 'lume', say: 'Invest World, Versão Glina! Aprenda, explore e invista.', lines: ['INVEST WORLD', 'Versão Glina', 'Aprenda • Explore • Invista'] },
];

function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    let raf = 0;
    let w = 0;
    let h = 0;
    const stars = Array.from({ length: 180 }, () => ({ x: Math.random(), y: Math.random(), z: 0.2 + Math.random() * 0.8, tw: Math.random() * 6 }));
    const resize = () => {
      w = c.width = c.clientWidth;
      h = c.height = c.clientHeight;
    };
    resize();
    window.addEventListener('resize', resize);
    let shoot: { x: number; y: number; vx: number; vy: number; life: number } | null = null;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.x -= 0.00008 * s.z;
        if (s.x < 0) s.x = 1;
        ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + s.tw)) * s.z;
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(s.x * w, s.y * h, 1 + s.z * 1.6, 1 + s.z * 1.6);
      }
      if (!shoot && Math.random() < 0.006) shoot = { x: Math.random() * w * 0.7, y: Math.random() * h * 0.4, vx: 9, vy: 4, life: 1 };
      if (shoot) {
        ctx.globalAlpha = shoot.life;
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shoot.x, shoot.y);
        ctx.lineTo(shoot.x - shoot.vx * 6, shoot.y - shoot.vy * 6);
        ctx.stroke();
        shoot.x += shoot.vx;
        shoot.y += shoot.vy;
        shoot.life -= 0.02;
        if (shoot.life <= 0) shoot = null;
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);
  return <canvas ref={ref} className="film-stars" aria-hidden="true" />;
}

function Skyline() {
  const bars = [12, 22, 16, 30, 20, 38, 26, 44, 18, 34, 24, 40, 14, 28, 36, 20, 32, 16, 42, 24];
  return (
    <div className="film-skyline" aria-hidden="true">
      {bars.map((b, i) => (
        <span key={i} style={{ height: `${b * 2.2}%`, animationDelay: `${i * 0.12}s` }}>
          <i style={{ animationDelay: `${(i * 0.37) % 3}s` }} />
        </span>
      ))}
    </div>
  );
}

function Coins() {
  const items = ['🪙', '💱', '📈', '🏦', '🔗', '🌍', '📊', '💎', '🪙', '🏢', '📉', '🪙'];
  return (
    <div className="film-coins" aria-hidden="true">
      {items.map((e, i) => (
        <span key={i} style={{ left: `${(i * 8.3) % 96}%`, animationDelay: `${(i * 0.43) % 3.2}s`, fontSize: 26 + ((i * 7) % 5) * 10 }}>{e}</span>
      ))}
    </div>
  );
}

export default function IntroFilm({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  // o navegador só libera o áudio depois de um toque: a abertura começa com um toque/tecla
  const [started, setStarted] = useState(false);
  const lumeSpeaks = useGame((s) => s.settings.lumeSpeaks !== false);
  const f = FRAMES[i];
  // só mexe a boca quem está falando, e só enquanto a voz toca (o outro fica calado)
  const voiceOn = useSpeech((st) => st.speaking);
  const mouth = (who: 'lina' | 'lume') => f.who === who && (!lumeSpeaks || voiceOn);
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    stopSpeaking();
    onDone();
  }, [onDone]);
  const next = useCallback(() => {
    stopSpeaking();
    setI((x) => {
      if (x >= FRAMES.length - 1) {
        setTimeout(finish, 0);
        return x;
      }
      return x + 1;
    });
  }, [finish]);

  // tela "Clique para começar": a Lina e o Lume dividem a fala, só com voz (sem balão):
  // Lina: "Invest World!" · Lume: "Versão Glina!" · Lina: "Clique para começar!".
  // Quem fala mexe a boca, e a linha dita acende.
  const [talker, setTalker] = useState<'lina' | 'lume' | null>(null);
  const [say, setSay] = useState(-1); // linha sendo dita (as anteriores ficam acesas)
  // o navegador só deixa falar depois de um toque: sem toque, a dupla "fala" só na tela (linhas acendendo)
  // e, no clique em Começar, a Lina e o Lume dizem a fala com voz antes de o filme começar
  const heard = useRef(false);
  const duetCancel = useRef<() => void>(() => {});
  const runDuet = useCallback((lines: ['lina' | 'lume', string][], voice: boolean, onEnd?: () => void) => {
    duetCancel.current();
    let alive = true;
    let cancel = () => {};
    const step = (k: number) => {
      if (!alive) return;
      if (k >= lines.length) { setTalker(null); setSay(3); onEnd?.(); return; }
      const [who, txt] = lines[k];
      setTalker(who); setSay(k);
      if (voice) {
        speak(txt, true, 'main', { character: who });
        cancel = whenSpeechDone(() => step(k + 1), 5000);
      } else { const t2 = setTimeout(() => step(k + 1), 1300); cancel = () => clearTimeout(t2); }
    };
    step(0);
    duetCancel.current = () => { alive = false; cancel(); };
  }, []);
  useEffect(() => {
    if (started) return;
    const canTalk = lumeSpeaks && ((navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? false);
    const t = setTimeout(() => {
      heard.current = canTalk;
      runDuet([['lina', 'Invest World!'], ['lume', 'Versão Glina!'], ['lina', 'Clique para começar!']], canTalk);
    }, 600);
    return () => { clearTimeout(t); duetCancel.current(); };
  }, [started, lumeSpeaks, runDuet]);
  const begun = useRef(false);
  const begin = useCallback(() => {
    if (begun.current) return;
    begun.current = true;
    stopSpeaking();
    if (heard.current || !lumeSpeaks) { setStarted(true); return; }
    runDuet([['lina', 'Invest World!'], ['lume', 'Versão Glina!']], true, () => setStarted(true));
  }, [lumeSpeaks, runDuet]);

  // o filme anda sozinho
  useEffect(() => {
    if (!started) return;
    // passa o quadro quando o tempo mínimo acabou E o Lume terminou de falar
    let cancel = () => {};
    const id = setTimeout(() => { cancel = lumeSpeaks ? whenSpeechDone(next, 25000) : (next(), () => {}); }, f.secs * 1000);
    return () => { clearTimeout(id); cancel(); };
  }, [i, f.secs, next, started, lumeSpeaks]);

  // narração (só toca se o navegador já liberou o áudio)
  useEffect(() => {
    if (!started) return;
    if (lumeSpeaks) { const c = f.who ?? f.voice; speak(f.say ?? f.lines.map((l) => translate(l)).join(' '), true, 'main', c ? { character: c } : undefined); }
    return () => stopSpeaking();
  }, [i, lumeSpeaks, f, started]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!started) { if (e.key === 'Escape') finish(); else begin(); return; }
      if (e.key === 'Escape') finish();
      else if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [finish, next, started, begin]);

  if (!started) {
    return (
      <div className="film scene-titulo" role="region" aria-label="Abertura do Invest World" onClick={begin}>
        <div className="film-bg" />
        <Stars />
        <div className="film-start">
          <div className="film-duo" aria-hidden="true">
            <LumeSVG size={200} talking={talker === 'lume' && (!lumeSpeaks || voiceOn)} />
            <LinaVideo clip="inteira" talking={talker === 'lina' && (!lumeSpeaks || voiceOn)} />
          </div>
          <div className="film-start-text">
            {['INVEST WORLD', 'Versão Glina', 'Clique para começar'].map((l, k) => (
              <p key={k} style={{ animationDelay: `${0.2 + k * 0.2}s` }} className={`${k === 0 ? 'film-logo' : ''} ${k === say ? 'film-say-on' : k < say ? 'film-said' : ''}`}>{l}</p>
            ))}
          </div>
        </div>
        <div className="film-bar film-bar-top" aria-hidden="true" />
        <div className="film-bar film-bar-bottom" aria-hidden="true" />
        <div className="film-ui" onClick={(e) => e.stopPropagation()}>
          <button className="film-btn" style={{ marginRight: 'auto', fontSize: 15, padding: '10px 22px', background: 'rgba(251,191,36,.9)', color: '#1e293b' }} onClick={begin}>▶ Começar abertura</button>
          <button className="film-btn film-btn-skip" onClick={finish}>Pular abertura ✕</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`film scene-${f.scene}`} role="region" aria-label="Abertura do Invest World" onClick={next}>
      <div className="film-bg" key={`bg-${i}`} />
      <Stars />
      {f.scene === 'planeta' && <div className="film-planet" aria-hidden="true"><LumeSVG size={220} talking={false} /></div>}
      {f.scene === 'cosmos' && <div className="film-glint" aria-hidden="true" />}
      {f.scene === 'cidade' && <Skyline />}
      {f.scene === 'moedas' && <Coins />}
      {f.scene === 'lume' && <div className="film-lume" aria-hidden="true"><LumeSVG size={200} talking={mouth('lume')} /></div>}
      {f.scene !== 'hq' && <div className="film-lina-fixed" aria-hidden="true"><LinaVideo clip="inteira" talking={mouth('lina')} /></div>}
      {!['lume', 'planeta', 'hq'].includes(f.scene) && <div className="film-lume-fixed" aria-hidden="true"><LumeSVG size={130} talking={mouth('lume')} /></div>}
      {f.scene === 'hq' && (
        <div className={`hq-film hq-film-${f.who}`} key={`hq-${i}`}>
          <div className="hq-film-panel">
            {f.caption && <p className="hq-film-cap">{f.caption}</p>}
            <div className="hq-film-char" aria-hidden="true">
              {f.who === 'lume' ? <LumeSVG size={190} talking={mouth('lume')} mood={f.sfx ? 'wow' : 'happy'} /> : <LinaVideo clip="busto" talking={mouth('lina')} />}
            </div>
            <div className="hq-film-side">
              {f.phone && (
                <div className="hq-film-phone">
                  <b>📩 Nova mensagem</b>
                  <p>{f.phone}</p>
                </div>
              )}
              <div className="hq-film-balloon" role="status" aria-live="polite">
                <b>{f.who === 'lume' ? 'Lume' : 'Lina'}</b>
                {f.lines.map((l, k) => (
                  <p key={k} style={{ animationDelay: `${0.3 + k * 0.9}s` }}>{l}</p>
                ))}
              </div>
            </div>
            {f.sfx && <span className="hq-film-sfx" aria-hidden="true">{f.sfx}</span>}
          </div>
        </div>
      )}
      {f.who && f.scene !== 'hq' && (
        <div className={`film-bubble ${f.who === 'lina' ? 'film-bubble-lina' : f.scene === 'lume' ? 'film-bubble-lume' : 'film-bubble-lumefix'}`} key={`b-${i}`} role="status" aria-live="polite">
          <b>{f.who === 'lina' ? 'Lina' : 'Lume'}</b>
          {f.lines.map((l, k) => (
            <p key={k} style={{ animationDelay: `${0.4 + k * 1.1}s` }}>{l}</p>
          ))}
        </div>
      )}
      <div className={`film-text ${f.scene === 'titulo' ? 'film-title' : ''} ${f.who ? 'film-text-hidden' : ''}`} key={`t-${i}`} aria-live="polite">
        {f.lines.map((l, k) => (
          <p key={k} style={{ animationDelay: `${0.5 + k * 1.1}s` }} className={f.scene === 'titulo' && k === 0 ? 'film-logo' : ''}>
            {l}
          </p>
        ))}
      </div>
      <div className="film-bar film-bar-top" aria-hidden="true" />
      <div className="film-bar film-bar-bottom" aria-hidden="true" />
      <div className="film-ui" onClick={(e) => e.stopPropagation()}>
        <div className="film-dots" aria-hidden="true">
          {FRAMES.map((_, k) => (
            <span key={k} className={k < i ? 'done' : k === i ? 'now' : ''}>
              {k === i && <b key={`p-${i}`} style={{ animationDuration: `${f.secs}s` }} />}
            </span>
          ))}
        </div>
        <button className="film-btn" onClick={next} aria-label="Pular quadro">
          Pular quadro ▶▶
        </button>
        <button className="film-btn film-btn-skip" onClick={finish} aria-label="Pular abertura">
          Pular abertura ✕
        </button>
      </div>
    </div>
  );
}
