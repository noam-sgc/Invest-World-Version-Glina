import { useState } from 'react';
import * as THREE from 'three';
import Stage3D, { billStack, coinStack, grow, label3, m3 } from './Sim3D';
import { localSymbol, money } from '../utils';

/* ------------------------------------------------------------------ */
/* Juros compostos: três fileiras de pilhas de moedas, ano a ano        */
/* ------------------------------------------------------------------ */
export function InterestScene3D({ ap, s, c }: { ap: number[]; s: number[]; c: number[] }) {
  return (
    <Stage3D
      label="Pilhas de moedas crescendo ano a ano: só guardando, juros simples e juros compostos"
      deps={[ap.join(), s.join(), c.join()]}
      camera={[0, 6.5, 10.5]}
      target={[0, 1.6, 0]}
      height={300}
      build={({ group, onFrame }) => {
        const years = c.length - 1;
        const cols = Math.min(years + 1, 11);
        const idx = Array.from({ length: cols }, (_, k) => Math.round((k / Math.max(1, cols - 1)) * years));
        const max = Math.max(...c, ...s, ...ap, 1);
        const H = 4.4;
        const rows: { data: number[]; color: string; z: number; name: string; kind: 'bill' | 'coin' }[] = [
          { data: ap, color: '#94a3b8', z: -1.6, name: 'Só guardando', kind: 'bill' },
          { data: s, color: '#3b82f6', z: 0, name: 'Juros simples', kind: 'coin' },
          { data: c, color: '#facc15', z: 1.6, name: 'Juros compostos', kind: 'coin' },
        ];
        const items: { o: THREE.Object3D; d: number }[] = [];
        rows.forEach((r, ri) => {
          idx.forEach((y, k) => {
            const x = -5 + (k / Math.max(1, cols - 1)) * 10;
            const h = (r.data[y] / max) * H;
            const o = r.kind === 'coin' ? coinStack(h, r.color, 0.34, localSymbol().replace(/\W/g, '').slice(0, 1) || '$') : billStack(h, '#cbd5e1', 0.7, 0.5);
            o.position.set(x, 0, r.z);
            group.add(o);
            items.push({ o, d: k * 0.06 + ri * 0.15 });
          });
          const lb = label3(r.name, { bg: r.color, color: ri === 2 ? '#1e293b' : '#fff', size: 0.42 });
          lb.position.set(-6.6, 0.4, r.z);
          group.add(lb);
          const end = label3(money(r.data[years]), { bg: '#ffffffee', size: 0.36 });
          end.position.set(5.9, (r.data[years] / max) * H + 0.5, r.z);
          group.add(end);
        });
        idx.forEach((y, k) => {
          const lb = label3(`${y}a`, { size: 0.3, color: '#334155' });
          lb.position.set(-5 + (k / Math.max(1, cols - 1)) * 10, 0.15, 2.7);
          group.add(lb);
        });
        // bola de neve rolando atrás dos compostos
        const ball = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 14), m3('#ffffff', 0, 0.9));
        ball.castShadow = true;
        group.add(ball);
        onFrame((t) => {
          items.forEach(({ o, d }) => grow(o, t, d));
          const k = (t * 0.18) % 1;
          const sc = 0.4 + k * 1.4;
          ball.scale.setScalar(sc);
          ball.position.set(-5 + k * 10, 0.35 * sc, 2.6);
          ball.rotation.z = -t * 3;
        });
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Câmbio: notas locais → dólares → de volta, com a "mordida" do spread */
/* ------------------------------------------------------------------ */
export function FxScene3D({ brl, usd, back, rate }: { brl: number; usd: number; back: number; rate: number }) {
  return (
    <Stage3D
      label="Ida e volta do câmbio: notas locais viram dólares e voltam, com a perda do spread em vermelho"
      deps={[brl, usd, back, rate]}
      camera={[0, 5, 9.5]}
      target={[0, 1.2, 0]}
      build={({ group, onFrame }) => {
        const max = Math.max(brl, back, usd * rate, 1);
        const H = 3.6;
        const sym = localSymbol();
        const a = billStack((brl / max) * H, '#16a34a', 1.5, 0.75, sym.slice(0, 2));
        a.position.set(-4, 0, 0);
        const b = billStack(((usd * rate) / max) * H, '#65a30d', 1.5, 0.75, 'US$');
        b.position.set(0, 0, 0);
        const cH = (back / max) * H;
        const cc = billStack(cH, '#16a34a', 1.5, 0.75, sym.slice(0, 2));
        cc.position.set(4, 0, 0);
        group.add(a, b, cc);
        const lost = Math.max(0, brl - back);
        let loss: THREE.Mesh | null = null;
        if (lost > 0.01) {
          const lh = (lost / max) * H;
          loss = new THREE.Mesh(new THREE.BoxGeometry(1.5, lh, 0.75), new THREE.MeshStandardMaterial({ color: '#ef4444', transparent: true, opacity: 0.55 }));
          loss.position.set(4, cH + lh / 2, 0);
          group.add(loss);
          const ll = label3(`perda ${money(lost)}`, { bg: '#ef4444', color: '#fff', size: 0.36 });
          ll.position.set(4, cH + lh + 0.55, 0);
          group.add(ll);
        } else if (back > brl) {
          const gl = label3(`ganho ${money(back - brl)}`, { bg: '#16a34a', color: '#fff', size: 0.36 });
          gl.position.set(4, cH + 0.6, 0);
          group.add(gl);
        }
        const names = [`Você tem ${money(brl)}`, `Recebe US$ ${usd.toFixed(2)}`, `Volta ${money(back)}`];
        [-4, 0, 4].forEach((x, i) => {
          const l = label3(names[i], { bg: '#ffffffee', size: 0.34 });
          l.position.set(x, 0.3, 1.25);
          group.add(l);
        });
        // setas
        for (const x of [-2, 2]) {
          const arr = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 3), m3('#2563eb'));
          arr.rotation.z = -Math.PI / 2;
          arr.position.set(x + 0.35, 1, 0);
          const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.14), m3('#2563eb'));
          shaft.position.set(x - 0.2, 1, 0);
          group.add(arr, shaft);
        }
        // moedinha viajando de pilha em pilha
        const coin = coinStack(0.1, '#facc15', 0.28);
        group.add(coin);
        onFrame((t) => {
          [a, b, cc].forEach((o, i) => grow(o, t, i * 0.25));
          if (loss) loss.visible = t > 0.9;
          const k = (t * 0.35) % 1;
          coin.position.set(-4 + k * 8, 2.6 + Math.sin(k * Math.PI * 2) * 0.4, 0);
          coin.rotation.x = t * 4;
        });
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Cotas: a empresa como um prédio de cubinhos                         */
/* ------------------------------------------------------------------ */
export function CotaScene3D({ total, owner, mine }: { total: number; owner: number; mine: number }) {
  return (
    <Stage3D
      label="A empresa como um prédio feito de cotas: azul do dono, amarelo suas, cinza à venda"
      deps={[total, owner, mine]}
      camera={[0, 5, 9]}
      target={[0, 2.2, 0]}
      height={320}
      build={({ group, onFrame }) => {
        // prédio: 20 cotas por andar (até 100) ou 40 por andar (mais cotas)
        const cols = total <= 100 ? 5 : 8;
        const rowsPerLayer = total <= 100 ? 4 : 5;
        const cube = total <= 100 ? 0.55 : Math.max(0.22, 0.5 - total / 1600);
        const gap = cube * 1.1;
        const geo = new THREE.BoxGeometry(cube, cube, cube);
        const mats = { owner: m3('#2563eb', 0.1, 0.4), mine: m3('#facc15', 0.5, 0.3), free: m3('#cbd5e1', 0, 0.6) };
        const mineCubes: THREE.Mesh[] = [];
        const all: { m: THREE.Mesh; y: number; d: number }[] = [];
        for (let i = 0; i < total; i++) {
          const kind = i < owner ? 'owner' : i < owner + mine ? 'mine' : 'free';
          const m = new THREE.Mesh(geo, mats[kind]);
          const inLayer = i % (cols * rowsPerLayer);
          const lay = Math.floor(i / (cols * rowsPerLayer));
          const x = (inLayer % cols) - (cols - 1) / 2;
          const z = Math.floor(inLayer / cols) - (rowsPerLayer - 1) / 2;
          const y = cube / 2 + lay * gap;
          m.position.set(x * gap, y, z * gap);
          m.castShadow = true;
          group.add(m);
          all.push({ m, y, d: i * 0.004 });
          if (kind === 'mine') mineCubes.push(m);
        }
        const top = Math.ceil(total / (cols * rowsPerLayer)) * gap;
        const roof = label3(`🏢 Empresa: ${total} cotas`, { bg: '#1e3a8a', color: '#fff', size: 0.45 });
        roof.position.set(0, top + 0.7, 0);
        group.add(roof);
        const pct = label3(`Você: ${((mine / total) * 100).toFixed(1)}%`, { bg: '#facc15', size: 0.42 });
        pct.position.set(0, top + 1.35, 0);
        group.add(pct);
        onFrame((t) => {
          all.forEach(({ m, y, d }) => {
            const k = Math.min(1, Math.max(0, (t - d) / 0.4));
            m.position.y = y + (1 - k) * 4;
            m.visible = k > 0;
          });
          mineCubes.forEach((m, i) => (m.position.y += Math.max(0, Math.sin(t * 3 + i * 0.4)) * 0.08));
        });
      }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Inflação: quantos produtos o mesmo dinheiro compra                  */
/* ------------------------------------------------------------------ */
export function InflationSim3D() {
  const [rate, setRate] = useState(6);
  const [years, setYears] = useState(5);
  const [cash, setCash] = useState(100);
  const price0 = 10;
  const price1 = price0 * Math.pow(1 + rate / 100, years);
  const n0 = Math.floor(cash / price0);
  const n1 = Math.floor(cash / price1);
  return (
    <div className="card-light col s3-card">
      <h3 style={{ margin: 0 }}>🛒 O mesmo dinheiro, carrinhos diferentes</h3>
      <Stage3D
        label="Dois carrinhos: hoje e depois da inflação, com menos produtos"
        deps={[n0, n1, price1.toFixed(2)]}
        camera={[0, 5.5, 9.5]}
        target={[0, 1.2, 0]}
        build={({ group, onFrame }) => {
          const colors = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899'];
          const boxes: { m: THREE.Object3D; d: number }[] = [];
          const cart = (x: number, n: number, title: string) => {
            const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.2, 2.2), m3('#64748b', 0.6, 0.3));
            base.position.set(x, 0.6, 0);
            group.add(base);
            for (const [dx, dz] of [[-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9]]) {
              const w = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 16), m3('#1e293b'));
              w.rotation.x = Math.PI / 2;
              w.position.set(x + dx, 0.22, dz);
              group.add(w);
            }
            const handle = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.06, 8, 24, Math.PI), m3('#94a3b8', 0.7, 0.3));
            handle.position.set(x - 1.8, 1.4, 0);
            handle.rotation.y = Math.PI / 2;
            group.add(handle);
            for (let i = 0; i < n; i++) {
              const geo = i % 3 === 0 ? new THREE.CylinderGeometry(0.22, 0.22, 0.55, 14) : new THREE.BoxGeometry(0.42, 0.55, 0.36);
              const b = new THREE.Mesh(geo, m3(colors[i % colors.length], 0.05, 0.5));
              const col = i % 6;
              const row = Math.floor(i / 6) % 4;
              const lay = Math.floor(i / 24);
              b.position.set(x - 1.25 + col * 0.5, 0.98 + lay * 0.58, -0.75 + row * 0.5);
              b.castShadow = true;
              group.add(b);
              boxes.push({ m: b, d: i * 0.025 });
            }
            const l = label3(title, { bg: '#ffffffee', size: 0.36 });
            l.position.set(x, 0.2, 1.6);
            group.add(l);
          };
          cart(-2.5, Math.min(n0, 72), `Hoje: ${n0} produtos`);
          cart(2.5, Math.min(n1, 72), `Em ${years} anos: ${n1}`);
          onFrame((t) => boxes.forEach(({ m, d }) => grow(m, t, d, 0.3)));
        }}
      />
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
        <label className="field">Dinheiro: {money(cash)}<input type="range" min={20} max={300} step={10} value={cash} onChange={(e) => setCash(+e.target.value)} /></label>
        <label className="field">Inflação ao ano: {rate}%<input type="range" min={0} max={25} value={rate} onChange={(e) => setRate(+e.target.value)} /></label>
        <label className="field">Anos: {years}<input type="range" min={1} max={20} value={years} onChange={(e) => setYears(+e.target.value)} /></label>
      </div>
      <div className="s3-facts">
        <span>🏷️ Produto hoje: <b>{money(price0)}</b></span>
        <span>📈 Em {years} anos: <b>{money(price1)}</b></span>
        <span className="down">🛒 Você perde <b>{n0 - n1}</b> produtos</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Carteira: rosca 3D com a divisão do dinheiro                        */
/* ------------------------------------------------------------------ */
const CLASSES = [
  { k: 'rf', name: 'Renda fixa', color: '#22c55e', risk: 1, ret: 9 },
  { k: 'acoes', name: 'Ações do país', color: '#3b82f6', risk: 3, ret: 13 },
  { k: 'intl', name: 'Internacional', color: '#a855f7', risk: 3.5, ret: 12 },
  { k: 'cotas', name: 'Cotas tokenizadas', color: '#f59e0b', risk: 4.5, ret: 16 },
] as const;

export function PortfolioBuilder3D() {
  const [w, setW] = useState<number[]>([50, 25, 15, 10]);
  const sum = w.reduce((a, b) => a + b, 0) || 1;
  const parts = w.map((x) => x / sum);
  const risk = parts.reduce((a, p, i) => a + p * CLASSES[i].risk, 0);
  const ret = parts.reduce((a, p, i) => a + p * CLASSES[i].ret, 0);
  return (
    <div className="card-light col s3-card">
      <h3 style={{ margin: 0 }}>🧺 Monte sua carteira em 3D</h3>
      <Stage3D
        label="Rosca 3D da carteira: cada fatia é uma classe de investimento"
        deps={[w.join()]}
        camera={[0, 6.5, 8]}
        target={[0, 0.6, 0]}
        build={({ group, onFrame }) => {
          let a0 = 0;
          const slices: { m: THREE.Object3D; d: number }[] = [];
          parts.forEach((p, i) => {
            if (p <= 0.001) return;
            const a1 = a0 + p * Math.PI * 2;
            const sh = new THREE.Shape();
            sh.absarc(0, 0, 3, a0, a1, false);
            sh.absarc(0, 0, 1.5, a1, a0, true);
            const h = 0.5 + CLASSES[i].risk * 0.35;
            const geo = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, curveSegments: 32 });
            geo.rotateX(-Math.PI / 2);
            const mesh = new THREE.Mesh(geo, m3(CLASSES[i].color, 0.1, 0.4));
            const mid = (a0 + a1) / 2;
            mesh.position.set(Math.cos(mid) * 0.12, 0, -Math.sin(mid) * 0.12);
            mesh.castShadow = true;
            group.add(mesh);
            slices.push({ m: mesh, d: i * 0.15 });
            const lb = label3(`${CLASSES[i].name} ${Math.round(p * 100)}%`, { bg: CLASSES[i].color, color: '#fff', size: 0.34 });
            lb.position.set(Math.cos(mid) * 3.9, h + 0.3, -Math.sin(mid) * 3.9);
            group.add(lb);
            a0 = a1;
          });
          const center = label3(`risco ${risk.toFixed(1)}/5`, { bg: '#0f172a', color: '#fff', size: 0.4 });
          center.position.set(0, 1.6, 0);
          group.add(center);
          onFrame((t) => slices.forEach(({ m, d }) => grow(m, t, d)));
        }}
      />
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
        {CLASSES.map((c, i) => (
          <label key={c.k} className="field" style={{ ['--c' as string]: c.color }}>
            <span><span className="legend-dot" style={{ background: c.color }} /> {c.name}: {Math.round(parts[i] * 100)}%</span>
            <input type="range" min={0} max={100} value={w[i]} onChange={(e) => setW(w.map((x, j) => (j === i ? +e.target.value : x)))} />
          </label>
        ))}
      </div>
      <div className="s3-facts">
        <span>⚖️ Risco: <b>{'●'.repeat(Math.round(risk))}{'○'.repeat(5 - Math.round(risk))}</b></span>
        <span>📈 Retorno esperado (fictício): <b>{ret.toFixed(1)}% ao ano</b></span>
        <span>🌍 Fora do país: <b>{Math.round((parts[2] + parts[3]) * 100)}%</b></span>
      </div>
      <div className="notice info small">A altura de cada fatia mostra o risco. Diversificar é não colocar todos os ovos na mesma cesta: misture classes e veja o risco cair.</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Comparador: ação × cota tokenizada × token                          */
/* ------------------------------------------------------------------ */
const TYPES = [
  { k: 'acao', name: 'Ação', icon: '📈', color: '#3b82f6', desc: 'Pedaço de uma empresa listada na bolsa, com regras da bolsa e do órgão regulador.' },
  { k: 'cota', name: 'Cota tokenizada', icon: '🪙', color: '#f59e0b', desc: 'Pedaço de um negócio registrado de forma digital (token), vendido em plataformas autorizadas.' },
  { k: 'token', name: 'Token (cripto)', icon: '🔗', color: '#a855f7', desc: 'Ativo digital que vive numa blockchain; nem sempre representa um negócio real.' },
] as const;
const CRITERIA: { name: string; icon: string; v: [number, number, number]; tip: string }[] = [
  { name: 'Risco', icon: '⚠️', v: [3, 4, 5], tip: 'Tokens oscilam muito; cotas de negócios pequenos também; ações de empresas grandes costumam oscilar menos.' },
  { name: 'Liquidez', icon: '💧', v: [5, 2, 4], tip: 'Liquidez é a facilidade de vender rápido. Ações têm muitos compradores na bolsa; cotas podem demorar.' },
  { name: 'Regulação', icon: '🛡️', v: [5, 3, 2], tip: 'Ações seguem regras rígidas da bolsa. Cotas tokenizadas têm regras próprias; muitos tokens quase nenhuma.' },
  { name: 'Pouco dinheiro', icon: '🪙', v: [3, 5, 5], tip: 'Cotas e tokens podem ser fracionados em valores bem pequenos.' },
  { name: 'Transparência', icon: '🔍', v: [5, 4, 3], tip: 'Empresas da bolsa publicam balanços; no token, o registro é público, mas o projeto nem sempre.' },
];

export function TypesCompare3D() {
  const [sel, setSel] = useState(0);
  return (
    <div className="card-light col s3-card">
      <div className="s3-types">
        {TYPES.map((t) => (
          <div key={t.k} className="s3-type" style={{ ['--c' as string]: t.color }}>
            <span className="s3-type-ico">{t.icon}</span>
            <b>{t.name}</b>
            <small>{t.desc}</small>
          </div>
        ))}
      </div>
      <Stage3D
        label="Gráfico de barras 3D comparando ação, cota tokenizada e token em cinco critérios"
        deps={[sel]}
        camera={[0, 6, 10]}
        target={[0, 1.4, 0]}
        height={320}
        build={({ group, onFrame }) => {
          const bars: { m: THREE.Object3D; d: number }[] = [];
          CRITERIA.forEach((c, ci) => {
            const x = -4.4 + ci * 2.2;
            const on = ci === sel;
            const plate = new THREE.Mesh(new THREE.BoxGeometry(2, 0.12, 2.4), m3(on ? '#fde68a' : '#e2e8f0', 0, 0.7));
            plate.position.set(x, 0.06, 0);
            plate.receiveShadow = true;
            group.add(plate);
            TYPES.forEach((t, ti) => {
              const h = c.v[ti] * 0.75;
              const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, 0.5), m3(t.color, 0.2, 0.35));
              bar.geometry.translate(0, h / 2, 0);
              bar.position.set(x - 0.6 + ti * 0.6, 0.12, 0);
              bar.castShadow = true;
              group.add(bar);
              bars.push({ m: bar, d: ci * 0.08 + ti * 0.05 });
              if (on) {
                const v = label3(`${c.v[ti]}`, { bg: t.color, color: '#fff', size: 0.32 });
                v.position.set(bar.position.x, h + 0.45, 0);
                group.add(v);
              }
            });
            const lb = label3(`${c.icon} ${c.name}`, { bg: on ? '#facc15' : '#ffffffee', size: 0.32 });
            lb.position.set(x, 0.2, 1.6);
            group.add(lb);
          });
          onFrame((t) => bars.forEach(({ m, d }) => grow(m, t, d, 0.5)));
        }}
      />
      <div className="row wrap" style={{ gap: 6, justifyContent: 'center' }}>
        {CRITERIA.map((c, i) => (
          <button key={c.name} className={`chip-btn ${i === sel ? 'on' : ''}`} onClick={() => setSel(i)}>{c.icon} {c.name}</button>
        ))}
      </div>
      <div className="notice info small"><b>{CRITERIA[sel].icon} {CRITERIA[sel].name}:</b> {CRITERIA[sel].tip} (notas de 1 a 5, ilustrativas)</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Comparador: onde o dinheiro cresce mais (renda fixa e bolsa)        */
/* ------------------------------------------------------------------ */
const OPTIONS = [
  { name: 'Colchão', color: '#94a3b8', rate: 0, risk: 'nenhum rendimento' },
  { name: 'Poupança', color: '#22c55e', rate: 6.2, risk: 'baixo' },
  { name: 'Tesouro', color: '#0ea5e9', rate: 10.5, risk: 'baixo' },
  { name: 'CDB', color: '#6366f1', rate: 11, risk: 'baixo (com garantia)' },
  { name: 'Ações', color: '#f59e0b', rate: 13, risk: 'alto (oscila)' },
];

export function GrowthCompare3D() {
  const [P, setP] = useState(1000);
  const [years, setYears] = useState(10);
  const [infl, setInfl] = useState(4.5);
  const vals = OPTIONS.map((o) => P * Math.pow(1 + o.rate / 100, years));
  const real = P * Math.pow(1 + infl / 100, years);
  return (
    <div className="card-light col s3-card">
      <h3 style={{ margin: 0 }}>🏁 Corrida do dinheiro: onde ele cresce mais?</h3>
      <Stage3D
        label="Corrida 3D de pilhas de moedas para cada tipo de investimento, com a linha da inflação"
        deps={[P, years, infl]}
        camera={[0, 6, 10]}
        target={[0, 1.6, 0]}
        height={300}
        build={({ group, onFrame }) => {
          const max = Math.max(...vals, real, 1);
          const H = 4.2;
          const stacks: { m: THREE.Object3D; d: number }[] = [];
          OPTIONS.forEach((o, i) => {
            const x = -4 + i * 2;
            const st = o.name === 'Colchão' ? billStack((vals[i] / max) * H, '#94a3b8', 1.1, 0.6) : coinStack((vals[i] / max) * H, o.color, 0.5);
            st.position.set(x, 0, 0);
            group.add(st);
            stacks.push({ m: st, d: i * 0.12 });
            const lb = label3(o.name, { bg: o.color, color: '#fff', size: 0.36 });
            lb.position.set(x, 0.2, 1.3);
            group.add(lb);
            const v = label3(money(vals[i]), { bg: '#ffffffee', size: 0.32 });
            v.position.set(x, (vals[i] / max) * H + 0.45, 0);
            group.add(v);
          });
          // linha da inflação: abaixo dela, o dinheiro perdeu poder de compra
          const y = (real / max) * H;
          const plane = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.04, 1.6), new THREE.MeshStandardMaterial({ color: '#ef4444', transparent: true, opacity: 0.45 }));
          plane.position.set(0, y, 0);
          group.add(plane);
          const il = label3(`inflação: precisa de ${money(real)}`, { bg: '#ef4444', color: '#fff', size: 0.32 });
          il.position.set(-5.6, y + 0.35, -0.6);
          group.add(il);
          onFrame((t) => {
            stacks.forEach(({ m, d }) => grow(m, t, d));
            plane.visible = t > 0.8;
          });
        }}
      />
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
        <label className="field">Valor: {money(P)}<input type="range" min={100} max={10000} step={100} value={P} onChange={(e) => setP(+e.target.value)} /></label>
        <label className="field">Anos: {years}<input type="range" min={1} max={30} value={years} onChange={(e) => setYears(+e.target.value)} /></label>
        <label className="field">Inflação ao ano: {infl}%<input type="range" min={0} max={15} step={0.5} value={infl} onChange={(e) => setInfl(+e.target.value)} /></label>
      </div>
      <div className="s3-table">
        {OPTIONS.map((o, i) => (
          <div key={o.name} style={{ ['--c' as string]: o.color }}>
            <b>{o.name}</b>
            <span>{o.rate}% a.a.</span>
            <span className={vals[i] >= real ? 'up' : 'down'}>{vals[i] >= real ? 'vence a inflação' : 'perde da inflação'}</span>
            <small>risco: {o.risk}</small>
          </div>
        ))}
      </div>
      <div className="notice warn small">Taxas fictícias e fixas só para comparar. Na vida real as taxas mudam, há impostos e a bolsa pode cair.</div>
    </div>
  );
}
