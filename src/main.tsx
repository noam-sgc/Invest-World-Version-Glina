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
(window as unknown as { __iw: unknown }).__iw = { useGame, useUI, useNet, useSaves };
startAutosave();

startRouter();
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
