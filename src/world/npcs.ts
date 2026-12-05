import * as THREE from 'three';
import { CITIZENS, setCitizenAvatar, type Citizen } from '../data/citizens';
import type { Look } from '../art/look';
import { animateCharacter, makeCharacter, makeLabel, type CharacterRig } from './builders';
import { translate } from '../i18n';

/**
 * Moradores que caminham por toda a cidade seguindo um grafo de caminhos
 * (praça, portas dos prédios, avenida, rua do bairro e praça do shopping),
 * param para conversar e mostram balões com dicas de educação financeira.
 */
export interface WalkGraph {
  nodes: THREE.Vector2[];
  edges: [number, number][];
  stops: number[];
}

interface Npc {
  c: Citizen;
  rig: CharacterRig;
  label: THREE.Sprite;
  bubble: THREE.Sprite | null;
  bubbleText: string;
  pos: THREE.Vector2;
  path: number[];
  node: number;
  idle: number;
  line: number;
  lineTimer: number;
}

const SPEED = 2.4;

export function createCitizens(scene: THREE.Scene, g: WalkGraph, seed = 1, lookFor?: (i: number) => Look) {
  const adj: number[][] = g.nodes.map(() => []);
  g.edges.forEach(([a, b]) => {
    adj[a].push(b);
    adj[b].push(a);
  });
  let rs = seed * 9301 + 49297;
  const rnd = () => {
    rs = (rs * 9301 + 49297) % 233280;
    return rs / 233280;
  };
  const bfs = (from: number, to: number): number[] => {
    const prev = new Map<number, number>([[from, -1]]);
    const q = [from];
    while (q.length) {
      const n = q.shift()!;
      if (n === to) break;
      for (const m of adj[n])
        if (!prev.has(m)) {
          prev.set(m, n);
          q.push(m);
        }
    }
    if (!prev.has(to)) return [];
    const path: number[] = [];
    for (let n = to; n !== from; n = prev.get(n)!) path.unshift(n);
    return path;
  };

  // nenhum morador repetido: se o visual sorteado já existe (mesmo cabelo, roupa, cores e pele), sorteia outro
  const seen = new Set<string>();
  const uniqueLook = (i: number): Look | undefined => {
    if (!lookFor) return undefined;
    let l = lookFor(i);
    for (let k = 1; k < 40; k++) {
      const sig = [l.hair, l.hairColor, l.top, l.topColor, l.bottom, l.bottomColor, l.skin, l.hat].join('|');
      const sig2 = [l.top, l.topColor, l.hair].join('|');
      if (!seen.has(sig) && !seen.has(sig2)) { seen.add(sig); seen.add(sig2); break; }
      l = lookFor(i + k * 1000);
    }
    return l;
  };
  const npcs: Npc[] = CITIZENS.map((c, i) => {
    const look = uniqueLook(i);
    const av = look ? { ...c.avatar, preset: undefined, look } : c.avatar;
    setCitizenAvatar(c.id, av);
    const rig = makeCharacter(av, 2.75);
    const start = g.stops[(i * 7) % g.stops.length];
    const pos = g.nodes[start].clone();
    rig.group.position.set(pos.x, 0, pos.y);
    rig.group.userData.citizen = c.id;
    rig.group.traverse((o) => (o.userData.citizen = c.id));
    scene.add(rig.group);
    const label = makeLabel(c.name, { bg: '#ffffff', fg: '#0f1d4a', border: '#22c55e', size: 0.5 });
    label.position.y = 3.55;
    label.visible = false;
    rig.group.add(label);
    return { c, rig, label, bubble: null, bubbleText: '', pos, path: [], node: start, idle: 1 + rnd() * 4, line: i, lineTimer: rnd() * 6 };
  });

  const setBubble = (n: Npc, text: string | null) => {
    if ((text ?? '') === n.bubbleText) return;
    if (n.bubble) {
      n.rig.group.remove(n.bubble);
      (n.bubble.material as THREE.SpriteMaterial).map?.dispose();
      n.bubble.material.dispose();
      n.bubble = null;
    }
    n.bubbleText = text ?? '';
    if (!text) return;
    // quebra em até 3 linhas curtas
    const words = text.split(' ');
    const lines: string[] = [''];
    for (const w of words) {
      if ((lines[lines.length - 1] + ' ' + w).trim().length > 30 && lines.length < 3) lines.push(w);
      else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim();
    }
    const b = makeLabel('💬 ' + lines.join('\n'), { bg: '#fffbeb', fg: '#0f172a', border: '#f59e0b', size: 0.42 });
    b.position.y = 4.1 + lines.length * 0.25;
    n.rig.group.add(b);
    n.bubble = b;
  };

  const tmp = new THREE.Vector2();
  return {
    objects: npcs.map((n) => n.rig.group),
    positions: () => npcs.map((n) => n.pos),
    positionOf: (id: string) => npcs.find((n) => n.c.id === id)?.pos ?? null,
    update(t: number, dt: number, player: THREE.Vector3, camYaw: number, talkingTo: string | null) {
      for (const n of npcs) {
        const distPlayer = Math.hypot(n.pos.x - player.x, n.pos.y - player.z);
        let moving = false;
        let sdx = 0;
        if (n.c.id === talkingTo || (distPlayer < 2.2 && n.idle > 0)) {
          // para e olha para o jogador
          n.idle = Math.max(n.idle, 1.5);
          sdx = (player.x - n.pos.x) * Math.cos(camYaw) - (player.z - n.pos.y) * Math.sin(camYaw);
          n.rig.group.rotation.y = Math.atan2(player.x - n.pos.x, player.z - n.pos.y); // (bonecos de blocos olham para o jogador)
        } else if (n.idle > 0) {
          n.idle -= dt;
        } else if (!n.path.length) {
          const dest = g.stops[Math.floor(rnd() * g.stops.length)];
          n.path = dest === n.node ? [] : bfs(n.node, dest);
          if (!n.path.length) n.idle = 2;
        } else {
          const target = g.nodes[n.path[0]];
          tmp.set(target.x - n.pos.x, target.y - n.pos.y);
          const d = tmp.length();
          const step = SPEED * dt;
          if (d <= step) {
            n.pos.copy(target);
            n.node = n.path.shift()!;
            if (!n.path.length) n.idle = 3 + rnd() * 7;
          } else {
            n.pos.x += (tmp.x / d) * step;
            n.pos.y += (tmp.y / d) * step;
            moving = true;
            sdx = (tmp.x / d) * Math.cos(camYaw) - (tmp.y / d) * Math.sin(camYaw);
            n.rig.group.rotation.y = Math.atan2(tmp.x, tmp.y);
          }
        }
        n.rig.group.position.set(n.pos.x, 0, n.pos.y);
        animateCharacter(n.rig, t + n.line, moving, sdx);
        // balão de fala: só quando parado e perto do jogador
        n.lineTimer -= dt;
        if (n.lineTimer <= 0) {
          n.lineTimer = 7 + rnd() * 4;
          n.line++;
        }
        const show = !moving && distPlayer < 16 && n.c.id !== talkingTo;
        setBubble(n, show ? translate(n.c.lines[n.line % n.c.lines.length]) : null);
        n.label.visible = false; // o nome só aparece na rua para quem é gente jogando (não para os bots)
      }
    },
    /** morador mais próximo do jogador (para conversar) */
    nearest(player: THREE.Vector3, range = 2.8) {
      let best: Npc | null = null;
      let bd = range;
      for (const n of npcs) {
        const d = Math.hypot(n.pos.x - player.x, n.pos.y - player.z);
        if (d < bd) {
          bd = d;
          best = n;
        }
      }
      return best ? { id: best.c.id, name: best.c.name, dist: bd } : null;
    },
    dispose() {
      npcs.forEach((n) => setBubble(n, null));
    },
  };
}

/** Caminhos da praça central: calçada em volta da praça, paradas na praça e nas portas dos prédios. */
export function centralGraph(doors: { id: string; x: number; z: number; dx: number; dz: number }[], ringIds: string[]): WalkGraph & { ringNode: (angle: number) => number } {
  const nodes: THREE.Vector2[] = [];
  const edges: [number, number][] = [];
  const stops: number[] = [];
  const N = 28;
  const R = 12.3;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    nodes.push(new THREE.Vector2(Math.sin(a) * R, Math.cos(a) * R));
    if (i > 0) edges.push([i - 1, i]);
  }
  edges.push([N - 1, 0]);
  const ringNode = (angle: number) => {
    const a = ((angle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.round((a / (Math.PI * 2)) * N) % N;
  };
  // bancos da praça
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    nodes.push(new THREE.Vector2(Math.sin(a) * 7.2, Math.cos(a) * 7.2));
    const k = nodes.length - 1;
    edges.push([k, ringNode(a)]);
    stops.push(k);
  }
  // portas dos prédios do anel
  for (const d of doors) {
    if (!ringIds.includes(d.id)) continue;
    nodes.push(new THREE.Vector2(d.x + d.dx * 1.6, d.z + d.dz * 1.6));
    const k = nodes.length - 1;
    edges.push([k, ringNode(Math.atan2(d.x, d.z))]);
    stops.push(k);
  }
  return { nodes, edges, stops, ringNode };
}
