import { useEffect, useState } from 'react';

/** Identificador de dispositivo: celular, tablet ou computador (e a orientação). Vira atributos no <html> para o CSS e para os testes. */
export type DeviceKind = 'phone' | 'tablet' | 'desktop';
export interface DeviceInfo { kind: DeviceKind; orientation: 'portrait' | 'landscape'; touch: boolean; width: number; height: number }

export function detectDevice(): DeviceInfo {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const touch = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia?.('(pointer: coarse)').matches;
  const short = Math.min(w, h);
  const forced = new URLSearchParams(location.search).get('device');
  let kind: DeviceKind = 'desktop';
  if (forced === 'phone' || forced === 'tablet' || forced === 'desktop') kind = forced;
  else if (short <= 520 || (touch && short <= 600) || w <= 640) kind = 'phone';
  else if ((touch && short <= 900) || w <= 1024) kind = 'tablet';
  return { kind, orientation: h >= w ? 'portrait' : 'landscape', touch: !!touch, width: w, height: h };
}

function apply() {
  const d = detectDevice();
  const el = document.documentElement;
  el.dataset.device = d.kind;
  el.dataset.orientation = d.orientation;
  el.dataset.touch = d.touch ? 'yes' : 'no';
  return d;
}

let started = false;
export function startDeviceWatcher() {
  if (started || typeof window === 'undefined') return;
  started = true;
  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', apply);
}

/** Marca no <html> em qual tela o jogo está (data-screen), para o CSS de cada tela por dispositivo. */
export function markScreen(screen: string) {
  document.documentElement.dataset.screen = screen;
}

export function useDevice(): DeviceInfo {
  const [d, setD] = useState<DeviceInfo>(() => detectDevice());
  useEffect(() => {
    const f = () => setD(detectDevice());
    window.addEventListener('resize', f);
    window.addEventListener('orientationchange', f);
    return () => { window.removeEventListener('resize', f); window.removeEventListener('orientationchange', f); };
  }, []);
  return d;
}
