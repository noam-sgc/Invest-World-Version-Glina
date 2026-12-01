import * as THREE from 'three';
import type { CityTheme } from '../data/countries';
import { PLACE_MAP } from '../data/lessons';
import { STOREFRONTS, type Storefront } from '../data/storefronts';
import type { PlaceId } from '../types';
import { cylM, facade, glass, holoSign, makeBuilding, makeLabel, makeLamp, makeTree, mat, metal, neon, rbox, sph } from './builders';
import { makeGate, styleBuilding } from './styles';
import { buildEscapeStreet, ESCAPE_F1 } from './escapeStreet';
import { LOTS, RUA_NOVA_F, TRAVESSA_L, type Lot } from '../data/lots';

/**
 * Bairro "Cidade do Dinheiro": arco de entrada, Avenida principal com as empresas da Bolsa,
 * Rua do Bairro com pequenos negócios, casas e a casa do jogador, e uma praça com
 * Mercado, Shopping e Restaurante. Coordenadas locais: f = distância a partir do arco
 * (para fora da cidade), l = lateral.
 */

export interface DistrictCollider {
  pos: THREE.Vector2;
  rot: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface ShopSpot {
  id: string; // id da fachada ou 'mycompany'
  x: number;
  z: number;
  name: string;
}

export interface PlayerCompanyInfo {
  id: string;
  name: string;
  color: string;
  zone: 'avenida' | 'shopping' | 'bairro';
  /** construída num terreno do jogador */
  lotId?: string;
}

export interface DistrictResult {
  archFront: THREE.Vector3;
  doors: { id: PlaceId; x: number; z: number; dx: number; dz: number }[];
  shops: ShopSpot[];
  colliders: DistrictCollider[];
  clickables: THREE.Object3D[];
  animators: ((t: number, dt: number) => void)[];
  labels: [string, THREE.Sprite][];
  /** pontos de caminhada para os moradores (grafo) */
  nodes: THREE.Vector2[];
  edges: [number, number][];
  stops: number[];
  entryNode: number; // nó logo depois do arco (liga ao anel da praça central)
  /** testa se um ponto (x, z) está dentro da área do bairro */
  inside: (x: number, z: number) => boolean;
}

export const AVENUE_END = 46;
export const STREET_F = 51;
export const PLAZA_F = 70;

export function buildDistrict(scene: THREE.Scene, archPos: [number, number], color: string, theme: CityTheme, pavingTexture: (c: string) => THREE.Texture, allCompanies: PlayerCompanyInfo[], ownedLots: string[] = []): DistrictResult {
  const companies = allCompanies.filter((c) => !c.lotId);
  const onLots = new Map(allCompanies.filter((c) => c.lotId).map((c) => [c.lotId!, c]));
  const [ax, az] = archPos;
  const len = Math.hypot(ax, az);
  const ux = ax / len; // para fora
  const uz = az / len;
  const px = -uz; // lateral
  const pz = ux;
  const P = (f: number, l: number) => new THREE.Vector2(ax + ux * f + px * l, az + uz * f + pz * l);
  /** rotação para que o +z local aponte na direção (dx, dz) */
  const face = (dx: number, dz: number) => Math.atan2(dx, dz);

  const res: DistrictResult = {
    archFront: new THREE.Vector3(ax - ux * 2, 0, az - uz * 2),
    doors: [],
    shops: [],
    colliders: [],
    clickables: [],
    animators: [],
    labels: [],
    nodes: [],
    edges: [],
    stops: [],
    entryNode: 0,
    inside: (x, z) => {
      const rx = x - ax;
      const rz = z - az;
      const f = rx * ux + rz * uz;
      const l = rx * px + rz * pz;
      return f > -3 && f < ESCAPE_F1 + 10 && Math.abs(l) < 52;
    },
  };

  const groundPlane = (f0: number, f1: number, l0: number, l1: number, m: THREE.Material, y: number) => {
    const w = l1 - l0;
    const d = f1 - f0;
    const c = P((f0 + f1) / 2, (l0 + l1) / 2);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = Math.atan2(-ux, -uz);
    mesh.position.set(c.x, y, c.y);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };

  // ---------- arco ----------
  const { group: arch, animate: archAnim } = makeGate(theme.style, color);
  arch.position.set(ax, 0, az);
  arch.rotation.y = face(-ux, -uz);
  arch.traverse((o) => (o.userData.env = 'arco'));
  scene.add(arch);
  if (archAnim) res.animators.push(archAnim);
  [-4.2, 4.2].forEach((o) => {
    const q = P(0, o);
    res.colliders.push({ pos: q, rot: 0, minX: -1, maxX: 1, minZ: -1, maxZ: 1 });
  });
  const archLabel = makeLabel('Cidade do Dinheiro', { bg: '#ffffff', border: color, sub: 'Avenida · Rua do Bairro · Mercado · Shopping · Restaurante' });
  archLabel.position.set(ax, 13.5, az);
  scene.add(archLabel);
  res.labels.push(['cidade', archLabel]);

  // ---------- avenida principal ----------
  const asphalt = new THREE.MeshStandardMaterial({ color: '#3f4a5c', roughness: 0.6 });
  const sidewalk = new THREE.MeshStandardMaterial({ map: pavingTexture(theme.plaza), roughness: 0.7 });
  groundPlane(1, AVENUE_END + 1, -5.2, 5.2, sidewalk, 0.025);
  groundPlane(1, AVENUE_END + 1, -3.2, 3.2, asphalt, 0.03);
  for (let f = 3; f < AVENUE_END; f += 3) groundPlane(f, f + 1.4, -0.12, 0.12, new THREE.MeshBasicMaterial({ color: '#facc15' }), 0.035);
  const aveSign = holoSign('AVENIDA DO DINHEIRO', '#1e3a8a', 5, 0.8);
  const sp = P(2.5, 5.6);
  aveSign.position.set(sp.x, 3.2, sp.y);
  aveSign.rotation.y = face(-ux, -uz);
  scene.add(aveSign);
  const pole1 = cylM(0.06, 0.06, 3, metal(), 8);
  pole1.position.set(sp.x, 1.5, sp.y);
  scene.add(pole1);

  // fachadas: 8 de cada lado
  const avenueList: (Storefront | PlayerCompanyInfo)[] = STOREFRONTS.filter((s) => s.zone === 'avenida');
  // suas empresas sempre ganham uma vaga; as fachadas que sobrarem vão para a Rua do Bairro
  companies.filter((c) => c.zone === 'avenida').forEach((c, i) => avenueList.splice(Math.min(3 + i * 3, avenueList.length), 0, c));
  const avenueOverflow = avenueList.splice(16);
  const slotsF = [5, 10.5, 16, 21.5, 27, 32.5, 38, 43.5];
  let k = 0;
  for (const f of slotsF) {
    for (const side of [-1, 1]) {
      const sf = avenueList[k++];
      if (!sf) continue;
      const c = P(f, side * 9.2);
      placeStorefront(sf, c, face(-px * side, -pz * side));
    }
  }
  // postes e árvores da avenida
  for (let f = 4; f < AVENUE_END; f += 8) {
    for (const side of [-1, 1]) {
      const q = P(f + 2.5, side * 4.6);
      const lamp = makeLamp();
      lamp.position.set(q.x, 0, q.y);
      scene.add(lamp);
    }
  }

  // ---------- Rua do Bairro (rua transversal) ----------
  groundPlane(STREET_F - 3.4, STREET_F + 3.4, -TRAVESSA_L - 3.4, TRAVESSA_L + 3.4, sidewalk, 0.026);
  groundPlane(STREET_F - 2.2, STREET_F + 2.2, -TRAVESSA_L - 2.2, TRAVESSA_L + 2.2, asphalt, 0.031);
  const streetSign = holoSign('RUA DO BAIRRO', '#15803d', 4, 0.75);
  const ssp = P(STREET_F - 3.8, 5.8);
  streetSign.position.set(ssp.x, 3, ssp.y);
  streetSign.rotation.y = face(-ux, -uz);
  scene.add(streetSign);
  const pole2 = cylM(0.06, 0.06, 3, metal(), 8);
  pole2.position.set(ssp.x, 1.5, ssp.y);
  scene.add(pole2);
  // caminho até a praça
  groundPlane(STREET_F + 3, PLAZA_F - 6, -2.4, 2.4, sidewalk, 0.027);

  const bairroShops: (Storefront | PlayerCompanyInfo | 'casa' | 'house')[] = STOREFRONTS.filter((s) => s.zone === 'bairro');
  companies.filter((c) => c.zone === 'bairro').forEach((c) => bairroShops.push(c));
  avenueOverflow.forEach((x) => bairroShops.push(x));
  // lado de cá (frente para +f) e lado de lá (frente para -f)
  const near = [-16, 16, -22.5, 22.5, -29, 29];
  const far = [-9, 9, -15.5, 15.5, -22, 22, -28.5, 28.5];
  const slots: { l: number; side: -1 | 1 }[] = [...far.map((l) => ({ l, side: 1 as const })), ...near.map((l) => ({ l, side: -1 as const }))];
  const order: (Storefront | PlayerCompanyInfo | 'casa' | 'house')[] = [];
  // casa do jogador em destaque logo à direita da avenida, do lado de lá
  order.push(bairroShops[0] ?? 'house', 'casa');
  bairroShops.slice(1).forEach((b) => order.push(b));
  while (order.length < slots.length) order.push('house');
  const houseColors = ['#fca5a5', '#fde68a', '#bbf7d0', '#bfdbfe', '#ddd6fe', '#fbcfe8', '#fed7aa', '#a5f3fc'];
  slots.forEach((s, i) => {
    const what = order[i];
    const f = STREET_F + s.side * 4.8;
    const c = P(f, s.l);
    const rot = face(-ux * s.side, -uz * s.side); // frente virada para a rua
    if (what === 'house' || what === 'casa') {
      const mine = what === 'casa';
      const g = makeHouse(mine ? '#fef3c7' : houseColors[i % houseColors.length], mine, theme.style === 'zen' ? '#334155' : theme.style === 'praia' ? '#0891b2' : '#b91c1c');
      g.position.set(c.x, 0, c.y);
      g.rotation.y = rot;
      scene.add(g);
      res.colliders.push({ pos: c.clone(), rot, minX: -3, maxX: 3, minZ: -5.4, maxZ: -0.2 });
      if (mine) {
        g.traverse((o) => (o.userData.env = 'casa'));
        res.clickables.push(g);
        const dxx = -ux * s.side;
        const dzz = -uz * s.side;
        res.doors.push({ id: 'casa', x: c.x + dxx * 1.2, z: c.y + dzz * 1.2, dx: dxx, dz: dzz });
        const lb = makeLabel('Minha Casa', { bg: '#ffffff', border: '#f59e0b', size: 0.85, sub: 'seu quarto' });
        lb.position.set(c.x, 7.2, c.y);
        scene.add(lb);
        res.labels.push(['casa', lb]);
      }
    } else {
      placeStorefront(what, c, rot, true);
    }
  });
  // árvores e postes da rua do bairro
  for (let l = -31; l <= 31; l += 10) {
    if (Math.abs(l) < 6) continue;
    const q = P(STREET_F - 3.1, l + 3);
    const t = makeTree(0.7, theme.trees);
    t.position.set(q.x, 0, q.y);
    scene.add(t);
  }

  // ---------- praça do Mercado, Shopping e Restaurante ----------
  const cp = P(PLAZA_F, 0);
  const pl2 = new THREE.Mesh(new THREE.CircleGeometry(7.5, 48), new THREE.MeshStandardMaterial({ map: pavingTexture(theme.plaza), roughness: 0.7 }));
  pl2.rotation.x = -Math.PI / 2;
  pl2.position.set(cp.x, 0.03, cp.y);
  pl2.receiveShadow = true;
  scene.add(pl2);
  const fountain = cylM(1.4, 1.6, 0.6, facade('#e2e8f0'), 32);
  fountain.position.set(cp.x, 0.3, cp.y);
  scene.add(fountain);
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 32), metal('#facc15'));
  coin.rotation.x = Math.PI / 2;
  coin.position.set(cp.x, 1.6, cp.y);
  scene.add(coin);
  res.animators.push((t) => (coin.rotation.z = t * 1.2));
  res.colliders.push({ pos: cp.clone(), rot: 0, minX: -1.4, maxX: 1.4, minZ: -1.4, maxZ: 1.4 });
  const places: [PlaceId, number, number][] = [
    ['mercado', 72, 8.6],
    ['shopping', 0, 8.4],
    ['restaurante', -72, 8.6],
    ['cotasmkt', -144, 8.6],
  ];
  for (const [pid, angDeg, dist] of places) {
    const a = (angDeg * Math.PI) / 180;
    const vx = ux * Math.cos(a) - uz * Math.sin(a);
    const vz = ux * Math.sin(a) + uz * Math.cos(a);
    const bx = cp.x + vx * dist;
    const bz = cp.y + vz * dist;
    const def = PLACE_MAP[pid];
    const { group, animate } = makeBuilding(pid, def.color);
    styleBuilding(group, pid, theme.style, res.animators);
    if (pid === 'shopping') group.scale.setScalar(1.25);
    group.position.set(bx, 0, bz);
    group.rotation.y = face(-vx, -vz);
    group.traverse((o) => (o.userData.env = pid));
    scene.add(group);
    res.clickables.push(group);
    if (animate) res.animators.push(animate);
    const sc = pid === 'shopping' ? 1.25 : 1;
    res.colliders.push({ pos: new THREE.Vector2(bx, bz), rot: group.rotation.y, minX: -5 * sc, maxX: 5 * sc, minZ: -8 * sc, maxZ: -0.15 });
    res.doors.push({ id: pid, x: bx - vx * 1.5, z: bz - vz * 1.5, dx: -vx, dz: -vz });
    const lb = makeLabel(def.name, { bg: '#ffffff', border: def.color, size: 0.85, sub: pid === 'shopping' ? 'lojas de marcas' : undefined });
    lb.position.set(bx + vx * 2, pid === 'shopping' ? 11.5 : 7.4, bz + vz * 2);
    scene.add(lb);
    res.labels.push([pid, lb]);
  }

  // ---------- Rua Nova e Travessas: ruas novas com lotes vazios ----------
  groundPlane(RUA_NOVA_F - 3.4, RUA_NOVA_F + 3.4, -TRAVESSA_L - 3.4, TRAVESSA_L + 3.4, sidewalk, 0.026);
  groundPlane(RUA_NOVA_F - 2.2, RUA_NOVA_F + 2.2, -TRAVESSA_L - 2.2, TRAVESSA_L + 2.2, asphalt, 0.031);
  for (const side of [-1, 1]) {
    groundPlane(STREET_F, RUA_NOVA_F, side * TRAVESSA_L - 3.4, side * TRAVESSA_L + 3.4, sidewalk, 0.025);
    groundPlane(STREET_F, RUA_NOVA_F, side * TRAVESSA_L - 2.2, side * TRAVESSA_L + 2.2, asphalt, 0.03);
  }
  const signs: [string, number, number][] = [['RUA NOVA', RUA_NOVA_F - 3.8, 5.8], ['TRAVESSA LESTE', 64, TRAVESSA_L - 3.8], ['TRAVESSA OESTE', 64, -TRAVESSA_L + 3.8]];
  for (const [txt, f, l] of signs) {
    const sg = holoSign(txt, '#15803d', 4, 0.75);
    const q = P(f, l);
    sg.position.set(q.x, 3, q.y);
    sg.rotation.y = face(-ux, -uz);
    scene.add(sg);
  }
  for (const lot of LOTS) {
    const sgn = lot.alongL ? Math.sign(lot.l) : lot.side;
    const dx = lot.alongL ? -px * sgn : -ux * sgn;
    const dz = lot.alongL ? -pz * sgn : -uz * sgn;
    const c = P(lot.f, lot.l);
    const rot = face(dx, dz);
    const co = onLots.get(lot.id);
    if (co) {
      placeStorefront(co, c, rot, true);
      continue;
    }
    placeLot(lot, c, rot, ownedLots.includes(lot.id));
  }

  // ---------- Rua Wall Street: o Escape Room (4 prédios, um por fase) ----------
  buildEscapeStreet({ scene, P, face, u: [ux, uz], p: [px, pz], res, groundPlane, asphalt, sidewalk });

  // ---------- grafo de caminhada dos moradores ----------
  const node = (f: number, l: number, stop = false) => {
    res.nodes.push(P(f, l));
    const i = res.nodes.length - 1;
    if (stop) res.stops.push(i);
    return i;
  };
  const link = (a: number, b: number) => res.edges.push([a, b]);
  const entry = node(-1.5, 0);
  res.entryNode = entry;
  const aveNodes: number[][] = [[], []];
  [-4.3, 4.3].forEach((l, s) => {
    let prev = entry;
    for (let f = 3; f <= AVENUE_END + 1; f += 5.5) {
      const n = node(f, l, true);
      link(prev, n);
      aveNodes[s].push(n);
      prev = n;
    }
  });
  const streetNodes: number[] = [];
  for (let l = -30; l <= 30; l += 6) streetNodes.push(node(STREET_F, l, Math.abs(l) > 4));
  for (let i = 1; i < streetNodes.length; i++) link(streetNodes[i - 1], streetNodes[i]);
  const mid = streetNodes[Math.floor(streetNodes.length / 2)];
  aveNodes.forEach((arr) => link(arr[arr.length - 1], mid));
  const walk = node(STREET_F + 8, 0);
  link(mid, walk);
  // travessas e Rua Nova
  const first = streetNodes[0];
  const last = streetNodes[streetNodes.length - 1];
  const loopNodes = [node(STREET_F, -TRAVESSA_L), node(RUA_NOVA_F, -TRAVESSA_L, true), node(RUA_NOVA_F, -12, true), node(RUA_NOVA_F, 12, true), node(RUA_NOVA_F, TRAVESSA_L, true), node(STREET_F, TRAVESSA_L)];
  link(first, loopNodes[0]);
  for (let i = 1; i < loopNodes.length; i++) link(loopNodes[i - 1], loopNodes[i]);
  link(loopNodes[loopNodes.length - 1], last);
  const plazaN = node(PLAZA_F - 5, 0, true);
  link(walk, plazaN);
  [-1, 1].forEach((s) => {
    const n = node(PLAZA_F + 1, s * 6, true);
    link(plazaN, n);
  });

  function placeLot(lot: Lot, c: THREE.Vector2, rot: number, owned: boolean) {
    const g = new THREE.Group();
    const dirt = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 7.6), new THREE.MeshStandardMaterial({ color: owned ? '#a3c585' : '#c8a978', roughness: 1 }));
    dirt.rotation.x = -Math.PI / 2;
    dirt.position.set(0, 0.035, -4);
    dirt.receiveShadow = true;
    g.add(dirt);
    // cerquinha baixa nos fundos e laterais
    const post = rbox(0.14, 0.7, 0.14, facade(owned ? '#15803d' : '#92400e'), 0.03);
    for (let i = 0; i <= 6; i++) {
      for (const [x, z] of [[-3.2 + i * (6.4 / 6), -7.8], [-3.2, -0.4 - i * (7.4 / 6)], [3.2, -0.4 - i * (7.4 / 6)]] as [number, number][]) {
        const p = post.clone();
        p.position.set(x, 0.35, z);
        g.add(p);
      }
    }
    // placa
    const board = holoSign(owned ? 'SEU TERRENO' : 'LOTE À VENDA', owned ? '#15803d' : '#b45309', 2.6, 0.6);
    board.position.set(-1.8, 1.7, -0.8);
    g.add(board);
    const pole = cylM(0.05, 0.05, 1.6, metal(), 6);
    pole.position.set(-1.8, 0.8, -0.8);
    g.add(pole);
    if (!owned) {
      // monte de terra e um cone: obra possível
      const mound = sph(0.9, facade('#a16207'));
      mound.scale.set(1.4, 0.45, 1);
      mound.position.set(1.2, 0.1, -4.6);
      g.add(mound);
    }
    g.position.set(c.x, 0, c.y);
    g.rotation.y = rot;
    g.traverse((o) => (o.userData.shop = `lot:${lot.id}`));
    scene.add(g);
    res.clickables.push(g);
    const fx = Math.sin(rot);
    const fz = Math.cos(rot);
    res.shops.push({ id: `lot:${lot.id}`, x: c.x + fx * 0.8, z: c.y + fz * 0.8, name: owned ? `Seu terreno (${lot.street})` : `Lote à venda · ${lot.street}` });
  }

  function placeStorefront(sf: Storefront | PlayerCompanyInfo, c: THREE.Vector2, rot: number, small = false) {
    const mine = !('sign' in sf);
    const name = sf.name;
    const sign = mine ? sf.name.toUpperCase() : (sf as Storefront).sign;
    const col = sf.color;
    const icon = mine ? '⭐' : (sf as Storefront).icon;
    const g = makeStorefront(sign, col, icon, small ? 3.6 + (name.length % 3) * 0.4 : 5 + (name.length % 4) * 0.9, mine);
    styleBuilding(g, 'loja', theme.style, res.animators);
    g.position.set(c.x, 0, c.y);
    g.rotation.y = rot;
    const id = mine ? `my:${sf.id}` : sf.id;
    g.traverse((o) => (o.userData.shop = id));
    const spin = g.userData.spin as THREE.Object3D | undefined;
    if (spin) res.animators.push((t) => (spin.rotation.y = t * 1.5));
    scene.add(g);
    res.clickables.push(g);
    res.colliders.push({ pos: c.clone(), rot, minX: -2.6, maxX: 2.6, minZ: -5.6, maxZ: -0.2 });
    const fx = Math.sin(rot);
    const fz = Math.cos(rot);
    res.shops.push({ id, x: c.x + fx * 1.4, z: c.y + fz * 1.4, name });
    const lb = makeLabel(mine ? `⭐ ${name}` : `${icon} ${name}`, { bg: mine ? '#fef3c7' : '#ffffff', border: col, size: 0.62, sub: mine ? 'SUA EMPRESA' : undefined });
    lb.position.set(c.x + fx * 0.6, small ? 5.6 : 8.4, c.y + fz * 0.6);
    scene.add(lb);
  }

  return res;
}

/** Fachada de loja/empresa (frente em +z local). */
function makeStorefront(sign: string, color: string, icon: string, height: number, mine: boolean) {
  const g = new THREE.Group();
  const add = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => {
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  add(rbox(5, height, 5.2, facade(mine ? '#fffbeb' : '#f8fafc'), 0.35), 0, height / 2, -3);
  add(rbox(4.2, Math.min(2.4, height - 1.2), 0.12, glass('#bfdbfe'), 0.05), 0, 1.4, -0.38);
  add(rbox(5.2, 0.5, 1.4, mat(color, { roughness: 0.5 }), 0.15), 0, 2.9, -0.2);
  const s = holoSign(sign, color, 4.6, 0.75);
  add(s, 0, Math.min(height - 0.6, 3.75), -0.34);
  // emblema da empresa no topo
  const emblem = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: emojiTexture(icon), transparent: true, toneMapped: false, side: THREE.DoubleSide }));
  add(emblem, 0, height + 0.8, -3);
  if (mine) {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.5), neon('#facc15', 2.4));
    add(star, 0, height + 2, -3);
    g.userData.spin = star;
  }
  // porta
  add(rbox(1.3, 2.1, 0.15, glass('#e0f2fe'), 0.2), 0, 1.05, -0.3);
  return g;
}

const emojiCache = new Map<string, THREE.Texture>();
function emojiTexture(e: string) {
  if (!emojiCache.has(e)) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(64, 64, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '80px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(e, 64, 70);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    emojiCache.set(e, t);
  }
  return emojiCache.get(e)!;
}

/** Casa com telhado de duas águas (frente em +z local). */
function makeHouse(wall: string, mine: boolean, roof: string) {
  const g = new THREE.Group();
  const add = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => {
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  const w = mine ? 6 : 5.2;
  add(rbox(w, 3.2, 4.8, mat(wall, { roughness: 0.8 }), 0.15), 0, 1.6, -2.8);
  const r = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, w + 0.6, 3, 1), mat(roof, { roughness: 0.6 }));
  r.rotation.z = Math.PI / 2;
  r.rotation.y = 0;
  r.scale.set(1, 1, 0.55);
  add(r, 0, 3.2 + 0.7, -2.8);
  add(rbox(1.2, 2, 0.12, mat('#92400e'), 0.08), 0, 1, -0.38);
  [-1.6, 1.6].forEach((x) => {
    add(rbox(1, 0.9, 0.1, glass('#bae6fd'), 0.05), x, 1.9, -0.38);
    add(rbox(1.15, 0.1, 0.25, mat('#ffffff'), 0.03), x, 1.4, -0.3);
  });
  add(rbox(0.6, 1.4, 0.6, mat('#78716c'), 0.05), w / 2 - 1, 4.6, -3.6);
  // cerquinha e jardim
  for (let x = -w / 2; x <= w / 2; x += 0.6) if (Math.abs(x) > 0.9) add(rbox(0.08, 0.7, 0.08, mat('#ffffff'), 0.02), x, 0.35, 0.9);
  add(rbox(w, 0.06, 0.06, mat('#ffffff'), 0.02), 0, 0.55, 0.9);
  if (mine) {
    add(sph(0.35, mat('#ec4899', { roughness: 0.8 }), 10), -2.2, 0.4, 0.4);
    add(sph(0.35, mat('#facc15', { roughness: 0.8 }), 10), 2.2, 0.4, 0.4);
    const mail = add(rbox(0.4, 0.3, 0.3, mat('#2563eb'), 0.05), 1.4, 1.1, 0.8);
    add(cylM(0.04, 0.04, 1, metal(), 6), 1.4, 0.5, 0.8);
    void mail;
  }
  return g;
}
