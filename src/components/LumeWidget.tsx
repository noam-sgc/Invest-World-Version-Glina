import { radarChat } from '../lume/radar';
import { currentRealMarket } from '../lume/realQuotes';
import { currentStep } from '../phone/guide';
import { envUnlocked } from '../data/progression';
import { OFFICIAL_SOURCES, realIndicators, research } from '../lume/web';
import { firstSentence } from '../lume/quiz';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LumeSVG } from './Characters';
import { LEAN } from '../edition';
import { Rich, SpeechControls, speak, speakHint } from './Common';
import { useGame, portfolioBreakdown } from '../store/game';
import { useUI } from '../store/ui';
import { defaultChips, setLearned, think, type LumeAction, type LumeContext, type LumeMemory } from '../lume/brain';
import { nextMission } from '../data/missions';
import { levelFromXp, localize } from '../utils';
import type { AppId, EnvId } from '../types';
import { useNet } from '../net/multiplayer';
import { questStep } from '../journey/quest';
import { INTERIORS } from '../interiors/data';
import LinaVideo from './LinaVideo';

export const memory: LumeMemory = {};

/** Abre o chat do Lume já no contexto de um tema (usado pelas mini-aulas). */
export function askLumeAbout(topicId: string) {
  memory.lastTopic = topicId;
  useUI.getState().setLume(true);
}

export function useLumeContext(): () => LumeContext {
  return () => {
    const s = useGame.getState();
    const ui = useUI.getState();
    const level = levelFromXp(s.xp);
    const unlocked = (env: EnvId) => s.mode === 'compacta' || s.journey.done || envUnlocked(env, level, s.visited);
    const m = nextMission(s, unlocked);
    const q = s.mode === 'compacta' && !s.journey.done ? questStep(s.journey.step) : null;
    return {
      playerName: s.profile.name,
      seenQuestions: s.seenQuestions ?? [],
      cash: s.cash,
      totalWealth: portfolioBreakdown(s, Object.values(useNet.getState().listings)).total,
      level,
      day: s.day,
      nextMissionTitle: q ? `Passo ${s.journey.step + 1}: ${q.title}` : m?.title,
      nextMissionHint: q ? q.instruction : m?.hint,
      hasCompany: !!s.company,
      building: ui.building,
      usdRate: s.market.fx.USD,
      selic: s.market.selic,
      inflation: s.market.inflation,
      lastNews: s.news[0]?.title,
      stations: ui.building ? INTERIORS[ui.building]?.stations.filter((x) => x.panel !== 'exit').map((x) => ({ id: x.id, label: x.label, verb: x.verb })) : undefined,
      screen: ui.screen,
      track: s.track,
      radar: LEAN || s.settings.radarOn !== true ? undefined : radarChat(ui.screen === 'worldmap' ? currentRealMarket() : s.market, s.track, s.city, ui.screen === 'worldmap' ? currentRealMarket().label : undefined),
      radarOff: LEAN || s.settings.radarOn !== true,
      guide: (() => {
        const c = currentStep(s);
        if (!c) return null;
        const pre = c.step.prereq?.(s);
        return { title: c.step.title, lume: c.step.lume, todo: c.step.todo, app: c.step.app, index: c.index, total: c.total, warn: pre?.msg };
      })(),
    };
  };
}

/** Lume flutuante: chat com a IA local de educação financeira. */
export default function LumeWidget({ variant = 'world' }: { variant?: 'world' | 'title' }) {
  const open = useUI((s) => s.lumeOpen);
  const hint = useUI((s) => s.lumeHint);
  const chat = useGame((s) => s.lumeChat);
  const addChat = useGame((s) => s.addChat);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const getCtx = useLumeContext();
  const hintChips = useUI((s) => s.hintChips);
  // o guia e o chat são o mesmo Lume: cada dica do guia também entra na conversa
  useEffect(() => {
    if (!hint) return;
    const last = useGame.getState().lumeChat.slice(-1)[0];
    if (last?.text !== hint) addChat({ from: 'lume', text: hint });
    if (!LEAN) speakHint(hint); // Glina: o Lume não fala as dicas
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hint]);
  const learned = useGame((s) => s.learned);
  useEffect(() => setLearned(learned ?? []), [learned]);

  useEffect(() => {
    if (open && chat.length === 0) {
      const ctx = getCtx();
      addChat({ from: 'lume', text: `Oi, ${ctx.playerName}! Eu sou o Lume 🌍, seu guia no Invest World. Pode me perguntar qualquer coisa sobre educação financeira ou sobre o jogo — funciono aqui no seu aparelho e, quando você pedir, pesquiso em fontes confiáveis na internet (é só dizer "pesquise sobre…"). O que vamos aprender hoje?` });
      setChips(defaultChips(ctx));
    } else if (open && chips.length === 0) setChips(defaultChips(getCtx()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [chat.length, typing, open]);

  // esconde a dica depois de um tempo
  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(() => useUI.getState().setHint(null), 9000);
    return () => clearTimeout(id);
  }, [hint]);

  const ask = (q: string) => {
    const question = q.trim();
    if (!question) return;
    addChat({ from: 'user', text: question });
    setText('');
    setTyping(true);
    setChips([]);
    const reply = think(question, getCtx(), memory);
    reply.text = localize(reply.text); // todos os valores na moeda local da cidade
    if (memory.seen?.length) useGame.getState().markQuestions(memory.seen);
    setTimeout(() => {
      addChat({ from: 'lume', text: reply.text });
      if (useGame.getState().settings.lumeSpeaks !== false) speak(reply.text, true);
      setChips(reply.chips);
      setLastAction(reply.action ?? null);
      if (reply.action && (reply.action.kind === 'goto' || reply.action.kind === 'station')) runAction(reply.action);
      if (!reply.research) setTyping(false);
      else runResearch(reply.research);
    }, Math.min(1200, 350 + reply.text.length * 3));
  };

  const [lastAction, setLastAction] = useState<LumeAction | null>(null);

  /** Pesquisa em fontes confiáveis e guarda o que aprendeu no jogo. */
  const runResearch = async (q: string) => {
    if (q === '__indicadores__') {
      const d = await realIndicators();
      addChat({
        from: 'lume',
        text: d
          ? `📊 Indicadores REAIS do Banco Central${d.date ? ` (${d.date})` : ''}:\n• Selic (meta): ${d.selic?.toLocaleString('pt-BR') ?? '—'}% ao ano\n• IPCA acumulado em 12 meses: ${d.ipca12?.toLocaleString('pt-BR') ?? '—'}%\n• Dólar americano: R$ ${d.dolar?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) ?? '—'}\n\n🔗 Fonte: Banco Central do Brasil (dados abertos). No jogo, os valores são fictícios e mudam com as notícias.`
          : 'Não consegui falar com o Banco Central agora (sem internet ou acesso bloqueado). Os indicadores do jogo continuam funcionando normalmente!',
      });
      setChips(['O que é Selic?', 'O que é IPCA?']);
      setTyping(false);
      return;
    }
    const r = await research(q, useGame.getState().day);
    if (r.ok) {
      r.facts.forEach((f) => useGame.getState().addLearned(f));
      setLearned(useGame.getState().learned);
      const f = r.facts[0];
      addChat({
        from: 'lume',
        text: `📚 Aprendi isto sobre **${f.title}**:\n\n${firstSentence(f.extract)}${r.facts[1] ? `\n\nTambém li sobre **${r.facts[1].title}**.` : ''}\n\n🔗 Fonte: ${f.source} — ${f.url}\n\nGuardei no jogo: vou usar isso nas respostas e nas próximas perguntas. Para se aprofundar, os portais oficiais são ótimos: ${OFFICIAL_SOURCES.slice(0, 2).map((o) => o.name).join(' e ')}.`,
      });
      setChips(['Me faz uma pergunta sobre isso', 'Outra pergunta']);
    } else {
      addChat({ from: 'lume', text: `🔎 ${r.message}` });
      setChips(['Me faz uma pergunta', 'O que é inflação?']);
    }
    setTyping(false);
  };

  const runAction = (a: LumeAction) => {
    const ui = useUI.getState();
    if (a.kind === 'goto') {
      if (!a.target) ui.setGuideGoal(null);
      else {
        ui.setGuideGoal({ place: a.target, label: a.label.replace(/^Ir a[o]? /, '') });
        if (ui.screen === 'world' && !ui.building) ui.requestWalk({ place: a.target });
        else if (ui.building && ui.building !== a.target) ui.setHint(`Para ir até lá, saia deste prédio pela porta: o farol amarelo vai te mostrar o caminho.`);
      }
      ui.setLume(false);
      return;
    }
    if (a.kind === 'setting') {
      if (a.target === 'radarOn') useGame.getState().setSettings({ radarOn: true });
      addChat({ from: 'lume', text: '📡 Radar de Bolsa ligado! Pergunte "radar de bolsa" quando quiser.' });
      return;
    }
    if (a.kind === 'screen') {
      ui.go(a.target as Parameters<typeof ui.go>[0]);
      ui.setLume(false);
      return;
    }
    if (a.kind === 'station') {
      ui.requestWalk({ station: a.target });
      ui.setLume(false);
      return;
    }
    if (a.kind === 'lesson') {
      useUI.setState({ libraryLesson: a.target });
      ui.openLibrary(null, 'videos');
      ui.setLume(false);
      return;
    }
    if (a.kind === 'library') {
      if (a.target.startsWith('sim:')) ui.openLibrary(null, 'simuladores');
      else if (a.target.startsWith('tab:')) ui.openLibrary(null, a.target.slice(4));
      else ui.openLibrary(a.target);
    } else if (a.kind === 'app') {
      if (useUI.getState().screen === 'world') ui.openPhone(a.target as AppId);
      else return;
    }
    ui.setLume(false);
  };

  const canRunApp = useUI((s) => s.screen === 'world');
  const shown = useMemo(() => chat.slice(-40), [chat]);

  return (
    <>
      {!open && hint && hintChips.length > 0 && (
        <div className={`lume-hint-chips ${variant === 'title' ? 'title-lume' : ''}`}>
          {hintChips.map((c) => (
            <button key={c} className="chip-btn" onClick={() => ask(c)}>
              {c.replace(/^Quero ir: /, '📍 ')}
            </button>
          ))}
        </div>
      )}
      {!open && (
        <>
        {LEAN && variant !== 'title' && (
          <button className="lina-fab" onClick={() => useUI.getState().setLume(true, null)} aria-label="Lina, sua guia (abre o chat)">
            <LinaVideo clip="inteira" alt="Lina" />
          </button>
        )}
        <button className={`lume-fab ${variant === 'title' ? 'title-lume' : ''} ${LEAN && variant !== 'title' ? 'with-lina' : ''}`} onClick={() => useUI.getState().setLume(true, null)} aria-label="Conversar com o Lume">
          <span className="lume-tag">🤖 Chatbot</span>
          <div className="bob">
            <LumeSVG size={118} talking={!!hint && !LEAN} />
          </div>
          {hint && !LEAN && <div className="speech bubble">{hint}</div>}
        </button>
        </>
      )}
      {open && (
        <div className="lume-panel" role="dialog" aria-label="Chat do Lume">
          <div className="lume-head">
            <LumeSVG size={44} talking={typing} />
            <div className="grow">
              <div className="bold" style={{ fontFamily: 'var(--font-title)', fontSize: 18 }}>Chat do Lume</div>
              <div className="tiny" style={{ opacity: 0.85 }}>Guia, professor e IA · aprende pesquisando</div>
            </div>
            <SpeechControls compact />
            <button className="btn xs ghost" onClick={() => useUI.getState().setSettings(true)} title="Voz, volume e idioma" aria-label="Configurações de voz">
              ⚙️
            </button>
            <button className="btn xs ghost" onClick={() => useGame.getState().clearChat()} title="Limpar conversa">
              🧹
            </button>
            <button className="btn xs ghost" onClick={() => useUI.getState().setLume(false)} aria-label="Fechar">
              ✕
            </button>
          </div>
          <div className="lume-msgs" ref={listRef}>
            {shown.map((m) => (
              <div key={m.id} className={`msg ${m.from}`}>
                {m.from === 'lume' ? (
                  <>
                    <Rich text={m.text} />
                    <button className="msg-speak" onClick={() => speak(m.text, true)} aria-label="Ouvir resposta" title="Ouvir">
                      🔊
                    </button>
                  </>
                ) : (
                  m.text
                )}
              </div>
            ))}
            {typing && (
              <div className="msg lume typing" aria-label="Lume está digitando">
                <span />
                <span />
                <span />
              </div>
            )}
          </div>
          {!typing && (chips.length > 0 || lastAction) && (
            <div className="chips">
              {lastAction && (lastAction.kind !== 'app' || canRunApp) && (
                <button className="chip-btn" style={{ background: '#fef3c7', borderColor: '#fcd34d', color: '#92400e' }} onClick={() => runAction(lastAction)}>
                  ▶ {lastAction.label}
                </button>
              )}
              {chips.map((c) => (
                <button key={c} className="chip-btn" onClick={() => ask(c)}>
                  {c}
                </button>
              ))}
            </div>
          )}
          <form
            className="lume-input"
            onSubmit={(e) => {
              e.preventDefault();
              ask(text);
            }}
          >
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Digite sua pergunta..." aria-label="Pergunta para o Lume" maxLength={300} />
            <button className="btn" type="submit" aria-label="Enviar" disabled={!text.trim()}>
              ➤
            </button>
          </form>
        </div>
      )}
    </>
  );
}
