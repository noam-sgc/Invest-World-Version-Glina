import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type BoardTile = { icon: string; label: string; color: string };

/**
 * Tabuleiro 3D "de mesa": 12 casas em volta de um quadrado de madeira, com uma mini cidade no centro.
 * O peão pula casa por casa, a casa atual brilha, as casas já visitadas ganham moedinhas e,
 * quando `burst` muda, moedas saltam do peão (recompensa). Arraste para girar.
 */
export default function TabBoard3D({ pos, tiles, burst = 0, hint }: { pos: number; tiles: BoardTile[]; burst?: number; hint?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const posRef = useRef(pos);
  const burstRef = useRef(burst);
  posRef.current = pos;
  burstRef.current = burst;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    const w0 = el.clientWidth || 320;
    const h0 = el.clientHeight || 300;
    renderer.setSize(w0, h0);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, w0 / h0, 0.1, 100);
    scene.add(new THREE.HemisphereLight('#fff7e6', '#3b4a6b', 0.95));
    const sun = new THREE.DirectionalLight('#fff', 1.6);
    sun.position.set(6, 12, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera as THREE.OrthographicCamera;
    sc.left = sc.bottom = -8;
    sc.right = sc.top = 8;
    scene.add(sun);
    const rim = new THREE.PointLight('#93c5fd', 18, 30);
    rim.position.set(-6, 5, -6);
    scene.add(rim);

    const bin: { dispose(): void }[] = [];
    const mat = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o });
      bin.push(m);
      return m;
    };
    const geo = <G extends THREE.BufferGeometry>(g: G) => {
      bin.push(g);
      return g;
    };
    const canvasTex = (draw: (c: CanvasRenderingContext2D, s: number) => void, s = 256) => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = s;
      draw(cv.getContext('2d')!, s);
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      bin.push(t);
      return t;
    };

    // ---- base de madeira com moldura e feltro ----
    const wood = canvasTex((c, s) => {
      c.fillStyle = '#8a5a2b';
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 70; i++) {
        c.strokeStyle = `rgba(${60 + Math.random() * 40},${30 + Math.random() * 20},10,${0.15 + Math.random() * 0.2})`;
        c.lineWidth = 1 + Math.random() * 2;
        c.beginPath();
        const y = Math.random() * s;
        c.moveTo(0, y);
        c.bezierCurveTo(s * 0.3, y + 8, s * 0.6, y - 8, s, y + 4);
        c.stroke();
      }
    });
    const frame = new THREE.Mesh(geo(new RoundedBoxGeometry(11.4, 0.7, 11.4, 4, 0.3)), mat('#ffffff', { map: wood, roughness: 0.7 }));
    frame.position.y = -0.4;
    frame.receiveShadow = true;
    scene.add(frame);
    const felt = new THREE.Mesh(
      geo(new THREE.BoxGeometry(10.3, 0.1, 10.3)),
      mat('#ffffff', {
        roughness: 0.95,
        map: canvasTex((c, s) => {
          const g = c.createRadialGradient(s / 2, s / 2, 10, s / 2, s / 2, s * 0.7);
          g.addColorStop(0, '#1f7a4d');
          g.addColorStop(1, '#0f3d2a');
          c.fillStyle = g;
          c.fillRect(0, 0, s, s);
          c.strokeStyle = 'rgba(250,204,21,.55)';
          c.lineWidth = 3;
          c.strokeRect(s * 0.27, s * 0.27, s * 0.46, s * 0.46);
        }),
      }),
    );
    felt.position.y = 0;
    felt.receiveShadow = true;
    scene.add(felt);
    // pés da mesa (sombra suave embaixo)
    const shadowDisc = new THREE.Mesh(geo(new THREE.CircleGeometry(8.5, 40)), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.25 }));
    bin.push(shadowDisc.material as THREE.Material);
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = -0.78;
    scene.add(shadowDisc);

    // ---- casas: perímetro de um quadrado 4x4 = 12 casas ----
    const S = 2.35;
    const cells: [number, number][] = [[0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0], [0, 1], [0, 2]];
    const N = cells.length;
    const at = (i: number) => {
      const [gx, gz] = cells[((i % N) + N) % N];
      return new THREE.Vector3((gx - 1.5) * S, 0, (gz - 1.5) * S);
    };
    const tileGeo = geo(new RoundedBoxGeometry(2.1, 0.32, 2.1, 3, 0.12));
    const topGeo = geo(new THREE.PlaneGeometry(1.86, 1.86));
    const tileMats: THREE.MeshStandardMaterial[] = [];
    const coinStacks: THREE.Group[] = [];
    const coinGeo = geo(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 18));
    const coinMat = mat('#facc15', { metalness: 0.8, roughness: 0.3, emissive: '#7c5a00', emissiveIntensity: 0.25 });
    for (let i = 0; i < N; i++) {
      const t = tiles[i] ?? { icon: '•', label: '', color: '#64748b' };
      const p = at(i);
      const m = mat(t.color, { emissive: t.color, emissiveIntensity: 0 });
      tileMats.push(m);
      const tile = new THREE.Mesh(tileGeo, m);
      tile.position.set(p.x, 0.2, p.z);
      tile.castShadow = tile.receiveShadow = true;
      scene.add(tile);
      const face = canvasTex((c, s) => {
        const g = c.createLinearGradient(0, 0, 0, s);
        g.addColorStop(0, '#ffffff');
        g.addColorStop(1, '#e2e8f0');
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(6, 6, s - 12, s - 12, 26);
        c.fill();
        c.fillStyle = t.color;
        c.beginPath();
        c.roundRect(6, 6, s - 12, 46, [26, 26, 0, 0]);
        c.fill();
        c.fillStyle = '#fff';
        c.font = 'bold 30px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(i === 0 ? 'PARTIDA' : i === N - 1 ? 'CHEGADA' : `CASA ${i}`, s / 2, 30);
        c.font = '96px sans-serif';
        c.fillText(t.icon, s / 2, s / 2 + 14);
        c.fillStyle = '#0f172a';
        c.font = 'bold 24px sans-serif';
        const lbl = t.label.length > 16 ? `${t.label.slice(0, 15)}…` : t.label;
        c.fillText(lbl, s / 2, s - 30);
      });
      const top = new THREE.Mesh(topGeo, mat('#ffffff', { map: face, roughness: 0.6 }));
      top.rotation.x = -Math.PI / 2;
      // a frente da casa olha para fora do tabuleiro (leitura de quem está na borda)
      top.rotation.z = Math.atan2(p.x, p.z);
      top.position.set(p.x, 0.37, p.z);
      top.receiveShadow = true;
      scene.add(top);
      const stack = new THREE.Group();
      for (let k = 0; k < 4; k++) {
        const coin = new THREE.Mesh(coinGeo, coinMat);
        coin.position.set((k % 2) * 0.08, 0.04 + k * 0.075, 0);
        coin.castShadow = true;
        stack.add(coin);
      }
      const corner = p.clone().add(new THREE.Vector3(Math.sign(p.x || 1) * 0.68, 0.36, Math.sign(p.z || 1) * 0.68));
      stack.position.copy(corner);
      stack.visible = false;
      scene.add(stack);
      coinStacks.push(stack);
    }

    // ---- mini cidade no centro ----
    const city = new THREE.Group();
    const winTex = canvasTex((c, s) => {
      c.fillStyle = '#1e293b';
      c.fillRect(0, 0, s, s);
      for (let y = 8; y < s; y += 22) for (let x = 8; x < s; x += 20) {
        c.fillStyle = Math.random() < 0.6 ? '#fde68a' : '#334155';
        c.fillRect(x, y, 11, 13);
      }
    }, 128);
    const towers: [number, number, number, string][] = [[-1.4, -1.1, 2.6, '#3b82f6'], [-0.3, -1.5, 3.6, '#8b5cf6'], [1.2, -1.0, 2.2, '#06b6d4'], [-1.5, 0.6, 1.6, '#f97316'], [1.4, 0.9, 3.0, '#ec4899'], [0.4, 1.5, 1.4, '#22c55e']];
    for (const [x, z, h, col] of towers) {
      const tm = mat(col, { emissive: '#ffffff', emissiveMap: winTex, emissiveIntensity: 0.35, map: winTex });
      const tw = new THREE.Mesh(geo(new RoundedBoxGeometry(0.8, h, 0.8, 2, 0.06)), tm);
      tw.position.set(x, 0.05 + h / 2, z);
      tw.castShadow = tw.receiveShadow = true;
      city.add(tw);
      const cap = new THREE.Mesh(geo(new THREE.ConeGeometry(0.3, 0.5, 4)), mat('#e2e8f0', { metalness: 0.6 }));
      cap.position.set(x, 0.05 + h + 0.25, z);
      cap.rotation.y = Math.PI / 4;
      city.add(cap);
    }
    // moeda gigante girando (o "troféu" do tabuleiro)
    const bigCoin = new THREE.Group();
    const coinFace = canvasTex((c, s) => {
      const g = c.createRadialGradient(s / 2, s / 2, 10, s / 2, s / 2, s / 2);
      g.addColorStop(0, '#fff3b0');
      g.addColorStop(1, '#eab308');
      c.fillStyle = g;
      c.beginPath();
      c.arc(s / 2, s / 2, s / 2 - 2, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#a16207';
      c.lineWidth = 10;
      c.beginPath();
      c.arc(s / 2, s / 2, s / 2 - 22, 0, Math.PI * 2);
      c.stroke();
      c.fillStyle = '#854d0e';
      c.font = 'bold 120px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('$', s / 2, s / 2 + 8);
    });
    const faceM = mat('#ffffff', { map: coinFace, metalness: 0.5, roughness: 0.35 });
    const rimM = mat('#ca8a04', { metalness: 0.9, roughness: 0.3 });
    const big = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.75, 0.75, 0.16, 40)), [rimM, faceM, faceM]);
    big.rotation.x = Math.PI / 2;
    big.castShadow = true;
    bigCoin.add(big);
    bigCoin.position.set(0, 1.5, 0);
    city.add(bigCoin);
    const pedestal = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.45, 0.6, 0.6, 24)), mat('#e2e8f0', { metalness: 0.3 }));
    pedestal.position.y = 0.35;
    pedestal.castShadow = true;
    city.add(pedestal);
    scene.add(city);

    // ---- marcador da casa atual ----
    const ring = new THREE.Mesh(geo(new THREE.TorusGeometry(1.15, 0.06, 10, 48)), new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.9 }));
    bin.push(ring.material as THREE.Material);
    ring.rotation.x = -Math.PI / 2;
    scene.add(ring);

    // ---- peão (torneado) ----
    const pawn = new THREE.Group();
    const prof = [
      [0, 0], [0.48, 0], [0.5, 0.08], [0.42, 0.16], [0.3, 0.2], [0.22, 0.5], [0.16, 0.85], [0.3, 0.92], [0.3, 0.98], [0.14, 1.04],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const pawnM = mat('#2563eb', { metalness: 0.35, roughness: 0.3, emissive: '#1e3a8a', emissiveIntensity: 0.25 });
    const pb = new THREE.Mesh(geo(new THREE.LatheGeometry(prof, 32)), pawnM);
    pb.castShadow = true;
    const ph = new THREE.Mesh(geo(new THREE.SphereGeometry(0.27, 24, 18)), pawnM);
    ph.position.y = 1.25;
    ph.castShadow = true;
    const star = new THREE.Mesh(geo(new THREE.OctahedronGeometry(0.12)), mat('#facc15', { emissive: '#facc15', emissiveIntensity: 0.6 }));
    star.position.y = 1.62;
    pawn.add(pb, ph, star);
    scene.add(pawn);

    // ---- moedas de recompensa (partículas) ----
    type P = { m: THREE.Mesh; v: THREE.Vector3; life: number };
    const parts: P[] = [];
    const spawnBurst = () => {
      for (let k = 0; k < 22; k++) {
        const m = new THREE.Mesh(coinGeo, coinMat);
        m.position.copy(pawn.position).add(new THREE.Vector3(0, 1.2, 0));
        const a = Math.random() * Math.PI * 2;
        const sp = 0.05 + Math.random() * 0.06;
        parts.push({ m, v: new THREE.Vector3(Math.cos(a) * sp, 0.16 + Math.random() * 0.1, Math.sin(a) * sp), life: 70 });
        scene.add(m);
      }
    };

    // ---- animação ----
    let shown = posRef.current; // casa onde o peão está
    let hop = 0; // 0..1 do pulo atual
    let from = at(shown);
    let to = at(shown);
    let lastBurst = burstRef.current;
    const lean = new THREE.Vector3();
    let yaw = Math.atan2(at(shown).x, at(shown).z) + 0.5;
    let drag = false;
    let lastDrag = -999;
    let lx = 0;
    let raf = 0;
    let k = 0;
    const down = (e: PointerEvent) => {
      drag = true;
      lx = e.clientX;
    };
    const up = () => {
      if (drag) lastDrag = k;
      drag = false;
    };
    const mv = (e: PointerEvent) => {
      if (drag) {
        yaw -= (e.clientX - lx) * 0.01;
        lx = e.clientX;
      }
    };
    renderer.domElement.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    renderer.domElement.addEventListener('pointermove', mv);
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth || 320;
      const h = el.clientHeight || 300;
      renderer.setSize(w, h);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    });
    ro.observe(el);
    const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

    const loop = () => {
      raf = requestAnimationFrame(loop);
      k += 1 / 60;
      const target = posRef.current;
      // começa um novo pulo quando há casas pela frente (ou para trás, ao reiniciar)
      if (hop === 0 && shown !== target) {
        from = at(shown);
        shown += target > shown ? 1 : -1;
        to = at(shown);
        hop = 0.0001;
      }
      if (hop > 0) {
        hop = Math.min(1, hop + 0.045);
        const e = hop < 0.5 ? 2 * hop * hop : 1 - Math.pow(-2 * hop + 2, 2) / 2;
        lean.lerpVectors(from, to, e);
        pawn.position.set(lean.x, 0.37 + Math.sin(hop * Math.PI) * 1.1, lean.z);
        const sq = hop > 0.9 ? 1 - (1 - hop) * 2.5 : 1;
        pawn.scale.set(1, Math.max(0.75, sq), 1);
        if (hop >= 1) {
          hop = 0;
          pawn.scale.set(1, 1, 1);
        }
      } else {
        const p = at(shown);
        pawn.position.set(p.x, 0.37 + Math.abs(Math.sin(k * 2.2)) * 0.05, p.z);
      }
      star.rotation.y += 0.05;
      bigCoin.rotation.y += 0.02;
      bigCoin.position.y = 1.5 + Math.sin(k * 1.6) * 0.12;

      // destaque da casa atual + moedinhas nas visitadas
      const cur = at(shown);
      ring.position.set(cur.x, 0.42, cur.z);
      const pulse = 1 + Math.sin(k * 4) * 0.06;
      ring.scale.set(pulse, pulse, pulse);
      tileMats.forEach((m, i) => {
        m.emissiveIntensity = i === shown ? 0.35 + Math.sin(k * 4) * 0.15 : 0;
      });
      coinStacks.forEach((s, i) => {
        s.visible = i > 0 && i < shown;
      });

      if (burstRef.current !== lastBurst) {
        lastBurst = burstRef.current;
        spawnBurst();
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.m.position.add(p.v);
        p.v.y -= 0.008;
        p.m.rotation.x += 0.2;
        p.m.rotation.z += 0.13;
        if (p.m.position.y < 0.4) {
          p.m.position.y = 0.4;
          p.v.y *= -0.35;
          p.v.x *= 0.7;
          p.v.z *= 0.7;
        }
        if (--p.life <= 0) {
          scene.remove(p.m);
          parts.splice(i, 1);
        }
      }

      // câmera: gira devagar para acompanhar o peão (se ninguém arrastou há pouco)
      if (!drag && k - lastDrag > 3) {
        const want = Math.atan2(pawn.position.x, pawn.position.z) + 0.5;
        yaw += wrapAngle(want - yaw) * 0.02;
      }
      const R = 12.5;
      cam.position.set(Math.sin(yaw) * R, 9.2, Math.cos(yaw) * R);
      cam.lookAt(pawn.position.x * 0.25, 0.6, pawn.position.z * 0.25);
      renderer.render(scene, cam);
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointerup', up);
      bin.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
    // as casas só mudam ao trocar de partida
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tiles]);

  return (
    <div ref={ref} className="tab-board" role="img" aria-label={hint}>
      {hint && <small className="tab-board-hint">{hint}</small>}
    </div>
  );
}
