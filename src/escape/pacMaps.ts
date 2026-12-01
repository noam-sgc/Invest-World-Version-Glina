/** Labirintos do Pac-Man dos Impostos: gerados com sementes fixas (sempre conectados), cada nível maior que o anterior. */
export interface PacLevel { rows: string[]; start: [number, number]; home: [number, number]; ghosts: number; chase: number; need: number; name: string }

function rng(seed: number) {
  let a = seed >>> 0;
  return () => ((a = (Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function connected(g: string[][], w: number, h: number) {
  let total = 0;
  let sx = -1, sy = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g[y][x] !== '#') { total++; if (sx < 0) { sx = x; sy = y; } }
  const seen = new Set<number>([sy * w + sx]);
  const q: [number, number][] = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h || g[ny][nx] === '#' || seen.has(ny * w + nx)) continue;
      seen.add(ny * w + nx);
      q.push([nx, ny]);
    }
  }
  return seen.size === total;
}

function genLevel(w: number, h: number, seed: number, qCount: number, ghosts: number, chase: number, need: number, name: string): PacLevel {
  const r = rng(seed);
  const g: string[][] = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.')));
  for (let y = 2; y <= h - 3; y += 2) for (let x = 2; x <= w - 3; x += 2) g[y][x] = '#';
  for (let y = 1; y <= h - 2; y++) for (let x = 1; x <= w - 2; x++) {
    const ev = (x % 2 === 0 ? 1 : 0) + (y % 2 === 0 ? 1 : 0);
    if (ev !== 1 || g[y][x] === '#') continue;
    if (r() < 0.42) { g[y][x] = '#'; if (!connected(g, w, h)) g[y][x] = '.'; }
  }
  const home: [number, number] = [w >> 1, h >> 1];
  g[home[1]][home[0]] = '.';
  let start: [number, number] = [w >> 1, h - 2];
  g[start[1]][start[0]] = '.';
  // garante conexão do início e da casa dos fantasmas
  while (!connected(g, w, h)) { const x = 1 + Math.floor(r() * (w - 2)); const y = 1 + Math.floor(r() * (h - 2)); g[y][x] = '.'; }
  start = [start[0], start[1]];
  const open: [number, number][] = [];
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (g[y][x] === '.') open.push([x, y]);
  const near = (tx: number, ty: number) => open.slice().sort((a, b) => Math.hypot(a[0] - tx, a[1] - ty) - Math.hypot(b[0] - tx, b[1] - ty))[0];
  for (const [tx, ty] of [[1, 1], [w - 2, 1], [1, h - 2], [w - 2, h - 2]]) { const c = near(tx, ty); if (!(c[0] === start[0] && c[1] === start[1])) g[c[1]][c[0]] = 'o'; }
  const cand = open.filter(([x, y]) => g[y][x] === '.' && Math.hypot(x - start[0], y - start[1]) > 5 && !(x === home[0] && y === home[1]));
  for (let i = 0; i < qCount && cand.length; i++) { const k = Math.floor(r() * cand.length); const [x, y] = cand.splice(k, 1)[0]; g[y][x] = 'q'; }
  return { rows: g.map((row) => row.join('')), start, home, ghosts, chase, need, name };
}

export const PAC_LEVELS: PacLevel[] = [
  genLevel(15, 11, 11, 3, 3, 0.35, 0.7, 'Nível 1 · Praça dos Tributos'),
  genLevel(19, 13, 29, 4, 4, 0.5, 0.75, 'Nível 2 · Avenida da Fiscalização'),
  genLevel(23, 15, 47, 5, 5, 0.65, 0.8, 'Nível 3 · Labirinto da Receita'),
];
