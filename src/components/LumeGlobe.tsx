import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { Country, CountryId } from '../data/countries';
import { makeLabel } from '../world/builders';

/**
 * O mapa-múndi é o próprio Lume: um planetinha 3D com rosto e antena.
 * Gire arrastando, toque em uma cidade para escolher e use "Ver como mapa"
 * para desdobrar o globo em um mapa plano (simulação globo → mapa).
 */
interface Props {
  countries: Country[];
  selected: CountryId;
  current?: CountryId | null;
  onSelect: (id: CountryId) => void;
  flat: boolean;
}

const W = 2048;
const H = 1024;

/** Gerador pseudoaleatório com semente (continentes sempre iguais). */
const seeded = (seed: number) => () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};
const hashStr = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);

/** Pinta a textura do planeta: oceano, continentes grandes ao redor das cidades e nomes dos continentes. */
function paintPlanet(countries: Country[]) {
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
  // ondinhas
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 3;
  for (let y = 40; y < H; y += 60) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + Math.sin(x / 60 + y) * 6);
    ctx.stroke();
  }
  // terra: manchas sobrepostas formando continentes grandes
  const land = (cx: number, cy: number, r: number, rnd: () => number, color: string) => {
    ctx.fillStyle = color;
    for (let k = 0; k < 18; k++) {
      const a = rnd() * Math.PI * 2;
      const d = rnd() * r * 0.9;
      const rr = r * (0.35 + rnd() * 0.45);
      for (const off of [-W, 0, W]) {
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * d * 1.4 + off, cy + Math.sin(a) * d * 0.8, rr * 1.4, rr * 0.9, rnd() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };
  const tint = (c: Country) => (c.theme.ground.startsWith('#e') || c.theme.ground.startsWith('#f') ? c.theme.ground : c.theme.style === 'praia' && c.id === 'dunaria' ? '#e9c98b' : '#4ade80');
  // litoral claro primeiro, depois a terra
  for (const pass of [0, 1]) {
    for (const k of countries) {
      const rnd = seeded(hashStr(k.id));
      const cx = (k.map.x / 100) * W;
      const cy = (k.map.y / 100) * H;
      land(cx, cy, pass ? 120 : 136, rnd, pass ? tint(k) : '#fde68a');
    }
    // terras extras para os continentes ficarem maiores
    const extra = seeded(77);
    for (let i = 0; i < 9; i++) {
      const k = countries[i % countries.length];
      const cx = (k.map.x / 100) * W + (extra() - 0.5) * 300;
      const cy = Math.min(H - 80, Math.max(80, (k.map.y / 100) * H + (extra() - 0.5) * 220));
      land(cx, cy, pass ? 90 : 104, seeded(500 + i), pass ? '#22c55e' : '#fde68a');
    }
  }
  // gelo nos polos
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillRect(0, 0, W, 34);
  ctx.fillRect(0, H - 34, W, 34);
  // relevo: pontinhos de floresta e montanhas
  const dots = seeded(9);
  for (let i = 0; i < 900; i++) {
    const x = dots() * W;
    const y = 60 + dots() * (H - 120);
    const p = ctx.getImageData(x, y, 1, 1).data;
    if (p[1] > 150 && p[2] < 150) {
      ctx.fillStyle = dots() > 0.5 ? 'rgba(21,128,61,0.55)' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(x, y, 3 + dots() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // nomes dos continentes
  const conts = new Map<string, { x: number; y: number; n: number }>();
  countries.forEach((k) => {
    const v = conts.get(k.continent) ?? { x: 0, y: 0, n: 0 };
    conts.set(k.continent, { x: v.x + k.map.x, y: v.y + k.map.y, n: v.n + 1 });
  });
  ctx.font = '800 34px "Baloo 2", Nunito, sans-serif';
  ctx.textAlign = 'center';
  for (const [name, v] of conts) {
    ctx.fillStyle = 'rgba(15,23,42,0.45)';
    ctx.fillText(name.toUpperCase(), (v.x / v.n / 100) * W, (v.y / v.n / 100) * H + 120);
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

export default function LumeGlobe({ countries, selected, current, onSelect, flat }: Props) {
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
    const planetMat = new THREE.MeshStandardMaterial({ map: paintPlanet(countries), roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide });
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
    scene.add(face);

    // ---------- cidades ----------
    const pins = countries.map((k) => {
      const u = k.map.x / 100;
      const v = k.map.y / 100;
      const g = new THREE.Group();
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 6), new THREE.MeshStandardMaterial({ color: '#ffffff' }));
      stick.position.y = 0.06;
      g.add(stick);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshStandardMaterial({ color: k.flag[0], emissive: k.flag[0], emissiveIntensity: 0.35 }));
      head.position.y = 0.13;
      g.add(head);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.06, 24), new THREE.MeshBasicMaterial({ color: '#fde047', side: THREE.DoubleSide, transparent: true }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.005;
      g.add(ring);
      const label = makeLabel(k.city, { bg: '#0b1a4a', fg: '#ffffff', border: k.flag[0], size: 0.27 });
      label.position.y = 0.21;
      g.add(label);
      g.traverse((o) => (o.userData.country = k.id));
      spin.add(g);
      return { k, u, v, g, head, ring, label, s: spherePos(u, v, 1.0), p: planePos(u, v, 0.001) };
    });

    // ---------- interação ----------
    let rotY = state.current.selected ? Math.PI / 2 - 2 * Math.PI * ((countries.find((k) => k.id === state.current.selected)?.map.x ?? 50) / 100) : 0;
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
      ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects(pins.map((p) => p.g), true)[0];
      const id = hit?.object.userData.country as CountryId | undefined;
      if (id) state.current.onSelect(id);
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
        const k = countries.find((c) => c.id === st.selected);
        if (k) {
          const want = Math.PI / 2 - 2 * Math.PI * (k.map.x / 100);
          targetY = rotY + Math.atan2(Math.sin(want - rotY), Math.cos(want - rotY));
          rotX = Math.max(-0.6, Math.min(0.6, (k.map.y / 100 - 0.5) * -1.6));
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
        p.label.visible = ease > 0.5 || facing > 0.15;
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
  }, [countries]);

  return <div ref={mountRef} className="lume-globe" aria-label="Globo do Lume: arraste para girar e toque em uma cidade" />;
}
