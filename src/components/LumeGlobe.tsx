import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { AtlasCity } from '../data/worldAtlas';
import { WORLD_GEO } from '../data/worldGeo';
import { makeLabel } from '../world/builders';

/**
 * O mapa-múndi é o próprio Lume: um planetinha 3D com rosto e antena.
 * Gire arrastando, toque em uma cidade para escolher e use "Ver como mapa"
 * para desdobrar o globo em um mapa plano (simulação globo → mapa).
 */
interface Props {
  cities: AtlasCity[];
  selected: string;
  current?: string | null;
  onSelect: (id: string) => void;
  flat: boolean;
}
const mapX = (c: AtlasCity) => ((c.lon + 180) / 360) * 100;
const mapY = (c: AtlasCity) => ((90 - c.lat) / 180) * 100;

const W = 3072;
const H = 1536;

const hashStr = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);
const LAND = ['#86c97a', '#9ed47f', '#7fbf86', '#a6d48a', '#8fcf94', '#b4d98c', '#79b872', '#c3dc92'];

/** Pinta a textura do planeta: contornos do mundo (geografia do nosso planeta, nomes fictícios). */
function paintPlanet() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const ocean = ctx.createLinearGradient(0, 0, 0, H);
  ocean.addColorStop(0, '#1d4ed8');
  ocean.addColorStop(0.5, '#38bdf8');
  ocean.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, W, H);
  // linhas de latitude e longitude
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(0, (i * H) / 12);
    ctx.lineTo(W, (i * H) / 12);
    ctx.stroke();
  }
  for (let i = 1; i < 24; i++) {
    ctx.beginPath();
    ctx.moveTo((i * W) / 24, 0);
    ctx.lineTo((i * W) / 24, H);
    ctx.stroke();
  }
  const X = (v: number) => ((v / 10 + 180) / 360) * W;
  const Y = (v: number) => ((90 - v / 10) / 180) * H;
  const trace = (r: number[]) => {
    ctx.beginPath();
    for (let i = 0; i < r.length; i += 2) (i ? ctx.lineTo : ctx.moveTo).call(ctx, X(r[i]), Y(r[i + 1]));
    ctx.closePath();
  };
  // costa clara + terra de cada país
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 7;
  for (const g of WORLD_GEO) for (const r of g.r) { trace(r); ctx.stroke(); }
  for (const g of WORLD_GEO) {
    ctx.fillStyle = LAND[hashStr(g.n || String(g.a)) % LAND.length];
    for (const r of g.r) { trace(r); ctx.fill(); }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.6;
  for (const g of WORLD_GEO) for (const r of g.r) { trace(r); ctx.stroke(); }
  // gelo nos polos
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillRect(0, 0, W, 22);
  ctx.fillRect(0, H - 40, W, 40);
  // nomes dos países
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const g of WORLD_GEO) {
    if (!g.n || !g.l || g.a < 25) continue;
    const short = g.n.replace(/^(República|Federação|Reino|Principado|Emirado|Domínio|União|Cidade-Estado) (de |do |da )?/, '');
    const size = Math.max(15, Math.min(36, Math.sqrt(g.a) * 3.6));
    ctx.font = `800 ${size}px "Baloo 2", Nunito, sans-serif`;
    ctx.lineWidth = size * 0.28;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.strokeText(short.toUpperCase(), X(g.l[0]), Y(g.l[1]) - size * 0.9);
    ctx.fillStyle = '#14532d';
    ctx.fillText(short.toUpperCase(), X(g.l[0]), Y(g.l[1]) - size * 0.9);
  }
  // nomes dos oceanos
  ctx.font = '800 30px "Baloo 2", Nunito, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [t, lon, lat] of [['OCEANO ESMERALDA', -35, 5], ['OCEANO TURQUESA', 160, -10], ['OCEANO ÍNDICO LUME', 80, -20], ['MAR DE AURORA', 3, 58], ['OCEANO CORAL', -140, 10]] as [string, number, number][]) {
    ctx.fillText(t, ((lon + 180) / 360) * W, ((90 - lat) / 180) * H);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Posição de um ponto (x%, y% do mapa) no globo e no mapa plano. */
const K = 0.62;
function spherePos(u: number, v: number, r = 1) {
  const phi = u * Math.PI * 2;
  const th = v * Math.PI;
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(th), r * Math.cos(th), r * Math.sin(phi) * Math.sin(th));
}
const planePos = (u: number, v: number, lift = 0) => new THREE.Vector3((u - 0.5) * Math.PI * 2 * K, (0.5 - v) * Math.PI * K, lift);

export default function LumeGlobe({ cities, selected, current, onSelect, flat }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const state = useRef({ selected, flat, onSelect, current });
  state.current = { selected, flat, onSelect, current };

  useEffect(() => {
    const mount = mountRef.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, mount.clientWidth / mount.clientHeight, 0.1, 50);
    camera.position.set(0, 0.15, 4.2);
    scene.add(new THREE.HemisphereLight('#ffffff', '#1e3a8a', 1.5));
    const sun = new THREE.DirectionalLight('#ffffff', 1.6);
    sun.position.set(2, 2, 3);
    scene.add(sun);

    // ---------- planeta (com morph para o mapa plano) ----------
    const geo = new THREE.SphereGeometry(1, 128, 72);
    const uv = geo.attributes.uv;
    const flatPos = new Float32Array(geo.attributes.position.count * 3);
    const flatNorm = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < uv.count; i++) {
      const p = planePos(uv.getX(i), 1 - uv.getY(i));
      flatPos.set([p.x, p.y, 0], i * 3);
      flatNorm.set([0, 0, 1], i * 3);
    }
    geo.morphAttributes.position = [new THREE.BufferAttribute(flatPos, 3)];
    geo.morphAttributes.normal = [new THREE.BufferAttribute(flatNorm, 3)];
    const planetMat = new THREE.MeshStandardMaterial({ map: paintPlanet(), roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide });
    const planet = new THREE.Mesh(geo, planetMat);
    planet.morphTargetInfluences = [0];
    const spin = new THREE.Group();
    spin.add(planet);
    scene.add(spin);
    // brilho da atmosfera (só no globo)
    const glow = new THREE.Mesh(new THREE.SphereGeometry(1.12, 48, 32), new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.18, side: THREE.BackSide }));
    scene.add(glow);

    // ---------- rosto e antena do Lume (não giram junto) ----------
    const face = new THREE.Group();
    const white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 });
    const black = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.3 });
    const eyes: THREE.Mesh[] = [];
    for (const x of [-0.27, 0.27]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), white);
      e.scale.set(1, 1.15, 0.55);
      e.position.set(x, 0.34, 0.92);
      face.add(e);
      eyes.push(e);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), black);
      p.position.set(x + 0.02, 0.33, 1.0);
      face.add(p);
      eyes.push(p);
      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), white);
      shine.position.set(x + 0.05, 0.37, 1.06);
      face.add(shine);
    }
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 8, 32, Math.PI), black);
    smile.rotation.z = Math.PI;
    smile.position.set(0, 0.12, 0.99);
    face.add(smile);
    for (const x of [-0.45, 0.45]) {
      const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), new THREE.MeshBasicMaterial({ color: '#f9a8d4', transparent: true, opacity: 0.7 }));
      cheek.position.set(x, 0.16, 0.9);
      cheek.lookAt(x * 3, 0.5, 3);
      face.add(cheek);
    }
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.32, 10), new THREE.MeshStandardMaterial({ color: '#1e3a8a' }));
    stalk.position.set(0, 1.12, 0);
    face.add(stalk);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshStandardMaterial({ color: '#fde047', emissive: '#facc15', emissiveIntensity: 0.8 }));
    bulb.position.set(0, 1.3, 0);
    face.add(bulb);
    // o rostinho do Lume fica pequeno sobre o Ártico, para não esconder o mapa
    const mini = new THREE.Group();
    for (const ch of [...face.children]) if (ch !== stalk && ch !== bulb) mini.add(ch);
    mini.scale.setScalar(0.34);
    mini.rotation.x = -1.15;
    mini.position.set(0, Math.sin(1.15) * 0.69, Math.cos(1.15) * 0.69);
    face.add(mini);
    scene.add(face);

    // ---------- cidades ----------
    const pins = cities.map((k) => {
      const u = mapX(k) / 100;
      const v = mapY(k) / 100;
      const hub = !!k.hub;
      const color = hub ? '#facc15' : k.market === 'BR' ? '#22c55e' : k.market === 'EUA' ? '#3b82f6' : k.market === 'EUROPA' ? '#a855f7' : '#f43f5e';
      const g = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, hub ? 0.12 : 0.08, 6), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
      stick.position.y = hub ? 0.06 : 0.04;
      g.add(stick);
      const head = new THREE.Mesh(new THREE.SphereGeometry(hub ? 0.035 : 0.022, 16, 12), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5 }));
      head.position.y = hub ? 0.13 : 0.09;
      g.add(head);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.06, 24), new THREE.MeshBasicMaterial({ color: '#fde047', side: THREE.DoubleSide, transparent: true }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.005;
      g.add(ring);
      const label = makeLabel(k.name, { bg: '#0b1a4a', fg: '#ffffff', border: color, size: 0.2 });
      label.position.y = hub ? 0.21 : 0.17;
      g.add(label);
      g.traverse((o) => (o.userData.city = k.id));
      spin.add(g);
      return { k, u, v, g, head, ring, label, hub, s: spherePos(u, v, 1.0), p: planePos(u, v, 0.001) };
    });

    // ---------- interação ----------
    let rotY = state.current.selected ? Math.PI / 2 - 2 * Math.PI * ((cities.find((k) => k.id === state.current.selected) ? mapX(cities.find((k) => k.id === state.current.selected)!) : 50) / 100) : 0;
    let rotX = 0.15;
    let targetY: number | null = null;
    let dragging = false;
    let moved = 0;
    let last = { x: 0, y: 0 };
    let idle = 0;
    const ray = new THREE.Raycaster();
    const ptr = new THREE.Vector2();
    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      last = { x: e.clientX, y: e.clientY };
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      moved += Math.abs(dx) + Math.abs(dy);
      last = { x: e.clientX, y: e.clientY };
      if (state.current.flat) return;
      rotY += dx * 0.008;
      rotX = Math.max(-0.7, Math.min(0.7, rotX + dy * 0.006));
      targetY = null;
      idle = 0;
    };
    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (moved > 8) return;
      const r = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      // escolhe o pino mais perto do toque (as etiquetas de cidades vizinhas, como Sydney, cobriam Wellington)
      const cd = camera.position.clone().normalize();
      let best: string | undefined;
      let bd = 26;
      for (const p of pins) {
        const wp = p.head.getWorldPosition(new THREE.Vector3());
        if (!state.current.flat && wp.clone().normalize().dot(cd) < 0.1) continue;
        const v = wp.project(camera);
        const d = Math.hypot(((v.x + 1) / 2) * r.width - (e.clientX - r.left), ((1 - v.y) / 2) * r.height - (e.clientY - r.top));
        if (d < bd) { bd = d; best = p.k.id; }
      }
      if (!best) {
        ray.setFromCamera(ptr, camera);
        const hit = ray.intersectObjects(pins.map((p) => p.g), true)[0];
        best = hit?.object.userData.city as string | undefined;
      }
      if (best) state.current.onSelect(best);
    };
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__iwGlobe = {
      screen: (id: string) => { const p = pins.find((q) => q.k.id === id); if (!p) return null; const v = p.head.getWorldPosition(new THREE.Vector3()).project(camera); const r = renderer.domElement.getBoundingClientRect(); return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, z: v.z }; },
    };
    const el = renderer.domElement;
    el.style.touchAction = 'none';
    el.style.cursor = 'grab';
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);

    const resize = () => {
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resize);

    let lastSel = state.current.selected;
    let m = 0; // 0 = globo, 1 = mapa
    const clock = new THREE.Clock();
    const camDir = new THREE.Vector3();
    const tmp = new THREE.Vector3();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const st = state.current;
      // gira até a cidade escolhida
      if (st.selected !== lastSel) {
        lastSel = st.selected;
        const k = cities.find((c) => c.id === st.selected);
        if (k) {
          const want = Math.PI / 2 - 2 * Math.PI * (mapX(k) / 100);
          targetY = rotY + Math.atan2(Math.sin(want - rotY), Math.cos(want - rotY));
          rotX = Math.max(-0.6, Math.min(0.6, (mapY(k) / 100 - 0.5) * -1.6));
        }
      }
      // globo ↔ mapa
      const goal = st.flat ? 1 : 0;
      m += (goal - m) * Math.min(1, dt * 3.2);
      planet.morphTargetInfluences![0] = m;
      const ease = m * m * (3 - 2 * m);
      if (targetY !== null) {
        rotY += (targetY - rotY) * Math.min(1, dt * 4);
        if (Math.abs(targetY - rotY) < 0.002) targetY = null;
      } else if (!dragging && !st.flat) {
        idle += dt;
        if (idle > 2.5) rotY += dt * 0.12;
      }
      spin.rotation.y = rotY * (1 - ease);
      spin.rotation.x = rotX * (1 - ease);
      glow.visible = m < 0.5;
      (glow.material as THREE.MeshBasicMaterial).opacity = 0.18 * (1 - ease);
      face.visible = m < 0.35;
      face.position.y = Math.sin(t * 2) * 0.02;
      const blink = Math.sin(t * 1.3) > 0.985 ? 0.1 : 1;
      eyes.forEach((e) => (e.scale.y = (e.geometry as THREE.SphereGeometry).parameters.radius > 0.1 ? 1.15 * blink : blink));
      bulb.scale.setScalar(1 + Math.sin(t * 4) * 0.1);
      const fitZ = Math.max(3.2, 4.15 / (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect));
      camera.position.z = 4.2 + ease * (fitZ - 4.2);
      // pinos acompanham o morph
      camDir.copy(camera.position).normalize();
      for (const p of pins) {
        p.g.position.lerpVectors(p.s, p.p, ease);
        // em pé no globo, deitado de frente no mapa
        const up = tmp.copy(p.s).normalize();
        const qGlobe = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
        const qMap = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1));
        p.g.quaternion.slerpQuaternions(qGlobe, qMap, ease);
        const sel = p.k.id === st.selected;
        const sc = sel ? 1.6 + Math.sin(t * 5) * 0.15 : 1;
        p.head.scale.setScalar(sc);
        p.ring.visible = sel || p.k.id === st.current;
        (p.ring.material as THREE.MeshBasicMaterial).color.set(sel ? '#fde047' : '#ffffff');
        // esconde nomes do outro lado do planeta
        const wp = p.g.getWorldPosition(tmp);
        const facing = wp.clone().normalize().dot(camDir);
        p.label.visible = (p.hub || sel) && (ease > 0.5 || facing > 0.15);
      }
      renderer.render(scene, camera);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      scene.traverse((o) => {
        const me = o as THREE.Mesh;
        me.geometry?.dispose?.();
        const mm = me.material as THREE.Material | undefined;
        if (mm) {
          (mm as THREE.MeshStandardMaterial).map?.dispose();
          mm.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      mount.removeChild(el);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cities]);

  return <div ref={mountRef} className="lume-globe" aria-label="Globo do Lume: arraste para girar e toque em uma cidade" />;
}
