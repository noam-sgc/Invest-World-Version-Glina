import { lazy, Suspense, useEffect, useState } from 'react';
import { markScreen } from './device';
import { AchievementPopup, LevelUpPopup, Toasts } from './components/Common';
import LumeWidget from './components/LumeWidget';
import { SCREEN_TIPS } from './lume/brain';
import ErrorBoundary from './components/ErrorBoundary';
import SettingsPanel from './components/SettingsPanel';
import { ExitModal } from './components/SavesModal';
import { ACHIEVEMENT_RULES, MISSIONS } from './data/missions';
import { localRateOf, useGame } from './store/game';
import { GuideWatcher } from './phone/GuideCard';
import { clockSpeed, toast, useUI } from './store/ui';
import { levelFromXp, setLocalCurrency, setLocalNation } from './utils';
import { currentNation, homeNationOf } from './data/places';
import { setLang, startTranslator } from './i18n';
import { EN } from './i18n/en';
import { ES } from './i18n/es';
import { registerLibraryPairs } from './i18n/library';
import { registerBankPairs } from './i18n/bank';
import { GQS } from './games/qbank';
import { BANK_1 } from './data/questionBank1';
import { BANK_2 } from './data/questionBank2';
import { BANK_3 } from './data/questionBank3';
import { TOPICS } from './data/library';
// leituras e cartões da Biblioteca: traduções inglês/espanhol de cada conteúdo
registerLibraryPairs(TOPICS, EN, ES);
// perguntas dos testes (inicial, final e desafios) em inglês e espanhol
{
  const rows: Record<string, string[]> = {};
  GQS.forEach((q, i) => { rows['g' + i] = [q.topic, q.q, ...q.options, q.why]; });
  for (const q of [...BANK_1, ...BANK_2, ...BANK_3]) rows[q.id] = [q.q, ...q.options, q.explanation];
  registerBankPairs(rows, EN, ES);
}
import IntroFilm from './screens/IntroFilm';
import { applyHomeNation } from './data/localMarket';
import TitleScreen from './screens/TitleScreen';
import AvatarScreen from './screens/AvatarScreen';
import NewWorldScreen from './screens/NewWorldScreen';
import GamesHub from './screens/GamesHub';
import FriendsScreen from './screens/FriendsScreen';
import { LearningTest, PreTestScreen, ReportView } from './screens/LearningTest';
import { useNet } from './net/multiplayer';

const WorldScreen = lazy(() => import('./screens/WorldScreen'));
const LibraryScreen = lazy(() => import('./screens/LibraryScreen'));
const JourneyScreen = lazy(() => import('./screens/JourneyScreen'));
const WorldMapScreen = lazy(() => import('./screens/WorldMapScreen'));

function Loading() {
  return (
    <div className="screen title-bg center" style={{ flexDirection: 'column', gap: 12 }}>
      <div className="loader" />
      <div className="bold">Carregando…</div>
    </div>
  );
}

function ReportScreen() {
  const post = useGame((s) => s.postTest);
  const [testing, setTesting] = useState(false);
  return (
    <div className="page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={() => useUI.getState().back()} aria-label="Voltar">
          ←
        </button>
        <h1>📊 Relatório de aprendizagem</h1>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        <div className="container col" style={{ maxWidth: 760 }}>
          {testing ? (
            <LearningTest
              kind="post"
              onDone={(r) => {
                useGame.getState().savePostTest(r);
                setTesting(false);
                toast({ icon: '📝', title: `Teste final: ${r.correct}/${r.total}`, kind: 'success' });
              }}
            />
          ) : (
            <>
              <ReportView />
              <button className="btn yellow" onClick={() => setTesting(true)}>
                {post ? '🔁 Refazer teste final' : '📝 Fazer teste final'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** Relógio do jogo: avança um dia a cada N segundos enquanto o jogador está na cidade. */
function useDayClock(active: boolean) {
  const dayLength = useGame((s) => s.settings.dayLength);
  useEffect(() => {
    if (!active) return;
    const STEP = 100;
    let acc = 0;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(1, (now - last) / 1000);
      last = now;
      if (document.hidden) return;
      acc += dt * clockSpeed(useUI.getState());
      if (acc < Math.min(dayLength, 5)) return;
      acc = 0;
      useGame.getState().tick(1);
      const gs = useGame.getState();
      // notícias do dia: a renda do mês aparece com destaque, mostrando quanto você ganhou
      for (const n of gs.news.filter((x) => x.day === gs.day)) {
        if (n.sectors[0] === 'Renda mensal') toast({ icon: '💰', title: n.title, body: n.body, kind: 'success' });
        else toast({ icon: '📰', title: n.title, body: n.sectors.slice(0, 3).join(' · '), kind: 'news' });
      }
      useNet.getState().publishListing();
    }, STEP);
    return () => clearInterval(id);
  }, [active, dayLength]);
}

/** Verifica missões, conquistas e subida de nível após cada mudança de estado. */
function useProgressWatcher() {
  useEffect(() => {
    let lastLevel = levelFromXp(useGame.getState().xp);
    let pending = false;
    const check = () => {
      pending = false;
      const s = useGame.getState();
      if (!s.started) return;
      for (const m of MISSIONS) {
        if (!s.missionsDone.includes(m.id) && m.check(s)) {
          s.completeMission(m.id, m.xp);
          toast({ icon: '🎯', title: `Missão concluída: ${m.title}`, body: `+${m.xp} XP`, kind: 'success' });
        }
      }
      for (const r of ACHIEVEMENT_RULES) {
        if (!useGame.getState().achievements.includes(r.id) && r.check(useGame.getState())) {
          if (useGame.getState().award(r.id) && r.id !== 'primeiro-passo') useUI.getState().showAchievement(r.id);
        }
      }
      const lvl = levelFromXp(useGame.getState().xp);
      if (lvl > lastLevel) useUI.getState().showLevelUp(lvl);
      lastLevel = lvl;
    };
    const unsub = useGame.subscribe(() => {
      if (pending) return;
      pending = true;
      setTimeout(check, 250);
    });
    check();
    return unsub;
  }, []);
}

export default function App() {
  const started = useGame((s) => s.started);
  const country = useGame((s) => s.country);
  const cityId = useGame((s) => s.city);
  const homeNationName = useGame((s) => s.homeNation);
  const homeCountry = useGame((s) => s.homeCountry);
  const nation = currentNation({ country, city: cityId });
  const fxKey = useGame((s) => s.homeRate ?? localRateOf(s, s.country, s.city));
  // antes de desenhar: valores convertidos para a moeda da cidade pela cotação do dia
  setLocalCurrency(nation.sym, fxKey, nation.tie ?? null, nation.curName);
  const home = homeNationOf({ country, homeNation: homeNationName, homeCountry });
  setLocalNation(home.name, home.short);
  applyHomeNation(home.name, home.short);
  const lang = useGame((s) => s.settings.lang ?? 'pt');
  useEffect(() => {
    startTranslator();
    setLang(lang);
  }, [lang]);
  const textScale = useGame((s) => s.settings.textScale ?? 1);
  useEffect(() => {
    (document.getElementById('root') as HTMLElement & { style: CSSStyleDeclaration & { zoom?: string } }).style.zoom = String(textScale);
  }, [textScale]);
  const screen = useUI((s) => s.screen);
  useEffect(() => { markScreen(screen); }, [screen]);
  const introDone = useUI((s) => s.introDone);
  const introOn = useGame((s) => s.settings.introOn !== false);
  const showIntro = !introDone && introOn && !location.search.includes('sala=') && (!navigator.webdriver || location.search.includes('abertura'));
  const settingsOpen = useUI((s) => s.settingsOpen);
  const exitOpen = useUI((s) => s.exitOpen);
  // o tempo continua passando enquanto você decide para onde ir (o dinheiro só muda quando chega na cidade)
  useDayClock(screen === 'world' || (screen === 'worldmap' && started));
  useProgressWatcher();

  // o Lume explica a dinâmica de cada tela (a próxima missão aparece só na rua)
  useEffect(() => {
    const tip = SCREEN_TIPS[screen];
    if (tip) {
      useUI.getState().setHintChips([]);
      useUI.getState().setHint(tip);
    }
  }, [screen]);

  // link de convite: ?sala=CODIGO abre direto a tela de amigos
  useEffect(() => {
    if (new URLSearchParams(location.search).get('sala')) useUI.getState().go('friends');
  }, []);

  if (showIntro) return <IntroFilm onDone={() => useUI.getState().finishIntro()} />;

  return (
    <>
      <a className="skip-link" href="#conteudo" onClick={(e) => { const el = document.getElementById('conteudo'); if (el) { e.preventDefault(); el.focus(); } }}>Pular para o conteúdo</a>
      <GuideWatcher />
      <ErrorBoundary resetKey={screen}>
      <Suspense fallback={<Loading />}>
        {screen === 'title' && (
          <>
            <TitleScreen />
            <LumeWidget variant="title" />
          </>
        )}
        {screen === 'avatar' && <AvatarScreen />}
        {screen === 'newworld' && <NewWorldScreen />}
        {screen === 'games' && <GamesHub />}
        {screen === 'friends' && <FriendsScreen />}
        {screen === 'pretest' && <PreTestScreen />}
        {screen === 'worldmap' && <WorldMapScreen />}
        {screen === 'world' && <WorldScreen />}
        {screen === 'library' && <LibraryScreen />}
        {screen === 'journey' && <JourneyScreen />}
        {screen === 'report' && <ReportScreen />}
        {screen !== 'title' && screen !== 'world' && screen !== 'library' && screen !== 'games' && <LumeWidget />}
      </Suspense>
      </ErrorBoundary>
      {settingsOpen && <SettingsPanel />}
      {exitOpen && <ExitModal />}
      <Toasts />
      <AchievementPopup />
      <LevelUpPopup />
    </>
  );
}
