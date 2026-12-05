import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useUI } from '../store/ui';
import { useGame } from '../store/game';
import { earn } from '../games/earn';
import { translate } from '../i18n';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ENVS } from '../data/lessons';
import type { AvatarConfig, EnvId, PlaceId } from '../types';
import { COUNTRY_MAP, DEFAULT_COUNTRY, type CityTheme } from '../data/countries';
import { useNet } from '../net/multiplayer';
import { decorateSkyline, styleBuilding } from './styles';
import { animateCharacter, setCharacterCameraYaw, cylM, facade, glass, makeBench, makeCharacter, type CharacterRig, makeBuilding, makeFlyingCar, makeLabel, holoSign, makeLamp, makeSkylineTower, makeTree, metal, neon, sphere, sph } from './builders';
import { RING_ORDER, currentStreet, doorFacing, doorPosition, layoutKey, setStreetLayout, spawnPoint } from './layout';
import { buildStreet } from './street';
import { isRunning, moveFlags, RUN_MULT, stepJump, turnCamera } from './moveFlags';
import { nightAmount } from './dayNight';
import { LEAN } from '../edition';
import { currentCityId, landmarkOf, SLOT_PLACES } from '../data/landmarks';
import { makeLandmark } from './landmarks3d';
import { addCitySet, makeExchange } from './citySets';
import { makeAngel } from './monuments';
import { buildEscapeStreet, ESCAPE_F0, ESCAPE_SPOTS, makePortal } from './escapeStreet';
import { buildDistrict, type DistrictResult, type PlayerCompanyInfo } from './district';
import { centralGraph, createCitizens } from './npcs';
import { buildColonial, cobbleTexture, yellowArch } from './colonial';
import { buildManhattan } from './manhattan';
import { buildCentralPark } from './centralpark';
import { buildCitySquare } from './plazas';
import { eastAsianLook, germanLook, mexicanLook, randomLook } from '../art/look';

const COUNTRY_SEED: Record<string, number> = { tropical: 1, neon: 2, classico: 3, industrial: 4, praia: 5, zen: 6, colonial: 7, manhattan: 2 };

export interface WorldInput {
  joy: { x: number; y: number };
  walkTo: PlaceId | EnvId | null;
  /** teletransporte pelos portais */
  teleport?: 'street' | 'plaza' | null;
  /** com walkTo: entra no lugar ao chegar */
  enter?: boolean;
  /** o personagem está andando sozinho até um destino (escrito pelo mundo 3D) */
  walking?: boolean;
}

interface Props {
  avatar: AvatarConfig;
  name: string;
  level: number;
  unlocked: (env: EnvId) => boolean;
  /** o que falta para liberar cada lugar */
  lockOf?: (env: EnvId) => string;
  /** lugares já visitados (setas azuis nos liberados ainda não visitados) */
  visited?: string[];
  input: React.MutableRefObject<WorldInput>;
  onNear: (place: PlaceId | null) => void;
  /** clique na moeda: entra no lugar ao chegar à porta */
  onEnterPlace?: (place: PlaceId) => void;
  paused: boolean;
  lowQuality?: boolean;
  /** destino do próximo passo (farol amarelo) */
  beacon?: PlaceId | 'cidade' | null;
  theme?: CityTheme;
  /** empresas do jogador (aparecem na avenida, no shopping ou na rua do bairro) */
  companies?: PlayerCompanyInfo[];
  /** terrenos do jogador (ids dos lotes) */
  ownedLots?: string[];
  /** fachada de empresa ou morador perto do jogador */
  onNearSpot?: (spot: { kind: 'shop' | 'npc'; id: string; name: string } | null) => void;
  /** morador com quem o jogador está conversando (fica parado) */
  talkingTo?: string | null;
  /** câmera em primeira pessoa (olhos do personagem) */
  firstPerson?: boolean;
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
/** Caminho até uma porta pela calçada da praça (a mesma dos moradores): nada de ficar preso em fonte, bancos ou árvores. */
const RING_R = 12.3;
/** posição (ângulo) do arco amarelo na Cidade do México: no vão entre dois pontos turísticos */
const ARCH_A = Math.PI + Math.PI / 6;
const RING_N = 28;
const ringPt = (i: number) => new THREE.Vector3(Math.sin((i / RING_N) * Math.PI * 2) * RING_R, 0, Math.cos((i / RING_N) * Math.PI * 2) * RING_R);
const ringNodeOf = (x: number, z: number) => (Math.round((((Math.atan2(x, z) / (Math.PI * 2)) % 1) + 1) % 1 * RING_N)) % RING_N;
/** cidades em rua: rota pelas calçadas (definida quando a rua é montada) */
let streetRoute: ((px: number, pz: number, final: THREE.Vector3) => THREE.Vector3[]) | null = null;
function planRoute(px: number, pz: number, final: THREE.Vector3): THREE.Vector3[] {
  if (streetRoute && px < 100 && final.x < 100) return streetRoute(px, pz, final);
  if (px > 100 || final.x > 100 || Math.hypot(final.x - px, final.z - pz) < 6) return [final];
  const a = ringNodeOf(px, pz);
  const b = ringNodeOf(final.x, final.z);
  const route: THREE.Vector3[] = [ringPt(a)];
  const fwd = (b - a + RING_N) % RING_N;
  const step = fwd <= RING_N / 2 ? 1 : -1;
  let i = a;
  while (i !== b) { i = (i + step + RING_N) % RING_N; route.push(ringPt(i)); }
  route.push(final);
  return route;
}

/** Moeda dourada com o cifrão, que flutua sobre a porta onde é preciso entrar. */
/** dinheiro que a moeda da porta vira quando a missão do prédio é feita */
const COIN_REWARD = 25;
let coinCtx: AudioContext | null = null;
/** som de moeda (dois "plins" rápidos, como em jogos) */
function coinChime() {
  try {
    coinCtx ??= new AudioContext();
    const ac = coinCtx;
    [[988, 0], [1319, 0.09], [1760, 0.18]].forEach(([f, d]) => {
      const o = ac.createOscillator(); const g = ac.createGain();
      o.type = 'square'; o.frequency.value = f;
      const t0 = ac.currentTime + d;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + 0.25);
    });
  } catch { /* sem áudio */ }
}
function makeCoinSprite(): THREE.Sprite {
  const cv = document.createElement('canvas');
  cv.width = 128; cv.height = 128;
  const c = cv.getContext('2d')!;
  const g = c.createRadialGradient(50, 46, 8, 64, 64, 60);
  g.addColorStop(0, '#fff3b0'); g.addColorStop(0.6, '#facc15'); g.addColorStop(1, '#ca8a04');
  c.fillStyle = g; c.beginPath(); c.arc(64, 64, 58, 0, Math.PI * 2); c.fill();
  c.lineWidth = 7; c.strokeStyle = '#a16207'; c.stroke();
  c.fillStyle = '#854d0e'; c.font = 'bold 80px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('$', 64, 70);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false }));
  sp.scale.set(2.6, 2.6, 1);
  sp.renderOrder = 20;
  return sp;
}

const lastPos = { ...spawnPoint(), layout: 'praca' };
if (typeof window !== 'undefined') (window as unknown as { __iwPos: typeof lastPos }).__iwPos = lastPos;

/** Plaquinha redonda com o número do edifício (sempre de frente para a câmera e por cima de tudo). */
function numberBadge(n: number, color: string): THREE.Sprite {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.beginPath(); x.arc(128, 128, 116, 0, Math.PI * 2); x.fillStyle = '#fde047'; x.fill();
  x.lineWidth = 16; x.strokeStyle = '#0f1d4a'; x.stroke();
  x.beginPath(); x.arc(128, 128, 92, 0, Math.PI * 2); x.lineWidth = 8; x.strokeStyle = color; x.stroke();
  x.fillStyle = '#0f1d4a'; x.font = '900 150px Nunito, Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(String(n), 128, 140);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(3.4, 3.4, 1); sp.renderOrder = 20;
  return sp;
}

export default function World3D({ onEnterPlace, avatar, name, level, unlocked, lockOf, visited = [], input, onNear, paused, lowQuality, beacon = null, theme = COUNTRY_MAP[DEFAULT_COUNTRY].theme, companies = [], ownedLots = [], onNearSpot, talkingTo = null, firstPerson = false }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({ onEnterPlace, avatar, name, level, unlocked, onNear, paused, beacon, companies, ownedLots, onNearSpot, talkingTo, firstPerson });
  propsRef.current = { onEnterPlace, avatar, name, level, unlocked, onNear, paused, beacon, companies, ownedLots, onNearSpot, talkingTo, firstPerson };
  const rigRef = useRef<CharacterRig | null>(null);
  const labelsRef = useRef<Map<string, THREE.Sprite>>(new Map());
  const markersRef = useRef<{ obj: THREE.Object3D; y: number; kind: 'arrow' | 'lock' }[]>([]);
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = theme.exposure;
    mount.appendChild(renderer.domElement);
    // se o aparelho perder a placa de vídeo (pouca memória), recria a cena em vez de ficar uma tela vazia
    const onLost = (e: Event) => {
      e.preventDefault();
      setTimeout(() => useUI.getState().bumpGl(), 300);
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    const colonial = theme.style === 'colonial';
    const manhattan = theme.style === 'manhattan';
    // cidades em rua (Xangai, Joanesburgo, Londres): sem praça redonda, os prédios ficam ao longo da rua
    setStreetLayout(theme.street);
    const plan = currentStreet();
    streetRoute = null;
    if (lastPos.layout !== layoutKey()) Object.assign(lastPos, spawnPoint(), { layout: layoutKey() });
    const square = !colonial && !manhattan && !plan && theme.square ? theme.square : null; // praça da cidade real
    const ownCity = colonial || manhattan; // cidades com bairro próprio (sem monotrilho nem carros voadores)
    scene.background = new THREE.Color(theme.skyBottom);
    scene.fog = new THREE.Fog(theme.fog, 110, 260);
    // mapa de ambiente para reflexos realistas no vidro
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;
    // céu em degradê
    const skyGeo = new THREE.SphereGeometry(400, 32, 16);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { top: { value: new THREE.Color(theme.skyTop) }, bottom: { value: new THREE.Color(theme.skyBottom) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(normalize(vP).y * 1.6, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, h), 1.0); }',
    });
    scene.add(new THREE.Mesh(skyGeo, skyMat));

    const camera = new THREE.PerspectiveCamera(50, mount.clientWidth / mount.clientHeight, 2.5, 300);

    // luzes
    const hemiL = new THREE.HemisphereLight(theme.night ? '#c4b5fd' : '#e0f2fe', '#4d7c0f', theme.hemi);
    scene.add(hemiL);
    const sun = new THREE.DirectionalLight(theme.sun, theme.sunIntensity);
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
    const ground = new THREE.Mesh(new THREE.CircleGeometry(240, 72), new THREE.MeshStandardMaterial({ color: theme.ground, roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.name = 'ground';
    scene.add(ground);
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(10, 64), new THREE.MeshStandardMaterial({ map: colonial ? cobbleTexture('#c9b28e', ['#e2d2b4', '#d6c3a0', '#ead9bb', '#cdb592'], 5) : pavingTexture(theme.plaza), roughness: 0.7 }));
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.02;
    plaza.receiveShadow = true;
    scene.add(plaza);
    const ringRoad = new THREE.Mesh(new THREE.RingGeometry(14, 18, 96), colonial ? new THREE.MeshStandardMaterial({ map: cobbleTexture('#857055', ['#9e8a6c', '#93805f', '#a8957a', '#8a7556'], 12), roughness: 0.9 }) : new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.55, metalness: 0.1 }));
    ringRoad.rotation.x = -Math.PI / 2;
    ringRoad.position.y = 0.03;
    ringRoad.receiveShadow = true;
    scene.add(ringRoad);
    // faixa tracejada
    for (let i = 0; i < (colonial || plan ? 0 : 48); i++) {
      const a = (i / 48) * Math.PI * 2;
      const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 1.1), new THREE.MeshBasicMaterial({ color: '#fef08a' }));
      dash.rotation.x = -Math.PI / 2;
      dash.rotation.z = -a;
      dash.position.set(Math.sin(a) * 16, 0.05, Math.cos(a) * 16);
      scene.add(dash);
    }
    const sidewalk = new THREE.Mesh(new THREE.RingGeometry(10, 14, 96), colonial ? new THREE.MeshStandardMaterial({ map: cobbleTexture('#c2a57c', ['#d9bf98', '#cfb28a', '#e3cba6', '#c7a77e'], 10), roughness: 0.8 }) : new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.6 }));
    // linhas de luz nas bordas da avenida
    (colonial || plan ? [] : [14, 18]).forEach((r) => {
      const edge = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 6, 128), neon('#38bdf8', 1.2));
      edge.rotation.x = Math.PI / 2;
      edge.position.y = 0.06;
      scene.add(edge);
    });
    sidewalk.rotation.x = -Math.PI / 2;
    sidewalk.position.y = 0.025;
    scene.add(sidewalk);

    // fonte central futurista
    const basin = cylM(3.1, 3.3, 0.7, facade(colonial ? '#e9d8b4' : '#f1f5f9'), 48);
    basin.position.y = 0.35;
    scene.add(basin);
    const water = new THREE.Mesh(new THREE.CircleGeometry(2.85, 48), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 0.45, roughness: 0.05, metalness: 0.3 }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.71;
    scene.add(water);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.08, 8, 64), colonial ? facade('#f2b632') : neon('#67e8f9', 1.8));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.72;
    scene.add(rim);
    const pillar = cylM(0.35, 0.55, 2.2, glass('#bae6fd'), 24);
    pillar.position.y = 1.5;
    scene.add(pillar);
    const top = cylM(1.2, 0.4, 0.35, facade('#e2e8f0'), 32);
    top.position.y = 2.7;
    scene.add(top);
    const jets: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 1.6, 8), new THREE.MeshStandardMaterial({ color: '#bae6fd', emissive: '#38bdf8', emissiveIntensity: 1, transparent: true, opacity: 0.7 }));
      jet.position.set(Math.sin(a) * 2, 1.4, Math.cos(a) * 2);
      jet.rotation.z = Math.sin(a) * 0.3;
      jet.rotation.x = -Math.cos(a) * 0.3;
      scene.add(jet);
      jets.push(jet);
    }
    const spout = sph(0.45, new THREE.MeshStandardMaterial({ color: '#7dd3fc', emissive: '#38bdf8', emissiveIntensity: 0.8, transparent: true, opacity: 0.8 }));
    spout.position.y = 3.3;
    scene.add(spout);
    const coinStatue = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.14, 40), metal('#fbbf24'));
    coinStatue.rotation.x = Math.PI / 2;
    coinStatue.position.y = 4.4;
    scene.add(coinStatue);
    const coinRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 8, 48), neon('#fde047', 2));
    coinRing.position.y = 4.4;
    scene.add(coinRing);
    // Nova York: no lugar da praça fica o Central Park (lago, anjo, árvores e muro de pedra)
    if (manhattan || square || plan) [basin, water, rim, pillar, top, spout, coinStatue, coinRing, ...jets].forEach((o) => (o.visible = false));
    if (plan) [plaza, ringRoad, sidewalk].forEach((o) => (o.visible = false));
    if (plan) (ground.material as THREE.MeshStandardMaterial).color.set(plan.kind === 'crescent' ? '#86a873' : plan.kind === 'bund' ? '#b8b0a0' : '#b9a98a');
    if (plan) { sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70; }

    // prédios
    const colliders: Collider[] = [];
    const FOUNTAIN_R = 3.8;
    const animators: ((t: number, dt: number) => void)[] = [];
    // Cidade do México: no centro da praça, o Anjo da Independência sobre a fonte (no lugar do pilar futurista com a moeda)
    if (colonial) {
      [pillar, top, spout, coinStatue, coinRing, ...jets].forEach((o) => (o.visible = false));
      scene.add(makeAngel(animators));
    }

    const clickables: THREE.Object3D[] = [];
    const doors: { id: PlaceId; x: number; z: number; dx: number; dz: number }[] = [];
    let archFront: THREE.Vector3 | null = null;
    let district: DistrictResult | null = null;
    for (const id of RING_ORDER) {
      const env = ENVS.find((e) => e.id === id)!;
      const [x, z] = doorPosition(id);
      const [dx, dz] = doorFacing(id);
      if (id === 'cidade') {
        // bairro Cidade do Dinheiro: arco, avenida, rua do bairro, casas e praça
        const d = buildDistrict(scene, [x, z], env.color, theme, pavingTexture, propsRef.current.companies, propsRef.current.ownedLots);
        district = d;
        archFront = d.archFront;
        d.colliders.forEach((c) => colliders.push(c));
        d.doors.forEach((dd) => doors.push(dd));
        d.clickables.forEach((o) => clickables.push(o));
        d.animators.forEach((fn) => animators.push(fn));
        d.labels.forEach(([k, lb]) => labelsRef.current.set(k, lb));
        continue;
      }
      const lm = LEAN ? landmarkOf(id) : undefined;
      // Versão Glina: ponto turístico real (ou a bolsa) no lugar do prédio genérico
      // a Bolsa de cada cidade com a arquitetura parecida com a real
      const exch = LEAN && !lm && id === 'financeiro' ? makeExchange(currentCityId(), theme.exchange ?? 'Bolsa de Valores', theme.ticker, animators) : null;
      const { group, animate } = lm
        ? { group: makeLandmark(lm.kind, lm.color, animators), animate: undefined }
        : exch ? { group: exch, animate: undefined } : makeBuilding(id, env.color, { exchange: theme.exchange, ticker: theme.ticker });
      if (!lm && !exch) styleBuilding(group, id, theme.style, animators);
      group.position.set(x, 0, z);
      group.scale.setScalar(lm ? BSCALE * 0.82 : BSCALE);
      group.rotation.y = Math.atan2(dx, dz);
      if (LEAN) {
        // nome do edifício na fachada, acima da porta
        const nameSign = holoSign(env.name.replace(/^[①②③④⑤⑥]\s*/, ''), env.color, 8, 1.3);
        nameSign.position.set(0, 3.4, 0.35);
        nameSign.renderOrder = 5;
        group.add(nameSign);
        // número grande do edifício (1 a 6), colado na placa com o nome
        const num = SLOT_PLACES.indexOf(id as PlaceId) >= 0 ? SLOT_PLACES.indexOf(id as PlaceId) + 1 : id === 'financeiro' ? 6 : 0;
        if (num) {
          const badge = numberBadge(num, env.color);
          badge.position.set(-4.9, 3.4, 0.5);
          badge.scale.set(2.3, 2.3, 1);
          (badge.material as THREE.SpriteMaterial).depthTest = true;
          badge.renderOrder = 6;
          group.add(badge);
        }
        if (lm && ['obelisk', 'bridge', 'arch', 'wheel', 'park', 'ibirapuera', 'centralpark', 'beach', 'sphinx'].includes(lm.kind)) {
          // porta na fachada dos pontos turísticos: batente, folha de madeira, maçaneta, degrau e toldo
          const dm = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
          const door = new THREE.Group();
          const frame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.5, 0.3), dm('#f8fafc')); frame.position.set(0, 1.75, 0);
          const leaf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 3.1, 0.16), dm('#7c4a21')); leaf.position.set(0, 1.55, 0.2);
          const panel1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.2, 0.06), dm('#9a6030')); panel1.position.set(-0.5, 2.2, 0.3);
          const panel2 = panel1.clone(); panel2.position.x = 0.5;
          const panel3 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.9, 0.06), dm('#9a6030')); panel3.position.set(0, 0.8, 0.3);
          const knob = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), dm('#facc15')); knob.position.set(0.75, 1.5, 0.34);
          const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 1.1), dm('#cbd5e1')); step.position.set(0, 0.09, 0.55);
          const awn = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, 1.0), dm(env.color)); awn.position.set(0, 3.55, 0.5); awn.rotation.x = 0.25;
          door.add(frame, leaf, panel1, panel2, panel3, knob, step, awn);
          door.position.set(0, 0, 0.3);
          group.add(door);
        }
      }
      group.traverse((o) => (o.userData.env = id));
      scene.add(group);
      clickables.push(group);
      if (animate) animators.push(animate);
      if (lm?.kind === 'beco') {
        // Beco do Batman: dá para entrar pelo beco até a porta no muro do fundo
        const k = BSCALE * 0.82;
        const rot = group.rotation.y;
        colliders.push({ pos: new THREE.Vector2(x, z), rot, minX: -4.5 * k, maxX: -1.75 * k, minZ: -10.6 * k, maxZ: -0.3 * k });
        colliders.push({ pos: new THREE.Vector2(x, z), rot, minX: 1.75 * k, maxX: 4.5 * k, minZ: -10.6 * k, maxZ: -0.3 * k });
        colliders.push({ pos: new THREE.Vector2(x, z), rot, minX: -2.2 * k, maxX: 2.2 * k, minZ: -10.6 * k, maxZ: -9.3 * k });
        doors.push({ id: id as PlaceId, x: x - dx * 8.3 * k, z: z - dz * 8.3 * k, dx, dz });
      } else {
        colliders.push({ pos: new THREE.Vector2(x, z), rot: group.rotation.y, minX: -5.2 * BSCALE, maxX: 5.2 * BSCALE, minZ: -8 * BSCALE, maxZ: -0.15 });
        doors.push({ id: id as PlaceId, x: x + dx * 1.5, z: z + dz * 1.5, dx, dz });
      }
      // caminho da rua até a porta
      const path = new THREE.Mesh(new THREE.PlaneGeometry(3, 9), new THREE.MeshStandardMaterial({ color: '#d6c7a8' }));
      path.rotation.x = -Math.PI / 2;
      path.rotation.z = -group.rotation.y;
      path.position.set(x + dx * 4.5, 0.028, z + dz * 4.5);
      path.receiveShadow = true;
      scene.add(path);
      // placa flutuante com o nome
      const label = makeLabel(env.name, { bg: '#ffffff', border: env.color, ...(LEAN ? { sub: env.subtitle } : {}) });
      label.position.set(x - dx * 2, LEAN ? (id === 'financeiro' ? 12 : 13) : id === 'financeiro' ? 12 : 8.2, z - dz * 2);
      scene.add(label);
      labelsRef.current.set(id, label);
    }

    // portal da Parte 2 (Wall Street Scape) na praça (a Glina não tem a Wall Street Scape)
    if (!LEAN) {
      const px = 9;
      const pz = 3;
      const pg = makePortal('#a78bfa', ESCAPE_SPOTS.locked, animators);
      pg.position.set(px, 0, pz);
      const face2 = Math.atan2(-px, 11 - pz);
      pg.rotation.y = face2;
      scene.add(pg);
      const ddx = Math.sin(face2);
      const ddz = Math.cos(face2);
      colliders.push({ pos: new THREE.Vector2(px, pz), rot: face2, minX: -2.6, maxX: 2.6, minZ: -0.8, maxZ: 0.8 });
      doors.push({ id: 'portal2', x: px + ddx * 1.2, z: pz + ddz * 1.2, dx: ddx, dz: ddz });
      const lb = makeLabel(ESCAPE_SPOTS.locked ? '🔒 Portal Wall Street Scape' : '🌀 Portal Wall Street Scape', { bg: '#ffffff', border: '#8b5cf6', size: 0.8, sub: ESCAPE_SPOTS.locked ? 'Conclua a Parte 1' : 'Parte 2 liberada!' });
      lb.position.set(px, 7, pz);
      scene.add(lb);
      labelsRef.current.set('portal2', lb);
    }

    // Glina: a Rua Wall Street (Parte 2) fica separada, além da praça, e só é alcançada pelo portal
    if (!LEAN && !district) {
      const ux = 1, uz = 0, px = 0, pz = 1, ax = 150 - ESCAPE_F0, az = 0;
      const P = (f: number, l: number) => new THREE.Vector2(ax + ux * f + px * l, az + uz * f + pz * l);
      const grass = new THREE.Mesh(new THREE.PlaneGeometry(150, 110), new THREE.MeshStandardMaterial({ color: '#86c36a', roughness: 1 }));
      grass.rotation.x = -Math.PI / 2;
      grass.position.set(172, 0.012, 0);
      scene.add(grass);
      const groundPlane = (f0: number, f1: number, l0: number, l1: number, m: THREE.Material, y: number) => {
        const c = P((f0 + f1) / 2, (l0 + l1) / 2);
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(l1 - l0, f1 - f0), m);
        mesh.rotation.x = -Math.PI / 2;
        mesh.rotation.z = Math.atan2(-ux, -uz);
        mesh.position.set(c.x, y, c.y);
        scene.add(mesh);
        return mesh;
      };
      const res = { doors, colliders, clickables, animators, labels: [] as [string, THREE.Sprite][] };
      buildEscapeStreet({ scene, P, face: (dx: number, dz: number) => Math.atan2(dx, dz), u: [ux, uz], p: [px, pz], res, groundPlane, asphalt: new THREE.MeshStandardMaterial({ color: '#3f4a5c', roughness: 0.6 }), sidewalk: new THREE.MeshStandardMaterial({ color: '#d6c7a8', roughness: 0.8 }) });
      res.labels.forEach(([k, lb]) => labelsRef.current.set(k, lb));
    }

    // a rua (no lugar da praça redonda)
    const streetRes = plan ? buildStreet(plan, scene, animators, quality === 'low') : null;
    if (streetRes) { streetRes.colliders.forEach((c) => colliders.push(c)); streetRoute = streetRes.route; }

    // árvores, postes, bancos
    const rnd = mulberry(42);
    for (let i = 0; i < 70; i++) {
      const a = rnd() * Math.PI * 2;
      const r = 38 + rnd() * 40;
      const sc = 0.8 + rnd() * 0.8;
      if (ownCity && r > 40.5) continue; // ali ficam as casas e a rua colonial
      if (district?.inside(Math.sin(a) * r, Math.cos(a) * r)) continue;
      if (streetRes?.inside(Math.sin(a) * r, Math.cos(a) * r)) continue;
      const t = makeTree(sc, theme.trees);
      t.position.set(Math.sin(a) * r, 0, Math.cos(a) * r);
      scene.add(t);
    }
    RING_ORDER.forEach((_, i) => {
      const a = Math.PI + ((i + 0.5) / RING_ORDER.length) * Math.PI * 2;
      if (plan) return;
      if (colonial && i === 0) return; // lugar do arco amarelo
      const t = makeTree(1.1, theme.trees);
      t.position.set(Math.sin(a) * 24, 0, Math.cos(a) * 24);
      scene.add(t);
      colliders.push({ pos: new THREE.Vector2(Math.sin(a) * 24, Math.cos(a) * 24), rot: 0, minX: -0.6, maxX: 0.6, minZ: -0.6, maxZ: 0.6 });
    });
    for (let i = 0; i < (plan ? 0 : 12); i++) {
      const a = (i / 12) * Math.PI * 2 + 0.13;
      const l = makeLamp();
      l.position.set(Math.sin(a) * 12.8, 0, Math.cos(a) * 12.8);
      scene.add(l);
    }
    for (let i = 0; i < (manhattan || square || plan ? 0 : 6); i++) {
      const a = (i / 6) * Math.PI * 2 + 0.5;
      const b = makeBench();
      b.position.set(Math.sin(a) * 7.5, 0, Math.cos(a) * 7.5);
      b.rotation.y = a + Math.PI;
      scene.add(b);
    }
    // canteiros de flores e arbustos
    const flowerColors = ['#f472b6', '#facc15', '#f87171', '#a78bfa', '#fb923c'];
    for (let i = 0; i < (plan ? 0 : 16); i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2;
      const r = 19.5 + (i % 2) * 0.8;
      if (colonial && Math.abs(Math.atan2(Math.sin(a - ARCH_A), Math.cos(a - ARCH_A))) < 0.32) continue;
      const bed = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.35, 12), new THREE.MeshStandardMaterial({ color: '#65a30d' }));
      bed.position.set(Math.sin(a) * r, 0.17, Math.cos(a) * r);
      scene.add(bed);
      for (let k = 0; k < 5; k++) {
        const f = sphere(0.18, flowerColors[(i + k) % flowerColors.length]);
        f.position.set(bed.position.x + Math.cos(k * 1.3) * 0.6, 0.45, bed.position.z + Math.sin(k * 1.3) * 0.6);
        scene.add(f);
      }
    }
    for (let i = 0; i < (manhattan || square || plan ? 0 : 24); i++) {
      const a = (i / 24) * Math.PI * 2;
      const bush = sph(0.62, new THREE.MeshStandardMaterial({ color: i % 2 ? '#16a34a' : '#22c55e', roughness: 0.85 }), 16);
      bush.scale.set(1.2, 0.8, 1);
      bush.position.set(Math.sin(a) * 9.6, 0.45, Math.cos(a) * 9.6);
      bush.castShadow = true;
      scene.add(bush);
    }

    const sq = square ? buildCitySquare(square, scene, animators, quality === 'low') : null;
    if (sq) {
      sq.colliders.forEach((c) => colliders.push(c));
      const pm = plaza.material as THREE.MeshStandardMaterial;
      pm.map = sq.lawn;
      pm.needsUpdate = true;
    }
    if (manhattan) {
      const park = buildCentralPark(scene, animators, quality === 'low');
      park.colliders.forEach((c) => colliders.push(c));
      const pm = plaza.material as THREE.MeshStandardMaterial;
      pm.map = park.lawn;
      pm.roughness = 0.95;
      pm.needsUpdate = true;
    }
    // Cidade do México: casario colonial, rua de pedra com papel picado, arco amarelo e montanhas
    if (colonial) {
      buildColonial(scene, animators, quality === 'low').colliders.forEach((c) => colliders.push(c));
      const arch = yellowArch();
      arch.position.set(Math.sin(ARCH_A) * 22, 0, Math.cos(ARCH_A) * 22);
      arch.rotation.y = ARCH_A;
      scene.add(arch);
      for (const sg of [-1, 1]) {
        const px = arch.position.x + Math.cos(ARCH_A) * 4.4 * sg;
        const pz = arch.position.z - Math.sin(ARCH_A) * 4.4 * sg;
        colliders.push({ pos: new THREE.Vector2(px, pz), rot: ARCH_A, minX: -1.2, maxX: 1.2, minZ: -1.4, maxZ: 1.4 });
      }
    }
    if (manhattan) buildManhattan(scene, animators, quality === 'low').colliders.forEach((c) => colliders.push(c));
    // peças do horizonte de cada cidade (pontes, montanhas, estádio...), do lado oposto ao bairro
    let setAngles: number[] = [];
    if (LEAN) { const [cxa, cza] = doorPosition('cidade'); setAngles = addCitySet(currentCityId(), scene, Math.atan2(cxa, cza) + Math.PI, animators); }
    // megacidade ao fundo
    const srnd = mulberry(7);
    for (let i = 0; i < theme.towerCount; i++) {
      const a = (i / theme.towerCount) * Math.PI * 2 + srnd() * 0.08;
      const r = 92 + srnd() * 45;
      const tw = makeSkylineTower(srnd, { tints: theme.towerTints, neon: theme.neon, height: theme.towerHeight, night: theme.night });
      decorateSkyline(tw, theme.style, srnd);
      const [cxx, czz] = doorPosition('cidade');
      const da = Math.atan2(Math.sin(a - Math.atan2(cxx, czz)), Math.cos(a - Math.atan2(cxx, czz)));
      if (Math.abs(da) < 0.55) continue; // não esconder o bairro atrás dos arranha-céus
      if (setAngles.some((sa) => Math.abs(Math.atan2(Math.sin(a - sa), Math.cos(a - sa))) < 0.3)) continue; // espaço para a ponte/estádio da cidade
      tw.position.set(Math.sin(a) * (r + 15), 0, Math.cos(a) * (r + 15));
      scene.add(tw);
    }
    // monotrilho elevado com trem
    const railR = 48;
    const rail = new THREE.Mesh(new THREE.TorusGeometry(railR, 0.35, 8, 160), metal('#e2e8f0'));
    rail.rotation.x = Math.PI / 2;
    rail.position.y = 9;
    scene.add(rail);
    const railGlow = new THREE.Mesh(new THREE.TorusGeometry(railR, 0.08, 6, 160), neon('#38bdf8', 1.5));
    railGlow.rotation.x = Math.PI / 2;
    railGlow.position.y = 8.6;
    scene.add(railGlow);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const pillarR = cylM(0.3, 0.45, 9, facade('#f1f5f9'), 12);
      pillarR.position.set(Math.sin(a) * railR, 4.5, Math.cos(a) * railR);
      if (district?.inside(pillarR.position.x, pillarR.position.z)) continue;
      if (!ownCity && !plan) scene.add(pillarR);
    }
    const train = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const car = new THREE.Mesh(new THREE.CapsuleGeometry(0.9, 3.2, 6, 16), new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.4, roughness: 0.25 }));
      car.rotation.z = Math.PI / 2;
      car.position.x = k * 4.6;
      train.add(car);
      const win = new THREE.Mesh(new THREE.CapsuleGeometry(0.5, 2.6, 4, 12), glass('#38bdf8'));
      win.rotation.z = Math.PI / 2;
      win.position.set(k * 4.6, 0.25, 0);
      win.scale.set(1, 1, 1.85);
      train.add(win);
    }
    scene.add(train);
    if (ownCity || plan) [rail, railGlow, train].forEach((o) => (o.visible = false));
    // carros voadores
    const cars = ['#f43f5e', '#f8fafc', '#facc15', '#22d3ee', '#a78bfa'].map((c, i) => {
      const car = makeFlyingCar(c);
      if (!ownCity) scene.add(car);
      return { car, r: 34 + i * 9, h: 16 + i * 3.5, speed: (0.08 + i * 0.015) * (i % 2 ? 1 : -1), a: i * 1.3 };
    });

    // nuvens
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 8; i++) {
      const c = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(2 + rnd() * 1.5, 10, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }));
        puff.position.set(k * 2.2, rnd(), rnd());
        c.add(puff);
      }
      c.position.set(-60 + rnd() * 120, 52 + rnd() * 10, -60 + rnd() * 120); // bem acima da câmera aérea: não tapam a visão
      scene.add(c);
      clouds.push(c);
    }

    // ---------- ciclo de dia e noite: 2 min de dia, 2 min de noite ----------
    const starGeo = new THREE.BufferGeometry();
    {
      const pts: number[] = [];
      for (let i = 0; i < 500; i++) {
        const a = rnd() * Math.PI * 2, e = 0.12 + rnd() * 1.3;
        pts.push(Math.cos(a) * Math.cos(e) * 380, Math.sin(e) * 380, Math.sin(a) * Math.cos(e) * 380);
      }
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    }
    const starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);
    const DAY_GENERIC = { skyTop: '#2f7fe0', skyBottom: '#d8f0ff', fog: '#bfe6ff', sun: '#fff7ed', sunIntensity: 2.3, hemi: 0.75, exposure: 0.93 };
    const dayPal = theme.night ? DAY_GENERIC : { skyTop: theme.skyTop, skyBottom: theme.skyBottom, fog: theme.fog, sun: theme.sun, sunIntensity: theme.sunIntensity, hemi: theme.hemi, exposure: theme.exposure };
    const nightPal = theme.night
      ? { skyTop: theme.skyTop, skyBottom: theme.skyBottom, fog: theme.fog, sun: theme.sun, sunIntensity: theme.sunIntensity * 0.6, hemi: theme.hemi * 0.8, exposure: theme.exposure }
      : { skyTop: '#040818', skyBottom: '#141d45', fog: '#111a3d', sun: '#9fb2ff', sunIntensity: 0.28, hemi: 0.2, exposure: 0.8 };
    const cA = new THREE.Color(), cB = new THREE.Color();
    const mixC = (out: THREE.Color, a: string, b: string, k: number) => out.copy(cA.set(a)).lerp(cB.set(b), k);
    const hemiDay = new THREE.Color(theme.night ? '#e0f2fe' : hemiL.color.getHex()), hemiNight = new THREE.Color('#6d7fd6');
    let lastNightK = -1;
    // à noite, janelas, letreiros, postes e neons brilham mais
    let glowMats: [THREE.MeshStandardMaterial, number][] | null = null;
    const collectGlow = () => {
      const seen = new Set<THREE.Material>();
      const list: [THREE.MeshStandardMaterial, number][] = [];
      scene.traverse((o) => {
        const mm = (o as THREE.Mesh).material;
        if (!mm) return;
        for (const m of Array.isArray(mm) ? mm : [mm]) {
          const sm = m as THREE.MeshStandardMaterial;
          if (seen.has(m) || !sm.isMeshStandardMaterial || !(sm.emissiveIntensity > 0) || sm.emissive.getHex() === 0 || sm.emissiveMap) continue;
          seen.add(m);
          list.push([sm, sm.emissiveIntensity]);
        }
      });
      glowMats = list;
      lastNightK = -1;
    };
    const applyDayNight = () => {
      const k = nightAmount();
      if (Math.abs(k - lastNightK) < 0.002) return;
      lastNightK = k;
      glowMats?.forEach(([m, base]) => (m.emissiveIntensity = base * (1 + 1.3 * k)));
      mixC(skyMat.uniforms.top.value, dayPal.skyTop, nightPal.skyTop, k);
      mixC(skyMat.uniforms.bottom.value, dayPal.skyBottom, nightPal.skyBottom, k);
      mixC(scene.background as THREE.Color, dayPal.skyBottom, nightPal.skyBottom, k);
      mixC((scene.fog as THREE.Fog).color, dayPal.fog, nightPal.fog, k);
      mixC(sun.color, dayPal.sun, nightPal.sun, k);
      sun.intensity = dayPal.sunIntensity + (nightPal.sunIntensity - dayPal.sunIntensity) * k;
      hemiL.intensity = dayPal.hemi + (nightPal.hemi - dayPal.hemi) * k;
      hemiL.color.copy(hemiDay).lerp(hemiNight, k);
      renderer.toneMappingExposure = dayPal.exposure + (nightPal.exposure - dayPal.exposure) * k;
      scene.environmentIntensity = 0.45 - 0.37 * k;
      starMat.opacity = Math.max(0, k * 1.2 - 0.2);
      stars.visible = k > 0.05;
      clouds.forEach((c) => c.children.forEach((m) => mixC(((m as THREE.Mesh).material as THREE.MeshStandardMaterial).color, '#ffffff', '#475569', k * 0.8)));
    };
    applyDayNight();

    // moradores (NPCs) caminhando pela cidade toda
    const central = centralGraph(doors, RING_ORDER.filter((e) => e !== 'cidade'));
    const graph = streetRes ? streetRes.graph : { nodes: [...central.nodes], edges: [...central.edges], stops: [...central.stops] };
    if (district) {
      const off = graph.nodes.length;
      district.nodes.forEach((n) => graph.nodes.push(n));
      district.edges.forEach(([u, v]) => graph.edges.push([u + off, v + off]));
      district.stops.forEach((k) => graph.stops.push(k + off));
      district.doors.forEach((d) => {
        graph.nodes.push(new THREE.Vector2(d.x + d.dx * 1.4, d.z + d.dz * 1.4));
        const k = graph.nodes.length - 1;
        // liga a porta ao ponto mais próximo do bairro
        let best = off;
        let bd = Infinity;
        for (let i = off; i < off + district!.nodes.length; i++) {
          const dd = graph.nodes[i].distanceTo(graph.nodes[k]);
          if (dd < bd) {
            bd = dd;
            best = i;
          }
        }
        graph.edges.push([k, best]);
        graph.stops.push(k);
      });
      const [cx0, cz0] = doorPosition('cidade');
      graph.edges.push([district.entryNode + off, central.ringNode(Math.atan2(cx0, cz0))]);
    }
    // moedas com cifrão flutuando sobre as portas onde é preciso entrar
    {
      for (const d of doors) {
        const coin = makeCoinSprite();
        const baseY = d.id.startsWith('escape') ? 6 : d.id === 'portal2' ? 6.2 : 7.2;
        coin.position.set(d.x + d.dx * 1.2, baseY, d.z + d.dz * 1.2);
        coin.userData.env = d.id;
        coin.userData.coin = true;
        scene.add(coin);
        clickables.push(coin);
        // missão feita no prédio: a moeda gira, sobe, toca um som e vira dinheiro para o jogador
        const key = `${currentCityId()}:${d.id}`;
        let collectT = -1;
        animators.push((t) => {
          const gs = useGame.getState();
          if (collectT < 0 && (gs.coinsTaken ?? []).includes(key)) { coin.visible = false; return; }
          if (collectT < 0 && (gs.coinsPending ?? []).includes(key)) {
            collectT = t;
            gs.takeCoin(key);
            if (gs.settings.sound) coinChime();
            earn(COIN_REWARD, translate('Moeda do prédio recolhida: missão cumprida!'));
          }
          if (collectT >= 0) {
            const e = (t - collectT) / 1.1;
            if (e >= 1) { coin.visible = false; return; }
            coin.position.y = baseY + e * 4;
            const k = 2.6 * (1 + e * 0.6) * (1 - e * e);
            coin.scale.set(k * Math.abs(Math.cos(e * 18)) + 0.05, k, 1);
            (coin.material as THREE.SpriteMaterial).opacity = 1 - e * e;
            return;
          }
          coin.visible = true; // moeda em toda porta que se pode entrar
          coin.position.y = baseY + Math.sin(t * 2.4 + d.x) * 0.45;
          const k = 1 + Math.sin(t * 3 + d.z) * 0.08;
          coin.scale.set(2.6 * k, 2.6 * k, 1);
        });
      }
    }
    // moradores: visual próprio de cada cidade (semente pela cidade) e nunca repetido
    const cs = [...(currentCityId() || theme.style)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 100000;
    const lookGen = colonial ? mexicanLook : theme.people === 'eastasian' ? eastAsianLook : theme.people === 'german' ? germanLook : randomLook;
    const citizens = createCitizens(scene, graph, COUNTRY_SEED[theme.style] ?? 1, (k) => lookGen(cs * 977 + k * 37 + 11));
    clickables.push(...citizens.objects);

    // jogador
    const rig = makeCharacter(propsRef.current.avatar);
    rigRef.current = rig;
    rig.group.position.set(lastPos.x, 0, lastPos.z);
    rig.group.rotation.y = lastPos.rot;
    scene.add(rig.group);
    const nameLabel = makeLabel(propsRef.current.name, { bg: '#1e3a8a', fg: '#ffffff', border: '#fbbf24', size: 0.7 });
    nameLabel.position.y = 3.9;
    rig.group.add(nameLabel);
    nameLabelRef.current = nameLabel;
    // farol do próximo passo
    const beaconG = new THREE.Group();
    const bPillar = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 40, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
    bPillar.position.y = 20;
    beaconG.add(bPillar);
    const bArrow = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 24), new THREE.MeshBasicMaterial({ color: '#fde047', toneMapped: false }));
    bArrow.rotation.x = Math.PI;
    bArrow.position.y = 8;
    beaconG.add(bArrow);
    const bRing = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.9, 40), new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.85, toneMapped: false }));
    bRing.rotation.x = -Math.PI / 2;
    bRing.position.y = 0.07;
    beaconG.add(bRing);
    beaconG.visible = false;
    scene.add(beaconG);
    // seta no chão apontando o caminho
    const guideArrow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.2, 3), new THREE.MeshBasicMaterial({ color: '#fde047', toneMapped: false }));
    guideArrow.rotation.x = -Math.PI / 2;
    const guideHolder = new THREE.Group();
    guideHolder.add(guideArrow);
    guideArrow.position.z = -2.2;
    scene.add(guideHolder);

    // marcador de destino
    const marker = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.75, 24), new THREE.MeshBasicMaterial({ color: '#fbbf24', transparent: true, opacity: 0.9 }));
    // trilha de pontos amarelos no chão mostrando o caminho até o destino
    const trail: THREE.Mesh[] = [];
    { const g = new THREE.CircleGeometry(0.2, 12); g.rotateX(-Math.PI / 2); const m = new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.95 });
      for (let k = 0; k < 70; k++) { const d = new THREE.Mesh(g, m); d.visible = false; d.position.y = 0.07; scene.add(d); trail.push(d); } }
    const drawTrail = (px: number, pz: number, tg: THREE.Vector3 | null, rt: THREE.Vector3[], tt: number) => {
      let n = 0;
      if (tg) {
        const pts = [new THREE.Vector3(px, 0, pz), tg, ...rt];
        for (let a = 0; a < pts.length - 1 && n < trail.length; a++) {
          const A = pts[a], B = pts[a + 1], len = Math.hypot(B.x - A.x, B.z - A.z), steps = Math.max(1, Math.floor(len / 1.1));
          for (let k = 0; k < steps && n < trail.length; k++) { const f = k / steps; const d = trail[n++]; d.position.set(A.x + (B.x - A.x) * f, 0.07, A.z + (B.z - A.z) * f); d.visible = true; const sc = 0.8 + 0.3 * Math.sin(tt * 5 - n * 0.7); d.scale.set(sc, 1, sc); }
        }
      }
      for (; n < trail.length; n++) trail[n].visible = false;
    };
    marker.rotation.x = -Math.PI / 2;
    marker.position.y = 0.06;
    marker.visible = false;
    scene.add(marker);

    // jogadores remotos
    const remotes = new Map<string, { rig: CharacterRig; label: THREE.Sprite; tx: number; tz: number; trot: number; moving: boolean; avatarKey: string }>();

    // ---------- entrada ----------
    const keys = new Set<string>();
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.type === 'keydown') {
        keys.add(e.key.toLowerCase());
        if (e.key.toLowerCase() === 'j' && !e.repeat && !e.ctrlKey && !e.metaKey) moveFlags.jump = true;
        if ((e.key.toLowerCase() === 'q' || e.key.toLowerCase() === 'e') && !e.repeat && !e.ctrlKey && !e.metaKey) turnCamera(e.key.toLowerCase() === 'q' ? 1 : -1);
      } else keys.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKey);
    const blur = () => keys.clear();
    window.addEventListener('blur', blur);

    const jumpSt = { y: 0, v: 0 };
    if (typeof navigator !== 'undefined' && navigator.webdriver) {
      // gancho só para testes automatizados
      (window as unknown as Record<string, unknown>).__iwTest = { doors, jump: jumpSt, teleport: (x: number, z: number) => { rig.group.position.x = x; rig.group.position.z = z; }, face: (yaw: number) => { rig.group.rotation.y = yaw; fpYaw = yaw; }, hideCitizens: () => citizens.objects.forEach((o) => { o.scale.setScalar(0.0001); }), cam: (yaw: number) => { moveFlags.camYaw = yaw; }, camRH: (r: number, h: number, ly = 1.5) => { camR = r; camH = h; camLookY = ly; }, camPose: (p: number[] | null) => { camPose = p; }, pos: () => [rig.group.position.x, rig.group.position.z], walk: (id: PlaceId) => { input.current.walkTo = id; }, hit: (x: number, z: number) => collide(x, z), cols: (x: number, z: number) => colliders.filter((c) => { const cs = Math.cos(-c.rot), sn = Math.sin(-c.rot); const lx = (x - c.pos.x) * cs + (z - c.pos.y) * sn; const lz = -(x - c.pos.x) * sn + (z - c.pos.y) * cs; return lx > c.minX - 0.5 && lx < c.maxX + 0.5 && lz > c.minZ - 0.5 && lz < c.maxZ + 0.5; }).map((c) => [c.pos.x, c.pos.y, c.rot, c.minX, c.maxX, c.minZ, c.maxZ].map((v) => +v.toFixed(2))) };
    }
    let target: THREE.Vector3 | null = null;
    let route: THREE.Vector3[] = [];
    let autoEnter: PlaceId | null = null;
    let walkFinal: THREE.Vector3 | null = null;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let down: { x: number; y: number; t: number } | null = null;
    let fpYaw = lastPos.rot;
    let fpPitch = 0;
    let lookLast: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, t: Date.now() };
      lookLast = { x: e.clientX, y: e.clientY };
    };
    const onLook = (e: PointerEvent) => {
      if (!lookLast || !propsRef.current.firstPerson || propsRef.current.paused) return;
      // só gira o olhar enquanto o botão/dedo está apertado (senão a visão derivava sozinha ao mover o mouse)
      if (e.pointerType === 'mouse' && !(e.buttons & 1)) {
        lookLast = null;
        return;
      }
      fpYaw -= (e.clientX - lookLast.x) * 0.005;
      fpPitch = Math.max(-0.35, Math.min(0.35, fpPitch - (e.clientY - lookLast.y) * 0.003));
      rig.group.rotation.y = fpYaw;
      lookLast = { x: e.clientX, y: e.clientY };
    };
    renderer.domElement.addEventListener('pointermove', onLook);
    renderer.domElement.addEventListener('pointerleave', () => (lookLast = null));
    const onUp = (e: PointerEvent) => {
      lookLast = null;
      if (!down || propsRef.current.paused) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 10) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hitB = raycaster.intersectObjects(clickables, true)[0];
      const hitEnv = hitB?.object.userData.env as string | undefined;
      const hitCitizen = hitB?.object.userData.citizen as string | undefined;
      const hitShop = hitB?.object.userData.shop as string | undefined;
      const shopSpot = hitShop ? district?.shops.find((sh) => sh.id === hitShop) : undefined;
      const citizenPos = hitCitizen ? citizens.positionOf(hitCitizen) : null;
      const hitDoor = hitEnv ? doors.find((dd) => dd.id === hitEnv) : undefined;
      autoEnter = null;
      if (citizenPos) {
        target = new THREE.Vector3(citizenPos.x + 1.2, 0, citizenPos.y + 1.2);
      } else if (shopSpot) {
        target = new THREE.Vector3(shopSpot.x, 0, shopSpot.z);
      } else if (hitDoor) {
        target = new THREE.Vector3(hitDoor.x + hitDoor.dx * 0.8, 0, hitDoor.z + hitDoor.dz * 0.8);
        autoEnter = hitB?.object.userData.coin ? hitDoor.id : null;
      } else if (hitEnv === 'arco' && archFront) {
        target = archFront.clone();
      } else {
        const hit = raycaster.intersectObject(ground)[0];
        if (hit) target = hit.point.clone().setY(0);
      }
      if (target) {
        // clicou dentro da fonte, de um banco ou de um prédio: o destino vai para a beirada (antes o boneco ficava rodando a fonte sem parar)
        const fr = Math.hypot(target.x, target.z);
        if (fr < FOUNTAIN_R + 0.6) { const k = (FOUNTAIN_R + 0.6) / Math.max(fr, 0.001); target.set(fr > 0.001 ? target.x * k : FOUNTAIN_R + 0.6, 0, fr > 0.001 ? target.z * k : 0); }
        const [ox, oz] = collide(target.x, target.z);
        target.set(ox, 0, oz);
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
    let lastNear: PlaceId | null = null;
    let lastSpot = '';
    const camOffset = new THREE.Vector3(17, 31, 29);
    let camR = Math.hypot(17, 29), camH = 31;
    let camLookY = 1.5;
    let camPose: number[] | null = null; // só nos testes: câmera posta à mão (fotos da apresentação)
    let camYaw = moveFlags.camYaw;
    const camTarget = new THREE.Vector3();
    const tmp = new THREE.Vector2();

    const collide = (x: number, z: number): [number, number] => {
      // fonte central: colisor circular
      const fr = Math.hypot(x, z);
      if (fr < FOUNTAIN_R) {
        const k = FOUNTAIN_R / Math.max(fr, 0.001);
        x = fr > 0.001 ? x * k : FOUNTAIN_R;
        z = fr > 0.001 ? z * k : 0;
      }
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
      // moradores sólidos: não dá para atravessar as pessoas
      for (const q of citizens.positions()) {
        const ddx = x - q.x, ddz = z - q.y, dd = Math.hypot(ddx, ddz);
        if (dd < 1.0) {
          if (dd > 0.001) { x = q.x + (ddx / dd) * 1.0; z = q.y + (ddz / dd) * 1.0; }
          else x = q.x + 1.0;
        }
      }
      const r = Math.hypot(x, z);
      const lim = district?.inside(x, z) || (x > 120 && Math.abs(z) < 50) ? 400 : 70;
      if (r > lim) {
        x *= lim / r;
        z *= lim / r;
      }
      return [x, z];
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      // setas azuis (para onde ir) e cadeados (ainda bloqueado)
      for (const m of markersRef.current) {
        if (m.kind === 'arrow') {
          m.obj.position.y = m.y + Math.sin(t * 3) * 0.7;
          m.obj.rotation.y = t * 1.6;
        } else m.obj.rotation.y = Math.sin(t * 0.8) * 0.5;
      }
      const p = propsRef.current;
      const pl = rig.group.position;

      // direção de movimento
      let mx = 0;
      let mz = 0;
      if (!p.paused && p.firstPerson) {
        // primeira pessoa: sempre anda para onde você está olhando.
        // W/S ou ↑/↓ = frente/trás · A/D = passo para o lado · ←/→ = virar · arrastar a tela/mouse = olhar
        let fwd = 0;
        let side = 0;
        let turn = 0;
        if (keys.has('w') || keys.has('arrowup')) fwd += 1;
        if (keys.has('s') || keys.has('arrowdown')) fwd -= 1;
        if (keys.has('a')) side -= 1;
        if (keys.has('d')) side += 1;
        if (keys.has('arrowleft')) turn += 1;
        if (keys.has('arrowright')) turn -= 1;
        const j = input.current.joy;
        if (Math.abs(j.x) + Math.abs(j.y) > 0.15) {
          fwd += -j.y;
          // no celular o joystick para os lados vira o corpo suavemente (e anda junto)
          if (Math.abs(j.x) > 0.35) turn += -Math.sign(j.x) * (Math.abs(j.x) - 0.35) * 1.4;
        }
        fpYaw += turn * dt * 2.2;
        if (Math.abs(fwd) > 0.05 || Math.abs(side) > 0.05) {
          // frente = (sin yaw, cos yaw); direita = (-cos yaw, sin yaw)
          mx = Math.sin(fpYaw) * fwd - Math.cos(fpYaw) * side;
          mz = Math.cos(fpYaw) * fwd + Math.sin(fpYaw) * side;
          target = null;
        }
      }
      if (!p.paused) {
        if (!p.firstPerson) {
        if (keys.has('w') || keys.has('arrowup')) mz -= 1;
        if (keys.has('s') || keys.has('arrowdown')) mz += 1;
        if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
        if (keys.has('d') || keys.has('arrowright')) mx += 1;
        const j = input.current.joy;
        if (Math.abs(j.x) + Math.abs(j.y) > 0.15) {
          mx += j.x;
          mz += j.y;
        }
        }
        if (input.current.teleport) {
          if (input.current.teleport === 'street') { pl.x = ESCAPE_SPOTS.entry.x; pl.z = ESCAPE_SPOTS.entry.z; rig.group.rotation.y = ESCAPE_SPOTS.entry.rot; }
          else { const sp = spawnPoint(); pl.x = sp.x; pl.z = sp.z; rig.group.rotation.y = sp.rot; }
          input.current.teleport = null;
          target = null;
        }
        if (input.current.walkTo) {
          const d = doors.find((dd) => dd.id === input.current.walkTo);
          if (d) { const fin = new THREE.Vector3(d.x + d.dx * 0.8, 0, d.z + d.dz * 0.8); route = planRoute(pl.x, pl.z, fin); target = route.shift() ?? fin; walkFinal = fin; autoEnter = input.current.enter ? d.id : null; }
          else if (input.current.walkTo === 'cidade' && archFront) target = archFront.clone();
          if (target) {
            marker.position.set((walkFinal ?? target).x, 0.06, (walkFinal ?? target).z);
            marker.visible = true;
          }
          input.current.walkTo = null; input.current.enter = false;
        }
      }
      if (mx || mz) {
        target = null;
        route = [];
        autoEnter = null;
        marker.visible = false;
      } else if (target) {
        tmp.set(target.x - pl.x, target.z - pl.z);
        const dist = tmp.length();
        if (dist < (route.length ? 0.9 : 0.3)) {
          if (route.length) target = route.shift()!;
          else { target = null; walkFinal = null; marker.visible = false; }
        } else {
          mx = tmp.x / dist;
          mz = tmp.y / dist;
          // contorna a fonte quando o caminho reto passa por ela
          const pr = Math.hypot(pl.x, pl.z);
          // só contorna se a linha reta até o destino cruzar a fonte
          const sx = target.x - pl.x, sz = target.z - pl.z;
          const u = Math.max(0, Math.min(1, -(pl.x * sx + pl.z * sz) / Math.max(sx * sx + sz * sz, 1e-6)));
          const crosses = Math.hypot(pl.x + sx * u, pl.z + sz * u) < FOUNTAIN_R + 0.3;
          if (crosses && pr < FOUNTAIN_R + 1.6 && mx * -pl.x + mz * -pl.z > 0) {
            const side = pl.x * mz - pl.z * mx >= 0 ? 1 : -1;
            const tx = (-pl.z / pr) * side;
            const tz = (pl.x / pr) * side;
            mx = tx * 0.85 + mx * 0.15;
            mz = tz * 0.85 + mz * 0.15;
          }
        }
      }
      if (!target && (mx || mz) && !p.firstPerson) {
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
        const spd = SPEED * (isRunning(keys) ? RUN_MULT : 1);
        const nx = pl.x + (mx / len) * spd * k * dt;
        const nz = pl.z + (mz / len) * spd * k * dt;
        const [cx, cz] = collide(nx, nz);
        if (target && Math.hypot(cx - nx, cz - nz) > 0.001 && Math.hypot(cx - pl.x, cz - pl.z) < 0.002) {
          target = null; // preso
          marker.visible = false;
        }
        pl.x = cx;
        pl.z = cz;
        const want = Math.atan2(mx, mz);
        if (p.firstPerson && !target) {
          // a câmera manda: o corpo acompanha o olhar (andar de lado não gira a visão)
          rig.group.rotation.y = fpYaw;
        } else {
          let diff = want - rig.group.rotation.y;
          diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          rig.group.rotation.y += diff * Math.min(1, dt * 12);
          if (p.firstPerson) fpYaw = rig.group.rotation.y; // indo sozinho até um lugar: olha para o caminho
        }
      } else if (p.firstPerson) {
        rig.group.rotation.y = fpYaw;
      }
      const jumpY = stepJump(jumpSt, dt);
      rig.group.position.y = jumpY;
      const yawC = Math.atan2(camOffset.x, camOffset.z);
      animateCharacter(rig, t, moving, moving ? (mx * Math.cos(yawC) - mz * Math.sin(yawC)) / (len || 1) : 0);
      lastPos.x = pl.x;
      lastPos.z = pl.z;
      lastPos.rot = rig.group.rotation.y;

      // porta mais próxima
      let near: PlaceId | null = null;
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
      input.current.walking = !!target;
      drawTrail(pl.x, pl.z, target, route, performance.now() / 1000);
      if (autoEnter && near === autoEnter && !target) {
        const id = autoEnter;
        autoEnter = null;
        p.onEnterPlace?.(id);
      }
      // fachada de empresa ou morador por perto
      let spot: { kind: 'shop' | 'npc'; id: string; name: string } | null = null;
      if (!near) {
        const nn = citizens.nearest(pl);
        let sd = nn ? nn.dist : 2.6;
        if (nn) spot = { kind: 'npc', id: nn.id, name: nn.name };
        for (const sh of district?.shops ?? []) {
          const dd = Math.hypot(sh.x - pl.x, sh.z - pl.z);
          if (dd < sd) {
            sd = dd;
            spot = { kind: 'shop', id: sh.id, name: sh.name };
          }
        }
      }
      const spotKey = spot ? spot.kind + spot.id : '';
      if (spotKey !== lastSpot) {
        lastSpot = spotKey;
        p.onNearSpot?.(spot);
      }

      // farol e seta-guia
      const bt = p.beacon;
      const bd = camPose ? null : bt === 'cidade' ? archFront : bt ? doors.find((dd) => dd.id === bt) : null;
      if (bd) {
        const bx = 'dx' in bd ? bd.x + bd.dx * 0.8 : bd.x;
        const bz = 'dx' in bd ? bd.z + bd.dz * 0.8 : bd.z;
        beaconG.visible = true;
        beaconG.position.set(bx, 0, bz);
        bArrow.position.y = 8 + Math.sin(t * 3) * 0.6;
        bArrow.rotation.y = t * 2;
        bRing.scale.setScalar(1 + Math.sin(t * 3) * 0.12);
        const far = Math.hypot(bx - pl.x, bz - pl.z) > 5;
        guideHolder.visible = far;
        guideHolder.position.set(pl.x, 0.15, pl.z);
        guideHolder.rotation.y = Math.atan2(-(bx - pl.x), -(bz - pl.z));
        guideArrow.position.z = -2.2 - Math.abs(Math.sin(t * 3)) * 0.4;
      } else {
        beaconG.visible = false;
        guideHolder.visible = false;
      }

      // câmera: vista de cima (isométrica) ou primeira pessoa
      if (p.firstPerson) {
        rig.group.visible = false;
        const eye = new THREE.Vector3(pl.x, 2.5 + jumpY, pl.z);
        camera.position.copy(eye); // sem atraso: a câmera lenta fazia o caminho parecer torto
        camera.lookAt(eye.x + Math.sin(fpYaw) * 10, 2.5 + jumpY + fpPitch * 10, eye.z + Math.cos(fpYaw) * 10);
        if (camera.fov !== 70) {
          camera.fov = 70;
          camera.near = 0.1;
          camera.updateProjectionMatrix();
        }
      } else {
        rig.group.visible = true;
        fpYaw = rig.group.rotation.y;
        // girar a câmera aérea (botões ⟲ ⟳ ou teclas Q/E)
        let dy = moveFlags.camYaw - camYaw;
        dy = Math.atan2(Math.sin(dy), Math.cos(dy));
        camYaw += dy * Math.min(1, dt * 6);
        camOffset.set(Math.sin(camYaw) * camR, camH, Math.cos(camYaw) * camR);
        camTarget.set(pl.x, camLookY, pl.z);
        const desired = camTarget.clone().add(camOffset);
        camera.position.lerp(desired, Math.min(1, dt * 5));
        camera.lookAt(camTarget);
        if (camPose) { camera.position.set(camPose[0], camPose[1], camPose[2]); camera.lookAt(camPose[3], camPose[4], camPose[5]); }
        if (camera.fov !== 50) {
          camera.fov = 50;
          // vista de cima: a câmera fica longe, então o plano de corte mais distante dá muito mais precisão de profundidade
          // (acaba com as cores "misturando"/piscando onde um piso, faixa ou calçada fica bem em cima de outro)
          camera.near = 2.5;
          camera.updateProjectionMatrix();
        }
      }

      // animações do cenário
      animators.forEach((a) => a(t, dt));
      spout.scale.setScalar(1 + Math.sin(t * 3) * 0.15);
      coinStatue.rotation.z = t;
      coinRing.rotation.x = t * 0.8;
      coinRing.rotation.y = t * 0.5;
      jets.forEach((j, i) => (j.scale.y = 0.85 + Math.sin(t * 4 + i) * 0.2));
      const ta = t * 0.05;
      train.position.set(Math.sin(ta) * railR, 9.9, Math.cos(ta) * railR);
      train.rotation.y = ta + Math.PI;
      cars.forEach((c) => {
        c.a += c.speed * dt;
        c.car.position.set(Math.sin(c.a) * c.r, c.h + Math.sin(t + c.r) * 0.6, Math.cos(c.a) * c.r);
        c.car.rotation.y = c.a + (c.speed > 0 ? 0 : Math.PI);
      });
      clouds.forEach((c, i) => {
        c.position.x += dt * (0.5 + i * 0.05);
        if (c.position.x > 80) c.position.x = -80;
      });
      const yawN = p.firstPerson ? fpYaw + Math.PI : Math.atan2(camOffset.x, camOffset.z);
      setCharacterCameraYaw(yawN);
      citizens.update(t, dt, pl, yawN, p.talkingTo ?? null);

      // jogadores remotos
      const players = useNet.getState().players;
      for (const [id, rp] of Object.entries(players)) {
        let r = remotes.get(id);
        const key = JSON.stringify(rp.avatar);
        if (!r) {
          const rr = makeCharacter(rp.avatar);
          const label = makeLabel(`${rp.name} · Nv ${rp.level}`, { bg: '#7c3aed', fg: '#fff', border: '#fbbf24', size: 0.65 });
          label.position.y = 3.9;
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
        const ddx = (r.tx - g.position.x) * Math.min(1, dt * 10);
        const ddz = (r.tz - g.position.z) * Math.min(1, dt * 10);
        g.position.x += ddx;
        g.position.z += ddz;
        let dr = r.trot - g.rotation.y;
        dr = Math.atan2(Math.sin(dr), Math.cos(dr));
        g.rotation.y += dr * Math.min(1, dt * 10);
        animateCharacter(r.rig, t, r.moving, (ddx * Math.cos(yawC) - ddz * Math.sin(yawC)) * 20);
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
        useNet.getState().sendState({ x: +pl.x.toFixed(2), z: +pl.z.toFixed(2), rot: +rig.group.rotation.y.toFixed(2), moving, env: null });
      }

      if (!glowMats && t > 0.5) collectGlow();
      applyDayNight();
      renderer.render(scene, camera);
      // partes do jogador escondidas atrás de prédios, árvores ou muros aparecem como silhueta (nada de boneco cortado ao meio)
      if (!p.firstPerson) {
        rig.sprite?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry.type !== 'PlaneGeometry') o.layers.enable(1); }); // só o corpo (a sombra no chão não)
        const prevAuto = renderer.autoClear, prevSh = renderer.shadowMap.autoUpdate, prevBg = scene.background;
        renderer.autoClear = false;
        renderer.shadowMap.autoUpdate = false;
        scene.background = null;
        scene.overrideMaterial = xray;
        camera.layers.set(1);
        renderer.render(scene, camera);
        camera.layers.set(0);
        scene.overrideMaterial = null;
        scene.background = prevBg;
        renderer.autoClear = prevAuto;
        renderer.shadowMap.autoUpdate = prevSh;
      }
    };
    const xray = new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.55, depthWrite: false, depthFunc: THREE.GreaterDepth, fog: false });
    loop();

    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      // em telas em pé, afasta a câmera para ver mais
      const portrait = mount.clientHeight > mount.clientWidth;
      camOffset.set(portrait ? 18 : 17, portrait ? 38 : 31, portrait ? 32 : 29);
      camR = Math.hypot(camOffset.x, camOffset.z);
      camH = camOffset.y;
      camOffset.set(Math.sin(camYaw) * camR, camH, Math.cos(camYaw) * camR);
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    onResize();
    window.addEventListener('resize', onResize);
    camera.position.set(lastPos.x + 14, 26, lastPos.z + 24);

    return () => {
      cancelAnimationFrame(raf);
      (glowMats as [THREE.MeshStandardMaterial, number][] | null)?.forEach(([m, base]) => (m.emissiveIntensity = base)); // materiais compartilhados voltam ao normal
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
      pmrem.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.dispose();
      renderer.forceContextLoss();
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
      const label = makeLabel(env.name, { bg: isUnlocked ? '#ffffff' : '#e2e8f0', border: isUnlocked ? env.color : '#64748b', sub: isUnlocked ? undefined : `🔒 ${lockOf ? lockOf(env.id) : `Nível ${env.unlockLevel}`}` });
      label.position.copy(old.position);
      label.userData.key = key;
      scene.remove(old);
      scene.add(label);
      labelsRef.current.set(env.id, label);
    }
  }, [level, unlocked]);

  // seta azul sobre os lugares liberados que você ainda não visitou; cadeado grande nos bloqueados
  const visitedKey = visited.join(',');
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    markersRef.current.forEach((m) => scene.remove(m.obj));
    markersRef.current = [];
    for (const env of ENVS) {
      const lb = labelsRef.current.get(env.id);
      if (!lb) continue;
      const isUnlocked = unlocked(env.id);
      if (isUnlocked && visited.includes(env.id)) continue;
      const g = isUnlocked ? makeBlueArrow(env.id === 'cidade' && !visited.length ? 1.5 : 1) : makePadlock();
      const y = lb.position.y + (isUnlocked ? 4.2 : 3.4);
      g.position.set(lb.position.x, y, lb.position.z);
      scene.add(g);
      markersRef.current.push({ obj: g, y, kind: isUnlocked ? 'arrow' : 'lock' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, unlocked, visitedKey]);

  return <div ref={mountRef} className="world-canvas" />;
}

/** Textura de piso da praça (placas claras com detalhes). */
function pavingTexture(base = '#e8e2d6') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const l = 86 + Math.random() * 8;
      ctx.fillStyle = `hsl(38, 18%, ${l}%)`;
      ctx.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
    }
  ctx.strokeStyle = 'rgba(56,189,248,0.6)';
  ctx.lineWidth = 6;
  for (let r = 80; r < 256; r += 80) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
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


/** Seta azul 3D apontando para baixo: "você pode ir aqui". */
function makeBlueArrow(scale = 1) {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: '#2563eb', emissive: '#1d4ed8', emissiveIntensity: 0.6, roughness: 0.35 });
  const head = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.9, 24), m);
  head.rotation.x = Math.PI;
  head.position.y = -1.1;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.8, 20), m);
  shaft.position.y = 0.7;
  const glow = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.12, 8, 32), new THREE.MeshBasicMaterial({ color: '#93c5fd' }));
  glow.rotation.x = Math.PI / 2;
  glow.position.y = -2.2;
  g.add(head, shaft, glow);
  g.scale.setScalar(scale);
  return g;
}

/** Cadeado 3D grande: "ainda bloqueado". */
function makePadlock() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.1, 1), new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.6, roughness: 0.3 }));
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.24, 10, 24, Math.PI), new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.9, roughness: 0.2 }));
  shackle.position.y = 1.05;
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.05, 12), new THREE.MeshBasicMaterial({ color: '#1f2937' }));
  hole.rotation.x = Math.PI / 2;
  hole.position.y = 0.1;
  g.add(body, shackle, hole);
  g.scale.setScalar(1.25);
  return g;
}
