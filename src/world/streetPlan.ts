/**
 * Desenho (só a geometria) das cidades que, em vez de praça redonda, têm os prédios numa rua:
 *  - 'bund'      Xangai: avenida reta à beira do rio, prédios dos dois lados (como o Bund)
 *  - 'cross'     Joanesburgo: cruzamento de duas ruas, prédios nas esquinas
 *  - 'crescent'  Londres: rua em curva (como a Regent Street)
 *  - 'ell'       São Paulo: avenida em L, com a Ponte Estaiada sobre o rio Pinheiros no miolo do L
 * Não depende do Three.js: é usado também pelo mapa da cidade.
 */
export type StreetKind = 'bund' | 'cross' | 'crescent' | 'ell';
export type P2 = [number, number];
export interface StreetDoor { x: number; z: number; dx: number; dz: number }
export interface StreetPlan {
  kind: StreetKind;
  /** eixos das ruas (polilinhas); cada trecho ganha asfalto, calçadas e postes */
  lines: P2[][];
  /** linhas por onde os carros passam (de ponta a ponta) */
  carLines: P2[][];
  /** cruzamento no centro (asfalto quadrado) */
  crossing: boolean;
  doors: Record<string, StreetDoor>;
  spawn: { x: number; z: number; rot: number };
  bounds: [number, number, number, number]; // minX, maxX, minZ, maxZ
}

export const ROAD_HALF = 4; // metade da largura do asfalto
export const WALK_EDGE = 8; // fim da calçada (a partir do eixo)
const DOOR_OFF = 9; // fachada dos prédios (a partir do eixo)
const ORDER = ['empresarial', 'digital', 'conectada', 'global', 'biblioteca', 'financeiro'];

/** Comprimento de uma polilinha. */
export function lineLength(pts: P2[]): number {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}
/** Ponto e direção a uma distância s do início da polilinha. */
export function pointAt(pts: P2[], s: number): { x: number; z: number; tx: number; tz: number } {
  let left = Math.max(0, s);
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1];
    const [bx, bz] = pts[i];
    const seg = Math.hypot(bx - ax, bz - az);
    if (left <= seg || i === pts.length - 1) {
      const k = seg ? Math.min(1, left / seg) : 0;
      return { x: ax + (bx - ax) * k, z: az + (bz - az) * k, tx: (bx - ax) / (seg || 1), tz: (bz - az) / (seg || 1) };
    }
    left -= seg;
  }
  return { x: pts[0][0], z: pts[0][1], tx: 1, tz: 0 };
}
/** Prédio ao lado da rua: distância t (0..1) ao longo do eixo e lado (+1 = à esquerda de quem anda no sentido da linha). */
function beside(pts: P2[], t: number, side: 1 | -1): StreetDoor {
  const p = pointAt(pts, lineLength(pts) * t);
  const nx = -p.tz, nz = p.tx; // normal à esquerda
  return { x: p.x + nx * side * DOOR_OFF, z: p.z + nz * side * DOOR_OFF, dx: -nx * side, dz: -nz * side };
}
function besideAt(pts: P2[], s: number, side: 1 | -1): StreetDoor {
  return beside(pts, s / lineLength(pts), side);
}
const arc = (cx: number, cz: number, r: number, a0: number, a1: number, n: number): P2[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.sin(a) * r, cz - Math.cos(a) * r] as P2; });

function bbox(lines: P2[][], doors: StreetDoor[]): [number, number, number, number] {
  let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
  const add = (x: number, z: number) => { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, z); d = Math.max(d, z); };
  lines.flat().forEach(([x, z]) => add(x, z));
  doors.forEach((o) => add(o.x - o.dx * 12, o.z - o.dz * 12));
  return [a - 4, b + 4, c - 4, d + 4];
}

export function streetPlan(kind: StreetKind): StreetPlan {
  let lines: P2[][], carLines: P2[][], list: StreetDoor[], spawn: StreetPlan['spawn'], crossing = false;
  if (kind === 'bund') {
    const L: P2[] = [[-60, 0], [60, 0]];
    lines = [L];
    carLines = [L];
    const at = (x: number) => (x + 60) / 120;
    list = [beside(L, at(-45), 1), beside(L, at(-27), -1), beside(L, at(-9), 1), beside(L, at(9), -1), beside(L, at(27), 1), beside(L, at(45), -1)];
    spawn = { x: -54, z: 5.5, rot: Math.PI / 2 };
  } else if (kind === 'cross') {
    lines = [[[8, 0], [58, 0]], [[-8, 0], [-58, 0]], [[0, -8], [0, -58]], [[0, 8], [0, 58]]];
    carLines = [[[-58, 0], [58, 0]], [[0, -58], [0, 58]]];
    crossing = true;
    const D = (x: number, z: number, dx: number, dz: number): StreetDoor => ({ x, z, dx, dz });
    list = [D(-26, -DOOR_OFF, 0, 1), D(DOOR_OFF, -26, -1, 0), D(26, -DOOR_OFF, 0, 1), D(26, DOOR_OFF, 0, -1), D(-DOOR_OFF, 26, 1, 0), D(-26, DOOR_OFF, 0, -1)];
    spawn = { x: -6, z: 6, rot: Math.PI };
  } else if (kind === 'ell') {
    // avenida em L: segue para leste, faz a curva e sobe para o norte
    const R = 12;
    const curve: P2[] = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * (Math.PI / 2); return [-R + Math.sin(a) * R, -R + Math.cos(a) * R] as P2; });
    const L: P2[] = [[-58, 0], ...curve, [0, -58]];
    lines = [L];
    carLines = [L];
    // todos do lado de dentro do L (o lado que a câmera vê de frente)
    list = [6, 22, 38, 78, 93, 106].map((s) => besideAt(L, s, -1));
    spawn = { x: -54, z: 5.5, rot: Math.PI / 2 };
  } else {
    const A = arc(0, 70, 70, -0.85, 0.85, 48);
    lines = [A];
    carLines = [A];
    const at = (a: number) => (a + 0.85) / 1.7;
    list = [beside(A, at(-0.62), -1), beside(A, at(-0.38), 1), beside(A, at(-0.13), -1), beside(A, at(0.13), 1), beside(A, at(0.38), -1), beside(A, at(0.62), 1)];
    const p = pointAt(A, lineLength(A) * at(-0.75));
    spawn = { x: p.x + p.tz * 5.5, z: p.z - p.tx * 5.5, rot: Math.atan2(p.tx, p.tz) };
  }
  const doors: Record<string, StreetDoor> = {};
  ORDER.forEach((id, i) => (doors[id] = list[i]));
  const bounds = bbox(lines, list);
  if (kind === 'ell') bounds[2] = Math.min(bounds[2], -104); // inclui o rio e a Ponte Estaiada
  return { kind, lines, carLines, crossing, doors, spawn, bounds };
}
