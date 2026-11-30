import { think } from './lume/brain';
import { radarCities } from './lume/radar';
import { setQuestTrack } from './journey/quest';
import { startRouter } from './router';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { useGame } from './store/game';
import { useUI } from './store/ui';
import { useNet } from './net/multiplayer';
import { startAutosave, useSaves } from './store/saves';
import './styles.css';

// Gancho para testes automatizados e depuração no console.
(window as unknown as { __iw: unknown }).__iw = { useGame, useUI, useNet, useSaves, radarCities, think };
startAutosave();

startRouter();
setQuestTrack(useGame.getState().track);
useGame.subscribe((s) => setQuestTrack(s.track));
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
