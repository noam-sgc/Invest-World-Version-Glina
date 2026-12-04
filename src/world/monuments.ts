import * as THREE from 'three';

/**
 * Monumentos famosos mais fiéis ao original (estilizados, mas reconhecíveis):
 * Estátua da Liberdade (Nova York), Torre Eiffel (Paris) e Anjo da Independência (Cidade do México).
 * Origem no chão, na frente do monumento; o corpo fica atrás (z negativo).
 */
type Anim = ((t: number, dt: number) => void)[];

const M = (color: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
function add<T extends THREE.Object3D>(g: THREE.Object3D, o: T, x = 0, y = 0, z = 0): T {
  o.position.set(x, y, z);
  o.castShadow = true;
  o.receiveShadow = true;
  g.add(o);
  return o;
}
const box = (w: number, h: number, d: number, m: THREE.Material) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (rt: number, rb: number, h: number, m: THREE.Material, seg = 16) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
const ball = (r: number, m: THREE.Material, seg = 16) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), m);
/** malha "torneada" a partir de um perfil [raio, altura] */
const lathe = (pts: [number, number][], m: THREE.Material, seg = 24) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), m);
/** barra entre dois pontos */
function beam(g: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, w: number, m: THREE.Material) {
  const d = new THREE.Vector3().subVectors(b, a);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, d.length(), w), m);
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  mesh.castShadow = true;
  g.add(mesh);
  return mesh;
}

// ---------------------------------------------------------------- Estátua da Liberdade
export function makeLiberty(anim: Anim): THREE.Group {
  const g = new THREE.Group();
  const Z = -4.6;
  const stone = M('#b8b2a7', { roughness: 0.85 });
  const granite = M('#cfc6b4', { roughness: 0.8 });
  const copper = M('#6fb8a0', { roughness: 0.55, metalness: 0.25 });
  const copperDark = M('#4f9a83', { roughness: 0.6, metalness: 0.25 });
  const gold = new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 1.2, metalness: 0.6, roughness: 0.3 });
  // forte em estrela de 11 pontas (Fort Wood)
  const star = new THREE.Shape();
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? 3.6 : 5.2;
    if (i) star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const sg = new THREE.ExtrudeGeometry(star, { depth: 1.1, bevelEnabled: false });
  sg.rotateX(-Math.PI / 2);
  add(g, new THREE.Mesh(sg, stone), 0, 0, Z);
  // pedestal de granito com cornija e janelinhas (loggias)
  add(g, box(4.2, 1, 4.2, granite), 0, 1.6, Z);
  add(g, box(3.4, 4.4, 3.4, granite), 0, 4.3, Z);
  add(g, box(3.9, 0.35, 3.9, granite), 0, 6.7, Z);
  add(g, box(3.2, 0.9, 3.2, granite), 0, 7.3, Z);
  add(g, box(3.5, 0.25, 3.5, granite), 0, 7.85, Z);
  const win = M('#334155');
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const sx = Math.sin(a);
    const sz = Math.cos(a);
    for (const o of [-0.7, 0, 0.7]) {
      const w = box(0.34, 0.8, 0.06, win);
      w.rotation.y = a;
      add(g, w, sx * 1.72 + sz * o, 6.0, Z + sz * 1.72 - sx * o);
    }
    const panel = box(2.2, 2.2, 0.08, M('#c2b8a3'));
    panel.rotation.y = a;
    add(g, panel, sx * 1.72, 3.9, Z + sz * 1.72);
  }
  // estátua (corpo inteiro com manto)
  const s = new THREE.Group();
  s.position.set(0, 7.95, Z);
  s.scale.setScalar(1.3);
  g.add(s);
  // manto em forma de sino, com dobras
  add(s, lathe([[0.0, 0], [1.25, 0], [1.2, 0.5], [1.05, 1.8], [0.9, 3.1], [0.82, 4.0], [0.86, 4.6], [0.62, 5.0], [0.28, 5.2], [0, 5.25]], copper, 28));
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const f = cyl(0.07, 0.13, 3.6, copperDark, 6);
    f.rotation.z = Math.cos(a) * 0.08;
    f.rotation.x = -Math.sin(a) * 0.08;
    add(s, f, Math.cos(a) * 1.0, 1.9, Math.sin(a) * 1.0);
  }
  // faixa do manto (toga) atravessando o peito
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.12, 6, 20, Math.PI), copperDark);
  sash.rotation.set(0.2, 0, 0.9);
  add(s, sash, 0, 4.1, 0.1);
  // pescoço, cabeça e coroa de 7 raios
  add(s, cyl(0.22, 0.26, 0.45, copper, 12), 0, 5.4, 0);
  add(s, ball(0.5, copper, 18), 0, 5.95, 0.02);
  add(s, cyl(0.52, 0.55, 0.22, copperDark, 18), 0, 6.3, 0);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + ((i - 3) / 3) * 1.25;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.85, 4), copper);
    const dir = new THREE.Vector3(Math.cos(a + Math.PI / 2) * 0.9, 0.55, Math.sin(a + Math.PI / 2) * 0.9).normalize();
    ray.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    add(s, ray, dir.x * 0.75, 6.35 + dir.y * 0.4, dir.z * 0.75);
  }
  // braço direito erguido com a tocha
  const shoulderR = new THREE.Vector3(0.62, 4.75, 0);
  const hand = new THREE.Vector3(1.05, 7.7, -0.15);
  beam(s, shoulderR, hand, 0.34, copper);
  add(s, ball(0.24, copper, 12), shoulderR.x, shoulderR.y, shoulderR.z);
  add(s, cyl(0.12, 0.09, 0.9, copper, 10), hand.x, hand.y + 0.3, hand.z);
  add(s, cyl(0.38, 0.18, 0.35, copperDark, 14), hand.x, hand.y + 0.85, hand.z);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 12), gold);
  add(s, flame, hand.x, hand.y + 1.4, hand.z);
  // braço esquerdo segurando a tábua (com a data JULY IV MDCCLXXVI)
  beam(s, new THREE.Vector3(-0.62, 4.7, 0), new THREE.Vector3(-0.85, 3.6, 0.45), 0.3, copper);
  const tab = box(0.75, 1.25, 0.16, copperDark);
  tab.rotation.set(0, 0.25, 0.12);
  add(s, tab, -0.86, 3.75, 0.55);
  anim.push((t) => {
    flame.scale.set(1 + Math.sin(t * 9) * 0.08, 1 + Math.sin(t * 7) * 0.12, 1 + Math.sin(t * 9) * 0.08);
  });
  return g;
}

// ---------------------------------------------------------------- Torre Eiffel
/** textura de treliça (vigas de ferro em X), com transparência entre as barras */
export function latticeTexture(color: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!;
  x.strokeStyle = color;
  x.lineWidth = 6;
  x.strokeRect(3, 3, 58, 58);
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(0, 0); x.lineTo(64, 64);
  x.moveTo(64, 0); x.lineTo(0, 64);
  x.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeEiffel(): THREE.Group {
  const g = new THREE.Group();
  const Z = -5;
  const iron = '#6b5440';
  const solid = M(iron, { metalness: 0.55, roughness: 0.45 });
  const latMat = (rx: number, ry: number) => {
    const t = latticeTexture(iron);
    t.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({ map: t, transparent: false, alphaTest: 0.4, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.5 });
  };
  // perfil exponencial (largura de cada lado em função da altura)
  const half = (y: number) => 0.24 + 4.5 * Math.exp(-y / 4.4);
  // quatro pés curvos até a 1ª plataforma, cada um uma coluna de treliça
  const Y1 = 4.2;
  const legW = (y: number) => 1.5 - y * 0.12;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const N = 8;
      for (let i = 0; i < N; i++) {
        const y0 = (i / N) * (Y1 + 1.6);
        const y1 = ((i + 1) / N) * (Y1 + 1.6);
        const c0 = half(y0) - legW(y0) / 2;
        const c1 = half(y1) - legW(y1) / 2;
        const a = new THREE.Vector3(sx * c0, y0, Z + sz * c0);
        const b = new THREE.Vector3(sx * c1, y1, Z + sz * c1);
        const d = new THREE.Vector3().subVectors(b, a);
        const w = (legW(y0) + legW(y1)) / 2;
        const seg = new THREE.Mesh(new THREE.BoxGeometry(w, d.length(), w), latMat(1, 1.4));
        seg.position.copy(a).addScaledVector(d, 0.5);
        seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
        seg.castShadow = true;
        g.add(seg);
      }
      // sapata de pedra
      add(g, box(1.8, 0.4, 1.8, M('#a8a29e')), sx * (half(0) - 0.75), 0.2, Z + sz * (half(0) - 0.75));
    }
  // arcos decorativos entre os pés (em cada face)
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const arc = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.16, 6, 28, Math.PI), solid);
    arc.rotation.y = a;
    const r = half(1.6) - 0.5;
    add(g, arc, Math.sin(a) * r, 1.55, Z + Math.cos(a) * r);
  }
  // corpo central em treliça (tronco de pirâmide em várias seções)
  const sections: [number, number][] = [[Y1, 6.4], [6.4, 8.6], [8.6, 11.5], [11.5, 14.5], [14.5, 17.2]];
  for (const [y0, y1] of sections) {
    const r0 = half(y0) * Math.SQRT2;
    const r1 = half(y1) * Math.SQRT2;
    const geo = new THREE.CylinderGeometry(r1, r0, y1 - y0, 4, 1, true);
    geo.rotateY(Math.PI / 4);
    const m = new THREE.Mesh(geo, latMat(Math.max(1, Math.round(r0 * 1.6)), Math.max(1, Math.round((y1 - y0) * 0.9))));
    m.castShadow = true;
    add(g, m, 0, (y0 + y1) / 2, Z);
  }
  // núcleo escuro (para não ficar "vazado" demais de longe)
  const core = new THREE.CylinderGeometry(half(17) * 0.9, half(Y1) * 0.55, 17.2 - Y1, 4, 1);
  core.rotateY(Math.PI / 4);
  add(g, new THREE.Mesh(core, M('#3f3226', { metalness: 0.4 })), 0, (Y1 + 17.2) / 2, Z);
  // plataformas com grade (1ª, 2ª e a de cima)
  const deck = (y: number, w: number, h: number) => {
    add(g, box(w, h, w, solid), 0, y, Z);
    add(g, box(w + 0.25, 0.08, w + 0.25, M('#a16207', { metalness: 0.6 })), 0, y + h / 2 + 0.25, Z);
    for (const sx of [-1, 1]) {
      add(g, box(0.06, 0.5, w + 0.2, solid), sx * (w / 2 + 0.1), y + h / 2 + 0.25, Z);
      add(g, box(w + 0.2, 0.5, 0.06, solid), 0, y + h / 2 + 0.25, Z + sx * (w / 2 + 0.1));
    }
  };
  deck(Y1, half(Y1) * 2 + 0.6, 0.55);
  deck(8.6, half(8.6) * 2 + 0.5, 0.4);
  // topo: cabine, lanterna e antena
  add(g, box(0.9, 0.7, 0.9, solid), 0, 17.5, Z);
  add(g, cyl(0.3, 0.42, 0.6, M('#fde68a', { emissive: '#fbbf24', emissiveIntensity: 0.8 }), 8), 0, 18.15, Z);
  add(g, cyl(0.04, 0.09, 2.6, solid, 6), 0, 19.7, Z);
  // bilheteria na frente
  add(g, box(1.4, 1.2, 0.7, M('#1e3a5f')), 2.6, 0.6, -1.6);
  add(g, box(1.6, 0.2, 0.9, M('#a16207')), 2.6, 1.3, -1.6);
  return g;
}

// ---------------------------------------------------------------- Anjo da Independência
/** Coluna da Independência (Cidade do México): base com esculturas, coluna coríntia com anéis e o anjo dourado no topo. */
export function makeAngel(anim: Anim): THREE.Group {
  const g = new THREE.Group();
  const stone = M('#e7dcc6', { roughness: 0.8 });
  const stone2 = M('#d6c7a8', { roughness: 0.85 });
  const bronze = M('#5b4a32', { metalness: 0.6, roughness: 0.45 });
  const gold = new THREE.MeshStandardMaterial({ color: '#f2b632', emissive: '#b7791f', emissiveIntensity: 0.35, metalness: 0.85, roughness: 0.25 });
  // base escalonada sobre a fonte
  add(g, box(4.2, 0.5, 4.2, stone2), 0, 0.95, 0);
  add(g, box(3.4, 1.6, 3.4, stone), 0, 1.95, 0);
  add(g, box(3.7, 0.25, 3.7, stone2), 0, 2.85, 0);
  add(g, box(2.4, 1.1, 2.4, stone), 0, 3.5, 0);
  add(g, box(2.6, 0.2, 2.6, stone2), 0, 4.1, 0);
  // esculturas de bronze nos 4 cantos (heróis sentados) e o leão guiado por uma criança na frente
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const fig = new THREE.Group();
      add(fig, box(0.55, 0.45, 0.6, bronze), 0, 0.22, 0);
      add(fig, cyl(0.2, 0.26, 0.6, bronze, 8), 0, 0.72, -0.05);
      add(fig, ball(0.15, bronze, 10), 0, 1.12, -0.05);
      fig.rotation.y = Math.atan2(sx, sz);
      add(g, fig, sx * 1.95, 1.2, sz * 1.95);
    }
  for (const z of [1.85, -1.85]) {
    const lion = new THREE.Group();
    add(lion, box(1.1, 0.5, 0.5, bronze), 0, 0.4, 0);
    add(lion, ball(0.32, bronze, 10), 0.6, 0.75, 0);
    add(lion, cyl(0.12, 0.14, 0.7, bronze, 8), -0.4, 0.95, 0);
    add(lion, ball(0.12, bronze, 8), -0.4, 1.4, 0);
    add(g, lion, 0, 1.2, z);
  }
  // inscrição dourada "LA NACIÓN A LOS HÉROES DE LA INDEPENDENCIA"
  add(g, box(2.2, 0.22, 0.04, gold), 0, 2.3, 1.72);
  add(g, box(2.2, 0.22, 0.04, gold), 0, 2.3, -1.72);
  // coluna coríntia com anéis de louros dourados
  const H0 = 4.2;
  const HC = 10.5;
  add(g, cyl(0.62, 0.7, 0.45, stone2, 24), 0, H0 + 0.22, 0);
  add(g, cyl(0.48, 0.56, HC, stone, 24), 0, H0 + 0.45 + HC / 2, 0);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    add(g, cyl(0.04, 0.04, HC - 0.4, stone2, 4), Math.cos(a) * 0.52, H0 + 0.45 + HC / 2, Math.sin(a) * 0.52);
  }
  for (const f of [0.18, 0.42, 0.66]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.58 - f * 0.08, 0.09, 6, 24), gold);
    ring.rotation.x = Math.PI / 2;
    add(g, ring, 0, H0 + 0.45 + HC * f, 0);
  }
  // capitel dourado e plataforma
  const capY = H0 + 0.45 + HC;
  add(g, cyl(0.85, 0.5, 0.75, gold, 16), 0, capY + 0.37, 0);
  add(g, box(1.6, 0.25, 1.6, stone2), 0, capY + 0.85, 0);
  add(g, cyl(0.42, 0.5, 0.4, gold, 16), 0, capY + 1.18, 0);
  // o anjo (Vitória alada) dourado
  const angel = new THREE.Group();
  angel.position.set(0, capY + 1.38, 0);
  g.add(angel);
  add(angel, lathe([[0, 0], [0.36, 0], [0.42, 0.3], [0.34, 1.0], [0.3, 1.5], [0.36, 1.85], [0.22, 2.05], [0, 2.1]], gold, 18));
  add(angel, ball(0.22, gold, 14), 0, 2.32, 0.02);
  // asas abertas para trás e para cima
  const wing = new THREE.Shape();
  wing.moveTo(0, 0);
  wing.bezierCurveTo(0.6, 0.5, 1.4, 1.4, 1.5, 2.4);
  wing.bezierCurveTo(1.1, 2.0, 0.9, 1.4, 0.65, 1.2);
  wing.bezierCurveTo(0.8, 0.9, 0.5, 0.5, 0, 0.3);
  const wg = new THREE.ExtrudeGeometry(wing, { depth: 0.06, bevelEnabled: false });
  for (const sx of [-1, 1]) {
    const w = new THREE.Mesh(wg, gold);
    w.scale.set(sx, 1, 1);
    w.rotation.y = sx * 0.55;
    add(angel, w, sx * 0.12, 1.55, -0.2);
  }
  // braço direito erguido com a coroa de louros; esquerdo baixo com a corrente partida
  beam(angel, new THREE.Vector3(0.28, 1.85, 0), new THREE.Vector3(0.55, 3.1, 0.1), 0.14, gold);
  const laurel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 16), gold);
  add(angel, laurel, 0.58, 3.35, 0.1);
  beam(angel, new THREE.Vector3(-0.28, 1.85, 0), new THREE.Vector3(-0.62, 1.1, 0.25), 0.13, gold);
  add(angel, new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.025, 4, 10), gold), -0.66, 0.95, 0.28);
  anim.push((t) => {
    angel.rotation.y = Math.sin(t * 0.25) * 0.06;
  });
  return g;
}
