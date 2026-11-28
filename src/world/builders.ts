import * as THREE from 'three';
import type { AvatarConfig, EnvId } from '../types';

const mat = (color: string | number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, ...opts });

export function box(w: number, h: number, d: number, color: string | number, opts?: Partial<THREE.MeshStandardMaterialParameters>) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, opts));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function cyl(rt: number, rb: number, h: number, color: string | number, seg = 16, opts?: Partial<THREE.MeshStandardMaterialParameters>) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, opts));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function sphere(r: number, color: string | number, opts?: Partial<THREE.MeshStandardMaterialParameters>) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(color, opts));
  m.castShadow = true;
  return m;
}

/** Placa/etiqueta 2D desenhada em canvas, sempre virada para a câmera. */
export function makeLabel(text: string, opts: { bg?: string; fg?: string; size?: number; border?: string; sub?: string } = {}) {
  const { bg = '#ffffff', fg = '#0f1d4a', size = 1, border = '#1e3a8a', sub } = opts;
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  const font = 'bold 44px "Baloo 2", Nunito, sans-serif';
  const subFont = 'bold 30px Nunito, sans-serif';
  ctx.font = font;
  const lines = text.split('\n');
  const w1 = Math.max(...lines.map((l) => ctx.measureText(l).width));
  ctx.font = subFont;
  const w2 = sub ? ctx.measureText(sub).width : 0;
  const W = Math.ceil(Math.max(w1, w2) + 56);
  const H = 64 + (lines.length - 1) * 48 + (sub ? 40 : 0);
  c.width = W;
  c.height = H;
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  const r = 22;
  ctx.beginPath();
  ctx.roundRect(3, 3, W - 6, H - 6, r);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 34 + i * 48));
  if (sub) {
    ctx.font = subFont;
    ctx.fillStyle = '#b45309';
    ctx.fillText(sub, W / 2, H - 28);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: true, transparent: true }));
  const scale = 0.012 * size;
  sprite.scale.set(W * scale, H * scale, 1);
  sprite.renderOrder = 10;
  return sprite;
}

/** Textura de placa para fachadas (texto em retângulo colorido). */
export function signTexture(text: string, bg: string, fg = '#fff', w = 512, h = 128) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = fg;
  ctx.font = `bold ${Math.floor(h * 0.5)}px "Baloo 2", Nunito, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function sign(text: string, bg: string, w: number, h: number, fg = '#fff') {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTexture(text, bg, fg) }));
  return m;
}

function windows(group: THREE.Group, w: number, h: number, z: number, rows: number, cols: number, y0: number, color = '#bfdbfe') {
  const geo = new THREE.PlaneGeometry(0.7, 0.8);
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, roughness: 0.2, metalness: 0.3 });
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const win = new THREE.Mesh(geo, m);
      win.position.set(-w / 2 + (w / (cols + 1)) * (c + 1), y0 + r * (h / rows), z + 0.01);
      group.add(win);
    }
}

/** Constrói o prédio de cada ambiente. A porta fica em +z local (virada para a praça). */
export function makeBuilding(id: EnvId, color: string): { group: THREE.Group; animate?: (t: number) => void } {
  const g = new THREE.Group();
  let animate: ((t: number) => void) | undefined;
  const door = box(1.6, 2.2, 0.2, '#3b2a1a');
  door.position.set(0, 1.1, 0);
  switch (id) {
    case 'cidade': {
      // mercado com toldo listrado + lojinhas
      const main = box(8, 4, 6, '#fde68a');
      main.position.set(0, 2, -3);
      g.add(main);
      const roof = box(8.4, 0.4, 6.4, '#b91c1c');
      roof.position.set(0, 4.2, -3);
      g.add(roof);
      for (let i = 0; i < 8; i++) {
        const stripe = box(1, 0.15, 1.6, i % 2 ? '#ffffff' : '#ef4444');
        stripe.position.set(-3.5 + i, 2.9, 0.6);
        stripe.rotation.x = 0.35;
        g.add(stripe);
      }
      const s = sign('MERCADO', '#dc2626', 5, 1.1);
      s.position.set(0, 3.6, 0.02);
      g.add(s);
      windows(g, 8, 2, 0.01, 1, 3, 1.4, '#fef3c7');
      // banquinhas de frutas
      for (let i = -1; i <= 1; i += 2) {
        const stand = box(1.6, 0.8, 1, '#92400e');
        stand.position.set(i * 3, 0.4, 1.6);
        g.add(stand);
        for (let k = 0; k < 3; k++) {
          const fruit = sphere(0.22, ['#ef4444', '#f59e0b', '#84cc16'][k]);
          fruit.position.set(i * 3 - 0.5 + k * 0.5, 0.95, 1.6);
          g.add(fruit);
        }
      }
      // shopping roxo ao lado
      const mall = box(5, 5, 5, '#a855f7');
      mall.position.set(-7, 2.5, -2.5);
      g.add(mall);
      const ms = sign('SHOPPING', '#7c3aed', 4, 0.9);
      ms.position.set(-7, 4.3, 0.02);
      g.add(ms);
      windows(g, 5, 3, 0.01, 2, 3, 1.2, '#f5d0fe');
      g.children.slice(-6).forEach((w) => (w.position.x -= 7));
      break;
    }
    case 'banco': {
      const base = box(10, 0.6, 7, '#e5e7eb');
      base.position.set(0, 0.3, -3);
      g.add(base);
      const body = box(9, 5, 6, '#f8fafc');
      body.position.set(0, 3, -3.5);
      g.add(body);
      for (let i = 0; i < 6; i++) {
        const col = cyl(0.35, 0.4, 4.6, '#ffffff');
        col.position.set(-3.75 + i * 1.5, 2.9, 0.1);
        g.add(col);
      }
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 5.8, 2, 4, 1), mat('#cbd5e1'));
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.25, 1, 0.75);
      roof.position.set(0, 6.4, -2.5);
      roof.castShadow = true;
      g.add(roof);
      const s = sign('BANCO', '#1d4ed8', 4, 1);
      s.position.set(0, 5.1, 0.6);
      g.add(s);
      const s2 = sign('TESOURO', '#0f766e', 3, 0.8);
      s2.position.set(5.6, 2.2, -1);
      s2.rotation.y = Math.PI / 2;
      g.add(s2);
      break;
    }
    case 'financeiro': {
      const tower = box(6, 14, 6, '#60a5fa', { metalness: 0.5, roughness: 0.15 });
      tower.position.set(0, 7, -4);
      g.add(tower);
      const top = box(4, 3, 4, '#3b82f6', { metalness: 0.5, roughness: 0.15 });
      top.position.set(0, 15.5, -4);
      g.add(top);
      const lobby = box(8, 3, 3, '#1e3a8a');
      lobby.position.set(0, 1.5, -0.6);
      g.add(lobby);
      const s = sign('BOLSA', '#7c3aed', 4, 1.1);
      s.position.set(0, 2.4, 0.92);
      g.add(s);
      windows(g, 6, 12, -0.99, 8, 4, 3.5, '#dbeafe');
      // painel de cotações
      const ticker = sign('IW-BR ▲ 1,8%  ·  TECH3 ▲  ·  IW-500 ▼', '#0f172a', 7.6, 0.6, '#4ade80');
      ticker.position.set(0, 3.25, 0.92);
      g.add(ticker);
      break;
    }
    case 'empresarial': {
      const b1 = box(6, 8, 6, '#fb923c');
      b1.position.set(-2, 4, -4);
      g.add(b1);
      const b2 = box(5, 5, 5, '#f97316');
      b2.position.set(3.5, 2.5, -2.5);
      g.add(b2);
      const s = sign('STARTUP', '#ea580c', 4, 0.9);
      s.position.set(3.5, 4.2, 0.02);
      g.add(s);
      const s2 = sign('Minha Empresa', '#0f172a', 4.8, 0.8, '#fbbf24');
      s2.position.set(-2, 6.8, -0.98);
      g.add(s2);
      windows(g, 6, 6, -0.99, 4, 3, 1.5, '#ffedd5');
      g.children.slice(-12).forEach((w) => (w.position.x -= 2));
      // grua
      const crane = box(0.3, 9, 0.3, '#facc15');
      crane.position.set(7, 4.5, -5);
      g.add(crane);
      const arm = box(5, 0.3, 0.3, '#facc15');
      arm.position.set(5.5, 9, -5);
      g.add(arm);
      break;
    }
    case 'digital': {
      const base = box(8, 3, 6, '#0e7490');
      base.position.set(0, 1.5, -3);
      g.add(base);
      const cube = box(3.2, 3.2, 3.2, '#22d3ee', { emissive: '#06b6d4', emissiveIntensity: 0.8, transparent: true, opacity: 0.85 });
      cube.position.set(0, 6.5, -3);
      g.add(cube);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.12, 8, 40), mat('#67e8f9', { emissive: '#22d3ee', emissiveIntensity: 1 }));
      ring.position.set(0, 6.5, -3);
      g.add(ring);
      const s = sign('MUNDO DIGITAL', '#0891b2', 5, 0.9);
      s.position.set(0, 2.5, 0.02);
      g.add(s);
      // blocos encadeados
      const chain: THREE.Mesh[] = [];
      for (let i = 0; i < 4; i++) {
        const b = box(0.9, 0.9, 0.9, '#a5f3fc', { emissive: '#22d3ee', emissiveIntensity: 0.5 });
        b.position.set(-4.5 + i * 3, 3.6, 0.5);
        chain.push(b);
        g.add(b);
      }
      animate = (t) => {
        cube.rotation.y = t * 0.6;
        cube.rotation.x = Math.sin(t * 0.5) * 0.3;
        ring.rotation.x = t * 0.8;
        ring.rotation.y = t * 0.4;
        chain.forEach((b, i) => (b.position.y = 3.6 + Math.sin(t * 2 + i) * 0.2));
      };
      break;
    }
    case 'cambio': {
      const body = box(8, 4.5, 6, '#fde047');
      body.position.set(0, 2.25, -3);
      g.add(body);
      const roof = box(8.6, 0.5, 6.6, '#ca8a04');
      roof.position.set(0, 4.75, -3);
      g.add(roof);
      const s = sign('CÂMBIO', '#a16207', 4, 1);
      s.position.set(0, 3.6, 0.02);
      g.add(s);
      const coins: THREE.Mesh[] = [];
      ['$', '€', '¥', '£'].forEach((sym, i) => {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.18, 24), [
          mat('#b45309'),
          new THREE.MeshBasicMaterial({ map: signTexture(sym, '#f59e0b', '#7c2d12', 128, 128) }),
          new THREE.MeshBasicMaterial({ map: signTexture(sym, '#f59e0b', '#7c2d12', 128, 128) }),
        ]);
        coin.rotation.x = Math.PI / 2;
        coin.position.set(-3 + i * 2, 6, -1);
        coins.push(coin);
        g.add(coin);
      });
      windows(g, 8, 2, 0.01, 1, 4, 1.3, '#fef9c3');
      animate = (t) => coins.forEach((c, i) => {
        c.rotation.z = t * 1.5 + i;
        c.position.y = 6 + Math.sin(t * 2 + i) * 0.25;
      });
      break;
    }
    case 'global': {
      const base = cyl(5, 5.5, 3, '#0f766e', 32);
      base.position.set(0, 1.5, -4);
      g.add(base);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(4.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat('#5eead4', { transparent: true, opacity: 0.6, metalness: 0.4, roughness: 0.1 }));
      dome.position.set(0, 3, -4);
      g.add(dome);
      const globe = sphere(2.3, '#3b82f6', { emissive: '#1d4ed8', emissiveIntensity: 0.3 });
      globe.position.set(0, 5, -4);
      const land = sphere(2.33, '#22c55e', { transparent: true, opacity: 0.7, wireframe: true });
      globe.add(land);
      g.add(globe);
      const s = sign('CENTRO GLOBAL', '#0d9488', 5, 0.9);
      s.position.set(0, 2.4, 1.05);
      g.add(s);
      animate = (t) => (globe.rotation.y = t * 0.4);
      break;
    }
    case 'conectada': {
      const body = box(9, 6, 5, '#be185d');
      body.position.set(0, 3, -3);
      g.add(body);
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3), new THREE.MeshBasicMaterial({ map: signTexture('📡 NOTÍCIAS AO VIVO', '#0f172a', '#f472b6', 768, 256) }));
      screen.position.set(0, 4, -0.48);
      g.add(screen);
      const antenna = cyl(0.1, 0.1, 4, '#94a3b8');
      antenna.position.set(3, 8, -3);
      g.add(antenna);
      const dish = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3), mat('#e2e8f0', { side: THREE.DoubleSide }));
      dish.position.set(3, 10, -3);
      dish.rotation.x = -0.8;
      g.add(dish);
      const s = sign('ECONOMIA CONECTADA', '#db2777', 6, 0.8);
      s.position.set(0, 1.9, -0.48);
      g.add(s);
      animate = (t) => (dish.rotation.z = t * 0.5);
      break;
    }
    case 'biblioteca': {
      const body = box(9, 5, 6, '#bbf7d0');
      body.position.set(0, 2.5, -3);
      g.add(body);
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 5.8, 2.2, 4), mat('#15803d'));
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.15, 1, 0.8);
      roof.position.set(0, 6.1, -3);
      g.add(roof);
      const s = sign('BIBLIOTECA', '#16a34a', 4.5, 1);
      s.position.set(0, 4.1, 0.02);
      g.add(s);
      const book = box(1.6, 2, 0.4, '#f59e0b');
      book.position.set(3.4, 6.2, -1);
      g.add(book);
      windows(g, 9, 2, 0.01, 1, 4, 1.4, '#dcfce7');
      animate = (t) => (book.rotation.y = Math.sin(t) * 0.5);
      break;
    }
  }
  door.material = mat(color);
  g.add(door);
  // tapete da porta
  const mat2 = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshStandardMaterial({ color: '#fbbf24' }));
  mat2.rotation.x = -Math.PI / 2;
  mat2.position.set(0, 0.02, 1);
  mat2.receiveShadow = true;
  g.add(mat2);
  return { group: g, animate };
}

export interface AvatarRig {
  group: THREE.Group;
  legL: THREE.Object3D;
  legR: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  update: (cfg: AvatarConfig) => void;
}

/** Avatar 3D de baixo polígono gerado a partir da configuração do jogador. */
export function makeAvatar(cfg: AvatarConfig): AvatarRig {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const parts: THREE.Object3D[] = [];
  const pivot = (x: number, y: number) => {
    const p = new THREE.Group();
    p.position.set(x, y, 0);
    body.add(p);
    return p;
  };
  const legL = pivot(-0.22, 0.9);
  const legR = pivot(0.22, 0.9);
  const armL = pivot(-0.55, 1.75);
  const armR = pivot(0.55, 1.75);

  const build = (c: AvatarConfig) => {
    parts.forEach((p) => p.parent?.remove(p));
    parts.length = 0;
    const add = (parent: THREE.Object3D, o: THREE.Object3D) => {
      parent.add(o);
      parts.push(o);
    };
    const leg = (p: THREE.Object3D) => {
      const l = box(0.34, 0.85, 0.36, c.pants);
      l.position.y = -0.42;
      add(p, l);
      const shoe = box(0.38, 0.18, 0.5, c.shoes);
      shoe.position.set(0, -0.86, 0.06);
      add(p, shoe);
    };
    leg(legL);
    leg(legR);
    const torso = box(0.95, 0.95, 0.5, c.shirt);
    torso.position.y = 1.38;
    add(body, torso);
    const arm = (p: THREE.Object3D) => {
      const a = box(0.26, 0.78, 0.3, c.shirt);
      a.position.y = -0.36;
      add(p, a);
      const hand = sphere(0.15, c.skin);
      hand.position.y = -0.8;
      add(p, hand);
    };
    arm(armL);
    arm(armR);
    const head = sphere(0.48, c.skin);
    head.position.y = 2.32;
    add(body, head);
    // olhos
    [-0.17, 0.17].forEach((x) => {
      const e = sphere(0.07, '#111827');
      e.position.set(x, 2.36, 0.43);
      add(body, e);
    });
    const hairMat = c.hairColor;
    switch (c.hairStyle) {
      case 'curto':
      case 'raspado': {
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), mat(hairMat));
        h.position.y = 2.36;
        h.rotation.x = -0.25;
        add(body, h);
        break;
      }
      case 'cacheado': {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const s = sphere(0.22, hairMat);
          s.position.set(Math.cos(a) * 0.42, 2.62 + Math.sin(i * 1.7) * 0.06, Math.sin(a) * 0.38 - 0.05);
          add(body, s);
        }
        const top = sphere(0.36, hairMat);
        top.position.set(0, 2.78, -0.05);
        add(body, top);
        break;
      }
      case 'longo':
      case 'trancas': {
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.52, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(hairMat));
        h.position.y = 2.34;
        add(body, h);
        const back = box(0.9, 0.9, 0.2, hairMat);
        back.position.set(0, 2.0, -0.35);
        add(body, back);
        if (c.hairStyle === 'trancas')
          [-0.4, 0.4].forEach((x) => {
            const tr = cyl(0.1, 0.08, 0.9, hairMat, 8);
            tr.position.set(x, 1.85, -0.2);
            add(body, tr);
          });
        break;
      }
      case 'coque': {
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), mat(hairMat));
        h.position.y = 2.36;
        add(body, h);
        const bun = sphere(0.24, hairMat);
        bun.position.set(0, 2.95, -0.15);
        add(body, bun);
        break;
      }
    }
    if (c.accessory === 'oculos') {
      const gl = box(0.72, 0.16, 0.06, '#111827');
      gl.position.set(0, 2.37, 0.46);
      add(body, gl);
    } else if (c.accessory === 'bone') {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat('#dc2626'));
      cap.position.y = 2.42;
      add(body, cap);
      const brim = box(0.6, 0.06, 0.45, '#b91c1c');
      brim.position.set(0, 2.45, 0.5);
      add(body, brim);
    } else if (c.accessory === 'fone') {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.06, 6, 20, Math.PI), mat('#1f2937'));
      band.position.y = 2.4;
      add(body, band);
      [-0.5, 0.5].forEach((x) => {
        const cup = box(0.14, 0.3, 0.3, '#7c3aed');
        cup.position.set(x, 2.35, 0);
        add(body, cup);
      });
    } else if (c.accessory === 'coroa') {
      const cr = cyl(0.3, 0.34, 0.25, '#facc15', 8, { metalness: 0.7, roughness: 0.3 });
      cr.position.y = 2.95;
      add(body, cr);
    } else if (c.accessory === 'laco') {
      const bow = box(0.4, 0.18, 0.1, '#ec4899');
      bow.position.set(0.25, 2.8, 0.1);
      add(body, bow);
    }
  };
  build(cfg);
  // sombra fake
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.22 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  group.add(shadow);
  return { group, legL, legR, armL, armR, update: build };
}

export function animateWalk(rig: AvatarRig, t: number, moving: boolean) {
  const s = moving ? Math.sin(t * 10) * 0.7 : 0;
  rig.legL.rotation.x = s;
  rig.legR.rotation.x = -s;
  rig.armL.rotation.x = -s * 0.8;
  rig.armR.rotation.x = s * 0.8;
  rig.group.children[0].position.y = moving ? Math.abs(Math.sin(t * 10)) * 0.08 : 0;
}

export function makeTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = cyl(0.2 * scale, 0.28 * scale, 1.4 * scale, '#92400e', 8);
  trunk.position.y = 0.7 * scale;
  g.add(trunk);
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 * scale, 0), mat(Math.random() > 0.5 ? '#16a34a' : '#22c55e', { flatShading: true }));
  crown.position.y = 2 * scale;
  crown.castShadow = true;
  g.add(crown);
  return g;
}

export function makeLamp() {
  const g = new THREE.Group();
  const pole = cyl(0.07, 0.09, 3, '#334155', 8);
  pole.position.y = 1.5;
  g.add(pole);
  const lamp = sphere(0.22, '#fef3c7', { emissive: '#fde68a', emissiveIntensity: 0.9 });
  lamp.position.y = 3.1;
  g.add(lamp);
  return g;
}

export function makeBench() {
  const g = new THREE.Group();
  const seat = box(1.6, 0.12, 0.5, '#b45309');
  seat.position.y = 0.5;
  g.add(seat);
  const back = box(1.6, 0.5, 0.1, '#b45309');
  back.position.set(0, 0.8, -0.22);
  g.add(back);
  [-0.65, 0.65].forEach((x) => {
    const l = box(0.1, 0.5, 0.45, '#334155');
    l.position.set(x, 0.25, 0);
    g.add(l);
  });
  return g;
}
