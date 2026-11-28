import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ENVS } from '../data/lessons';
import type { AvatarConfig, EnvId } from '../types';
import { useNet } from '../net/multiplayer';
import { animateWalk, cyl, makeAvatar, makeBench, makeBuilding, makeLabel, makeLamp, makeTree, sphere, type AvatarRig } from './builders';
import { RING_ORDER, SPAWN, doorPosition } from './layout';

export interface WorldInput {
  joy: { x: number; y: number };
  walkTo: EnvId | null;
}

interface Props {
  avatar: AvatarConfig;
  name: string;
  level: number;
  unlocked: (env: EnvId) => boolean;
  input: React.MutableRefObject<WorldInput>;
  onNear: (env: EnvId | null) => void;
  paused: boolean;
  lowQuality?: boolean;
}

interface Collider {
  pos: THREE.Vector2;
  rot: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const DOOR_RANGE = 3.4;
const BSCALE = 1.22;
const SPEED = 7.5;

/** Persistência da posição entre visitas aos prédios. */
const lastPos = { x: SPAWN[0], z: SPAWN[1], rot: Math.PI };

export default function World3D({ avatar, name, level, unlocked, input, onNear, paused, lowQuality }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({ avatar, name, level, unlocked, onNear, paused });
  propsRef.current = { avatar, name, level, unlocked, onNear, paused };
  const rigRef = useRef<AvatarRig | null>(null);
  const labelsRef = useRef<Map<EnvId, THREE.Sprite>>(new Map());
  const nameLabelRef = useRef<THREE.Sprite | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);

  // ---------- montagem da cena (uma vez) ----------
  useEffect(() => {
    const mount = mountRef.current!;
    const isMobile = window.matchMedia('(max-width: 800px)').matches || 'ontouchstart' in window;
    const quality = lowQuality || isMobile ? 'low' : 'high';
    const renderer = new THREE.WebGLRenderer({ antialias: quality === 'high', powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 2 : 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = quality === 'high';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#9bd8ff');
    scene.fog = new THREE.Fog('#9bd8ff', 90, 190);

    const camera = new THREE.PerspectiveCamera(50, mount.clientWidth / mount.clientHeight, 0.1, 300);

    // luzes
    scene.add(new THREE.HemisphereLight('#f0f9ff', '#65a30d', 1.35));
    const sun = new THREE.DirectionalLight('#fff7ed', 1.9);
    sun.position.set(30, 50, 20);
    sun.castShadow = quality === 'high';
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera as THREE.OrthographicCamera;
    sc.left = -50;
    sc.right = 50;
    sc.top = 50;
    sc.bottom = -50;
    scene.add(sun);

    // chão
    const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 64), new THREE.MeshStandardMaterial({ color: '#7fd36b', roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.name = 'ground';
    scene.add(ground);
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(10, 48), new THREE.MeshStandardMaterial({ color: '#e7d7b8' }));
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.02;
    plaza.receiveShadow = true;
    scene.add(plaza);
    const ringRoad = new THREE.Mesh(new THREE.RingGeometry(14, 18, 64), new THREE.MeshStandardMaterial({ color: '#64748b' }));
    ringRoad.rotation.x = -Math.PI / 2;
    ringRoad.position.y = 0.03;
    ringRoad.receiveShadow = true;
    scene.add(ringRoad);
    // faixa tracejada
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 1.1), new THREE.MeshBasicMaterial({ color: '#fef08a' }));
      dash.rotation.x = -Math.PI / 2;
      dash.rotation.z = -a;
      dash.position.set(Math.sin(a) * 16, 0.05, Math.cos(a) * 16);
      scene.add(dash);
    }
    const sidewalk = new THREE.Mesh(new THREE.RingGeometry(10, 14, 64), new THREE.MeshStandardMaterial({ color: '#cbd5e1' }));
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.y = 0.025;
    scene.add(sidewalk);

    // fonte central
    const basin = cyl(3, 3.2, 0.8, '#94a3b8', 32);
    basin.position.y = 0.4;
    scene.add(basin);
    const water = new THREE.Mesh(new THREE.CircleGeometry(2.7, 32), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.3, roughness: 0.1 }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.75;
    scene.add(water);
    const pillar = cyl(0.4, 0.6, 2.2, '#e2e8f0');
    pillar.position.y = 1.5;
    scene.add(pillar);
    const top = cyl(1.2, 0.5, 0.4, '#cbd5e1');
    top.position.y = 2.7;
    scene.add(top);
    const spout = sphere(0.45, '#7dd3fc', { emissive: '#38bdf8', emissiveIntensity: 0.5, transparent: true, opacity: 0.8 });
    spout.position.y = 3.3;
    scene.add(spout);
    const coinStatue = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.15, 24), new THREE.MeshStandardMaterial({ color: '#fbbf24', metalness: 0.8, roughness: 0.3 }));
    coinStatue.rotation.x = Math.PI / 2;
    coinStatue.position.y = 4.3;
    scene.add(coinStatue);

    // prédios
    const colliders: Collider[] = [{ pos: new THREE.Vector2(0, 0), rot: 0, minX: -3.3, maxX: 3.3, minZ: -3.3, maxZ: 3.3 }];
    const animators: ((t: number) => void)[] = [];
    const clickables: THREE.Object3D[] = [];
    const doors: { id: EnvId; x: number; z: number; dx: number; dz: number }[] = [];
    for (const id of RING_ORDER) {
      const env = ENVS.find((e) => e.id === id)!;
      const [x, z] = doorPosition(id);
      const len = Math.hypot(x, z);
      const dx = -x / len;
      const dz = -z / len;
      const { group, animate } = makeBuilding(id, env.color);
      group.position.set(x, 0, z);
      group.scale.setScalar(BSCALE);
      group.rotation.y = Math.atan2(dx, dz);
      group.traverse((o) => (o.userData.env = id));
      scene.add(group);
      clickables.push(group);
      if (animate) animators.push(animate);
      const wide = id === 'cidade';
      colliders.push({ pos: new THREE.Vector2(x, z), rot: group.rotation.y, minX: (wide ? -9.7 : -5.2) * BSCALE, maxX: (wide ? 4.6 : 5.2) * BSCALE, minZ: -8 * BSCALE, maxZ: -0.15 });
      doors.push({ id, x: x + dx * 1.5, z: z + dz * 1.5, dx, dz });
      // caminho da rua até a porta
      const path = new THREE.Mesh(new THREE.PlaneGeometry(3, 9), new THREE.MeshStandardMaterial({ color: '#d6c7a8' }));
      path.rotation.x = -Math.PI / 2;
      path.rotation.z = -group.rotation.y;
      path.position.set(x + dx * 4.5, 0.028, z + dz * 4.5);
      path.receiveShadow = true;
      scene.add(path);
      // placa flutuante com o nome
      const label = makeLabel(env.name, { bg: '#ffffff', border: env.color });
      label.position.set(x - dx * 3, (id === 'financeiro' ? 19 : 9.5) * BSCALE, z - dz * 3);
      scene.add(label);
      labelsRef.current.set(id, label);
    }

    // árvores, postes, bancos
    const rnd = mulberry(42);
    for (let i = 0; i < 70; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 38 + rnd() * 40;
      const t = makeTree(0.8 + rnd() * 0.8);
      t.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
      scene.add(t);
    }
    RING_ORDER.forEach((_, i) => {
      const a = Math.PI + ((i + 0.5) / RING_ORDER.length) * Math.PI * 2;
      const t = makeTree(1.1);
      t.position.set(Math.sin(a) * 24, 0, Math.cos(a) * 24);
      scene.add(t);
      colliders.push({ pos: new THREE.Vector2(Math.sin(a) * 24, Math.cos(a) * 24), rot: 0, minX: -0.6, maxX: 0.6, minZ: -0.6, maxZ: 0.6 });
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.13;
      const l = makeLamp();
      l.position.set(Math.sin(a) * 12.8, 0, Math.cos(a) * 12.8);
      scene.add(l);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.5;
      const b = makeBench();
      b.position.set(Math.sin(a) * 7.5, 0, Math.cos(a) * 7.5);
      b.rotation.y = a + Math.PI;
      scene.add(b);
    }
    // canteiros de flores e arbustos
    const flowerColors = ['#f472b6', '#facc15', '#f87171', '#a78bfa', '#fb923c'];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      const r = 19.5 + (i % 2) * 0.8;
      const bed = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.35, 12), new THREE.MeshStandardMaterial({ color: '#65a30d' }));
      bed.position.set(Math.sin(a) * r, 0.17, Math.cos(a) * r);
      scene.add(bed);
      for (let k = 0; k < 5; k++) {
        const f = sphere(0.18, flowerColors[(i + k) % flowerColors.length]);
        f.position.set(bed.position.x + Math.cos(k * 1.3) * 0.6, 0.45, bed.position.z + Math.sin(k * 1.3) * 0.6);
        scene.add(f);
      }
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.7, 0), new THREE.MeshStandardMaterial({ color: i % 2 ? '#16a34a' : '#22c55e', flatShading: true }));
      bush.position.set(Math.sin(a) * 9.6, 0.5, Math.cos(a) * 9.6);
      bush.castShadow = true;
      scene.add(bush);
    }

    // nuvens
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2 + rnd() * 1.5, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }));
        puff.position.set(k * 2.2, rnd(), rnd());
        c.add(puff);
      }
      c.position.set(-60 + rnd() * 120, 28 + rnd() * 8, -60 + rnd() * 120);
      scene.add(c);
      clouds.push(c);
    }

    // pedestres (NPCs)
    const npcColors = ['#f43f5e', '#22c55e', '#eab308', '#a855f7', '#0ea5e9', '#f97316', '#14b8a6', '#ec4899'];
    const skins = ['#f1c27d', '#c68642', '#8d5524', '#e0ac69', '#ffdbac'];
    const npcs = npcColors.map((shirt, i) => {
      const rig = makeAvatar({ skin: skins[i % skins.length], hairStyle: (['curto', 'cacheado', 'longo', 'coque', 'raspado', 'trancas'] as const)[i % 6], hairColor: i % 3 ? '#1f2937' : '#78350f', shirt, pants: i % 2 ? '#1e3a8a' : '#334155', shoes: '#f8fafc', accessory: i % 4 === 0 ? 'oculos' : 'nenhum' });
      rig.group.scale.setScalar(0.9);
      scene.add(rig.group);
      return { rig, a: (i / npcColors.length) * Math.PI * 2, r: 14.8 + (i % 3) * 1.1, speed: (0.05 + rnd() * 0.06) * (i % 2 ? 1 : -1) };
    });

    // jogador
    const rig = makeAvatar(propsRef.current.avatar);
    rigRef.current = rig;
    rig.group.position.set(lastPos.x, 0, lastPos.z);
    rig.group.rotation.y = lastPos.rot;
    scene.add(rig.group);
    const nameLabel = makeLabel(propsRef.current.name, { bg: '#1e3a8a', fg: '#ffffff', border: '#fbbf24', size: 0.7 });
    nameLabel.position.y = 3.6;
    rig.group.add(nameLabel);
    nameLabelRef.current = nameLabel;
    // marcador de destino
    const marker = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 24), new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.9 }));
    marker.rotation.x = -Math.PI / 2;
    marker.position.y = 0.06;
    marker.visible = false;
    scene.add(marker);

    // jogadores remotos
    const remotes = new Map<string, { rig: AvatarRig; label: THREE.Sprite; tx: number; tz: number; trot: number; moving: boolean; avatarKey: string }>();

    // ---------- entrada ----------
    const keys = new Set<string>();
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.type === 'keydown') keys.add(e.key.toLowerCase());
      else keys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    const blur = () => keys.clear();
    window.addEventListener('blur', blur);

    let target: THREE.Vector3 | null = null;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let down: { x: number; y: number; t: number } | null = null;
    const onDown = (e: PointerEvent) => (down = { x: e.clientX, y: e.clientY, t: Date.now() });
    const onUp = (e: PointerEvent) => {
      if (!down || propsRef.current.paused) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 10) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hitB = raycaster.intersectObjects(clickables, true)[0];
      if (hitB?.object.userData.env) {
        const d = doors.find((dd) => dd.id === hitB.object.userData.env)!;
        target = new THREE.Vector3(d.x + d.dx * 0.8, 0, d.z + d.dz * 0.8);
      } else {
        const hit = raycaster.intersectObject(ground)[0];
        if (hit) target = hit.point.clone().setY(0);
      }
      if (target) {
        marker.position.set(target.x, 0.06, target.z);
        marker.visible = true;
      }
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    // ---------- loop ----------
    const clock = new THREE.Clock();
    let raf = 0;
    let lastSend = 0;
    let lastNear: EnvId | null = null;
    const camOffset = new THREE.Vector3(17, 31, 29);
    const camTarget = new THREE.Vector3();
    const tmp = new THREE.Vector2();

    const collide = (x: number, z: number): [number, number] => {
      for (const c of colliders) {
        // coordenadas locais do retângulo
        const cos = Math.cos(-c.rot);
        const sin = Math.sin(-c.rot);
        const lx = (x - c.pos.x) * cos + (z - c.pos.y) * sin;
        const lz = -(x - c.pos.x) * sin + (z - c.pos.y) * cos;
        const pad = 0.45;
        if (lx > c.minX - pad && lx < c.maxX + pad && lz > c.minZ - pad && lz < c.maxZ + pad) {
          // empurra pela menor distância
          const pen = [lx - (c.minX - pad), c.maxX + pad - lx, lz - (c.minZ - pad), c.maxZ + pad - lz];
          const m = Math.min(...pen);
          let nlx = lx;
          let nlz = lz;
          if (m === pen[0]) nlx = c.minX - pad;
          else if (m === pen[1]) nlx = c.maxX + pad;
          else if (m === pen[2]) nlz = c.minZ - pad;
          else nlz = c.maxZ + pad;
          const cos2 = Math.cos(c.rot);
          const sin2 = Math.sin(c.rot);
          x = c.pos.x + nlx * cos2 + nlz * sin2;
          z = c.pos.y - nlx * sin2 + nlz * cos2;
        }
      }
      const r = Math.hypot(x, z);
      if (r > 70) {
        x *= 70 / r;
        z *= 70 / r;
      }
      return [x, z];
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const p = propsRef.current;
      const pl = rig.group.position;

      // direção de movimento
      let mx = 0;
      let mz = 0;
      if (!p.paused) {
        if (keys.has('w') || keys.has('arrowup')) mz -= 1;
        if (keys.has('s') || keys.has('arrowdown')) mz += 1;
        if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
        if (keys.has('d') || keys.has('arrowright')) mx += 1;
        const j = input.current.joy;
        if (Math.abs(j.x) + Math.abs(j.y) > 0.15) {
          mx += j.x;
          mz += j.y;
        }
        if (input.current.walkTo) {
          const d = doors.find((dd) => dd.id === input.current.walkTo);
          if (d) {
            target = new THREE.Vector3(d.x + d.dx * 0.8, 0, d.z + d.dz * 0.8);
            marker.position.set(target.x, 0.06, target.z);
            marker.visible = true;
          }
          input.current.walkTo = null;
        }
      }
      if (mx || mz) {
        target = null;
        marker.visible = false;
      } else if (target) {
        tmp.set(target.x - pl.x, target.z - pl.z);
        const dist = tmp.length();
        if (dist < 0.3) {
          target = null;
          marker.visible = false;
        } else {
          mx = tmp.x / dist;
          mz = tmp.y / dist;
        }
      }
      if (!target && (mx || mz)) {
        // entrada relativa à câmera (vista isométrica na diagonal)
        const yaw = Math.atan2(camOffset.x, camOffset.z);
        const rx = mx * Math.cos(yaw) + mz * Math.sin(yaw);
        const rz = -mx * Math.sin(yaw) + mz * Math.cos(yaw);
        mx = rx;
        mz = rz;
      }
      const len = Math.hypot(mx, mz);
      const moving = len > 0.01;
      if (moving) {
        const k = Math.min(1, len);
        const nx = pl.x + (mx / len) * SPEED * k * dt;
        const nz = pl.z + (mz / len) * SPEED * k * dt;
        const [cx, cz] = collide(nx, nz);
        if (target && Math.hypot(cx - nx, cz - nz) > 0.001 && Math.hypot(cx - pl.x, cz - pl.z) < 0.002) {
          target = null; // preso
          marker.visible = false;
        }
        pl.x = cx;
        pl.z = cz;
        const want = Math.atan2(mx, mz);
        let diff = want - rig.group.rotation.y;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        rig.group.rotation.y += diff * Math.min(1, dt * 12);
      }
      animateWalk(rig, t, moving);
      lastPos.x = pl.x;
      lastPos.z = pl.z;
      lastPos.rot = rig.group.rotation.y;

      // porta mais próxima
      let near: EnvId | null = null;
      let best = DOOR_RANGE;
      for (const d of doors) {
        const dd = Math.hypot(d.x + d.dx * 0.8 - pl.x, d.z + d.dz * 0.8 - pl.z);
        if (dd < best) {
          best = dd;
          near = d.id;
        }
      }
      if (near !== lastNear) {
        lastNear = near;
        p.onNear(near);
      }

      // câmera
      camTarget.set(pl.x, 1.5, pl.z);
      const desired = camTarget.clone().add(camOffset);
      camera.position.lerp(desired, Math.min(1, dt * 5));
      camera.lookAt(camTarget);

      // animações do cenário
      animators.forEach((a) => a(t));
      spout.scale.setScalar(1 + Math.sin(t * 3) * 0.15);
      coinStatue.rotation.z = t;
      clouds.forEach((c, i) => {
        c.position.x += dt * (0.5 + i * 0.05);
        if (c.position.x > 80) c.position.x = -80;
      });
      npcs.forEach((n) => {
        n.a += n.speed * dt;
        const x = Math.sin(n.a) * n.r;
        const z = Math.cos(n.a) * n.r;
        n.rig.group.position.set(x, 0, z);
        n.rig.group.rotation.y = n.a + (n.speed > 0 ? Math.PI / 2 : -Math.PI / 2);
        animateWalk(n.rig, t + n.r, true);
      });

      // jogadores remotos
      const players = useNet.getState().players;
      for (const [id, rp] of Object.entries(players)) {
        let r = remotes.get(id);
        const key = JSON.stringify(rp.avatar);
        if (!r) {
          const rr = makeAvatar(rp.avatar);
          const label = makeLabel(`${rp.name} · Nv ${rp.level}`, { bg: '#7c3aed', fg: '#fff', border: '#fbbf24', size: 0.65 });
          label.position.y = 3.6;
          rr.group.add(label);
          rr.group.position.set(rp.x, 0, rp.z);
          scene.add(rr.group);
          r = { rig: rr, label, tx: rp.x, tz: rp.z, trot: rp.rot, moving: rp.moving, avatarKey: key };
          remotes.set(id, r);
        }
        if (r.avatarKey !== key) {
          r.rig.update(rp.avatar);
          r.avatarKey = key;
        }
        r.tx = rp.x;
        r.tz = rp.z;
        r.trot = rp.rot;
        r.moving = rp.moving;
        const g = r.rig.group;
        g.visible = !rp.env; // dentro de prédio = invisível na rua
        g.position.x += (r.tx - g.position.x) * Math.min(1, dt * 10);
        g.position.z += (r.tz - g.position.z) * Math.min(1, dt * 10);
        let dr = r.trot - g.rotation.y;
        dr = Math.atan2(Math.sin(dr), Math.cos(dr));
        g.rotation.y += dr * Math.min(1, dt * 10);
        animateWalk(r.rig, t, r.moving);
      }
      for (const [id, r] of remotes) {
        if (!players[id]) {
          scene.remove(r.rig.group);
          remotes.delete(id);
        }
      }

      // envia posição (~8x/s)
      if (t - lastSend > 0.12) {
        lastSend = t;
        useNet.getState().sendState({ x: +pl.x.toFixed(2), z: +pl.z.toFixed(2), rot: +rig.group.rotation.y.toFixed(2), moving, env: p.paused ? 'inside' : null });
      }

      renderer.render(scene, camera);
    };
    loop();

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      // em telas em pé, afasta a câmera para ver mais
      const portrait = mount.clientHeight > mount.clientWidth;
      camOffset.set(portrait ? 18 : 17, portrait ? 38 : 31, portrait ? 32 : 29);
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    onResize();
    window.addEventListener('resize', onResize);
    camera.position.set(lastPos.x + 14, 26, lastPos.z + 24);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      window.removeEventListener('blur', blur);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mm) => {
          (mm as THREE.MeshBasicMaterial).map?.dispose();
          mm.dispose();
        });
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- atualizações reativas ----------
  useEffect(() => {
    rigRef.current?.update(avatar);
  }, [avatar]);

  useEffect(() => {
    const scene = sceneRef.current;
    const rig = rigRef.current;
    if (!scene || !rig) return;
    if (nameLabelRef.current) rig.group.remove(nameLabelRef.current);
    const l = makeLabel(name, { bg: '#1e3a8a', fg: '#ffffff', border: '#fbbf24', size: 0.7 });
    l.position.y = 3.6;
    rig.group.add(l);
    nameLabelRef.current = l;
  }, [name]);

  // placas com cadeado para prédios bloqueados
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    for (const env of ENVS) {
      const old = labelsRef.current.get(env.id);
      if (!old) continue;
      const isUnlocked = unlocked(env.id);
      const key = `${env.id}:${isUnlocked}`;
      if (old.userData.key === key) continue;
      const label = makeLabel(env.name, { bg: isUnlocked ? '#ffffff' : '#e2e8f0', border: isUnlocked ? env.color : '#64748b', sub: isUnlocked ? undefined : `🔒 Nível ${env.unlockLevel}` });
      label.position.copy(old.position);
      label.userData.key = key;
      scene.remove(old);
      scene.add(label);
      labelsRef.current.set(env.id, label);
    }
  }, [level, unlocked]);

  return <div ref={mountRef} className="world-canvas" />;
}

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

