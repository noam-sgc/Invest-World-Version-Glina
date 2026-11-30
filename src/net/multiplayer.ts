/**
 * Multiplayer peer-to-peer do Invest World.
 *
 * - Conexão WebRTC direta entre navegadores via PeerJS (o servidor público do PeerJS
 *   só ajuda a "apresentar" os pares; os dados do jogo vão direto de um navegador ao outro).
 * - Topologia estrela: quem cria a sala é o anfitrião e retransmite mensagens.
 * - Modo "local" alternativo (BroadcastChannel) para testar com várias abas no mesmo navegador.
 *
 * Recursos: presença e posição dos avatares, chat, anúncio das empresas tokenizadas
 * de cada jogador e compra/venda de cotas entre jogadores (o dono valida cada operação).
 */
import { create } from 'zustand';
import type { DataConnection, Peer as PeerType } from 'peerjs';
import type { AvatarConfig, CotaListing } from '../types';
import { lightAvatar } from '../art/photoAvatar';
import { useGame } from '../store/game';
import { toast } from '../store/ui';
import { uid } from '../utils';

export interface RemotePlayer {
  id: string;
  name: string;
  avatar: AvatarConfig;
  level: number;
  x: number;
  z: number;
  rot: number;
  moving: boolean;
  env: string | null;
  lastSeen: number;
}

export interface NetChat {
  id: string;
  fromId: string;
  name: string;
  text: string;
  ts: number;
  system?: boolean;
}

type Envelope = { t: string; from: string; to?: string; d?: unknown; relay?: boolean };

type Status = 'offline' | 'connecting' | 'online' | 'error';

interface NetState {
  status: Status;
  mode: 'p2p' | 'local';
  isHost: boolean;
  room: string;
  myId: string;
  players: Record<string, RemotePlayer>;
  chat: NetChat[];
  unread: number;
  listings: Record<string, CotaListing>; // por ownerPeerId
  error: string | null;
  host: (mode?: 'p2p' | 'local') => Promise<void>;
  join: (code: string, mode?: 'p2p' | 'local') => Promise<void>;
  leave: () => void;
  sendChat: (text: string) => void;
  sendState: (s: { x: number; z: number; rot: number; moving: boolean; env: string | null }) => void;
  publishListing: () => void;
  requestBuy: (listing: CotaListing, qty: number) => Promise<{ ok: boolean; msg: string }>;
  requestSell: (companyId: string, ownerPeerId: string, qty: number) => Promise<{ ok: boolean; msg: string }>;
  notifyDividends: (perCota: number) => void;
  markRead: () => void;
}

const PREFIX = 'investworld-v1-';
const makeCode = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

// ---------- estado interno (fora do React) ----------
let peer: PeerType | null = null;
let bc: BroadcastChannel | null = null;
const conns = new Map<string, DataConnection>();
let hostConn: DataConnection | null = null;
const pending = new Map<string, (v: { ok: boolean; reason?: string; price: number }) => void>();
let heartbeat: ReturnType<typeof setInterval> | null = null;

function me() {
  const g = useGame.getState();
  return { name: g.profile.name, avatar: lightAvatar(g.profile.avatar), level: Math.floor(g.xp / 100) + 1 };
}

function myListing(myId: string): CotaListing | null {
  const c = useGame.getState().company;
  if (!c || !c.cotasEnabled) return null;
  const sold = c.shareholders.reduce((a, h) => a + h.qty, 0);
  return {
    id: c.id,
    name: c.name,
    segment: c.segment,
    ownerName: useGame.getState().profile.name,
    ownerPeerId: myId,
    totalCotas: c.totalCotas,
    ownerCotas: c.ownerCotas,
    available: c.offered,
    price: c.cotaPrice,
    history: c.cotaHistory.slice(-30),
    shareholders: [{ id: 'owner', name: useGame.getState().profile.name, qty: c.ownerCotas }, ...c.shareholders],
    description: `Empresa de ${c.product.name.toLowerCase()} criada por outro jogador. ${sold} cotas já vendidas.`,
    valuation: c.cotaPrice * c.totalCotas,
    lastProfit: c.history.at(-1)?.profit ?? 0,
    npc: false,
  };
}

export const useNet = create<NetState>((set, get) => {
  // ---------------- envio ----------------
  const send = (env: Omit<Envelope, 'from'>) => {
    const msg: Envelope = { ...env, from: get().myId };
    if (get().mode === 'local') {
      bc?.postMessage(msg);
      return;
    }
    if (get().isHost) {
      if (msg.to) conns.get(msg.to)?.send(msg);
      else conns.forEach((c) => c.open && c.send(msg));
    } else if (hostConn?.open) hostConn.send(msg);
  };

  const sysChat = (text: string) =>
    set((s) => ({ chat: [...s.chat, { id: uid(), fromId: 'sys', name: 'Sistema', text, ts: Date.now(), system: true }].slice(-100) }));

  const hello = () => {
    const m = me();
    send({ t: 'hello', d: { ...m, listing: myListing(get().myId) } });
  };

  // ---------------- recebimento ----------------
  const handle = (msg: Envelope, viaConn?: DataConnection) => {
    const s = get();
    if (msg.from === s.myId) return;
    // anfitrião retransmite (modo p2p)
    if (s.mode === 'p2p' && s.isHost && !msg.relay) {
      if (msg.to && msg.to !== s.myId) {
        conns.get(msg.to)?.send({ ...msg, relay: true });
        return;
      }
      if (!msg.to) conns.forEach((c, id) => id !== msg.from && c.open && c.send({ ...msg, relay: true }));
    }
    if (msg.to && msg.to !== s.myId) return;

    switch (msg.t) {
      case 'hello':
      case 'welcome-player': {
        const d = msg.d as { name: string; avatar: AvatarConfig; level: number; listing: CotaListing | null };
        const isNew = !s.players[msg.from];
        set((st) => ({
          players: { ...st.players, [msg.from]: { ...(st.players[msg.from] ?? { x: 0, z: 6, rot: 0, moving: false, env: null }), id: msg.from, name: d.name, avatar: d.avatar, level: d.level, lastSeen: Date.now() } },
          listings: d.listing ? { ...st.listings, [msg.from]: d.listing } : st.listings,
        }));
        if (isNew && msg.t === 'hello') {
          sysChat(`${d.name} entrou no mundo.`);
          toast({ icon: '🧑‍🤝‍🧑', title: `${d.name} entrou no mundo!`, kind: 'info' });
          // responde para que o recém-chegado nos conheça
          send({ t: 'welcome-player', to: msg.from, d: { ...me(), listing: myListing(s.myId) } });
          if (viaConn) {
            // anfitrião apresenta os demais jogadores ao novato
            Object.values(get().players).forEach((p) => {
              if (p.id === msg.from) return;
              viaConn.send({ t: 'welcome-player', from: p.id, to: msg.from, relay: true, d: { name: p.name, avatar: p.avatar, level: p.level, listing: get().listings[p.id] ?? null } });
            });
          }
        }
        useGame.getState().award('multiplayer');
        break;
      }
      case 'state': {
        const d = msg.d as { x: number; z: number; rot: number; moving: boolean; env: string | null; level: number };
        const p = s.players[msg.from];
        if (!p) {
          send({ t: 'who', to: msg.from });
          return;
        }
        set((st) => ({ players: { ...st.players, [msg.from]: { ...p, ...d, lastSeen: Date.now() } } }));
        break;
      }
      case 'who':
        send({ t: 'welcome-player', to: msg.from, d: { ...me(), listing: myListing(s.myId) } });
        break;
      case 'chat': {
        const d = msg.d as { name: string; text: string };
        set((st) => ({ chat: [...st.chat, { id: uid(), fromId: msg.from, name: d.name, text: d.text.slice(0, 300), ts: Date.now() }].slice(-100), unread: st.unread + 1 }));
        break;
      }
      case 'listing': {
        const l = msg.d as CotaListing | null;
        set((st) => {
          const listings = { ...st.listings };
          if (l) listings[msg.from] = l;
          else delete listings[msg.from];
          return { listings };
        });
        break;
      }
      case 'leave': {
        const p = s.players[msg.from];
        removePlayer(msg.from);
        if (p) sysChat(`${p.name} saiu do mundo.`);
        break;
      }
      case 'buyReq': {
        const d = msg.d as { reqId: string; companyId: string; qty: number; buyerName: string; maxPrice: number };
        const c = useGame.getState().company;
        let res: { ok: boolean; reason?: string; price: number };
        if (!c || c.id !== d.companyId) res = { ok: false, reason: 'Empresa não encontrada.', price: 0 };
        else if (c.cotaPrice > d.maxPrice) res = { ok: false, reason: `O preço mudou para ${c.cotaPrice.toFixed(2)}. Tente de novo.`, price: c.cotaPrice };
        else res = useGame.getState().ownerSellCotas(msg.from, d.buyerName, d.qty);
        send({ t: 'buyRes', to: msg.from, d: { reqId: d.reqId, ...res } });
        if (res.ok) {
          toast({ icon: '🪙', title: `${d.buyerName} comprou ${d.qty} cotas da sua empresa!`, body: `Entrou ${(res.price * d.qty).toFixed(2)} no caixa da empresa.`, kind: 'success' });
          get().publishListing();
        }
        break;
      }
      case 'sellReq': {
        const d = msg.d as { reqId: string; companyId: string; qty: number; sellerName: string };
        const c = useGame.getState().company;
        const res = !c || c.id !== d.companyId ? { ok: false, reason: 'Empresa não encontrada.', price: 0 } : useGame.getState().ownerBuyBackCotas(msg.from, d.qty);
        send({ t: 'sellRes', to: msg.from, d: { reqId: d.reqId, ...res } });
        if (res.ok) {
          toast({ icon: '🔁', title: `${d.sellerName} vendeu ${d.qty} cotas de volta para a empresa.`, kind: 'info' });
          get().publishListing();
        }
        break;
      }
      case 'buyRes':
      case 'sellRes': {
        const d = msg.d as { reqId: string; ok: boolean; reason?: string; price: number };
        pending.get(d.reqId)?.(d);
        pending.delete(d.reqId);
        break;
      }
      case 'dividend': {
        const d = msg.d as { companyName: string; amount: number };
        useGame.getState().receiveDividend(d.companyName, d.amount);
        toast({ icon: '💸', title: `Você recebeu ${d.amount.toFixed(2)} de ${d.companyName}`, body: 'Distribuição de resultados proporcional às suas cotas (fictícia).', kind: 'success' });
        break;
      }
    }
  };

  const removePlayer = (id: string) =>
    set((st) => {
      const players = { ...st.players };
      const listings = { ...st.listings };
      delete players[id];
      delete listings[id];
      return { players, listings };
    });

  const wireConn = (c: DataConnection) => {
    c.on('data', (data) => handle(data as Envelope, c));
    c.on('close', () => {
      const id = c.peer;
      conns.delete(id);
      const p = get().players[id];
      removePlayer(id);
      if (p) {
        sysChat(`${p.name} desconectou.`);
        if (get().isHost) conns.forEach((cc) => cc.open && cc.send({ t: 'leave', from: id, relay: true }));
      }
      if (!get().isHost && c === hostConn) {
        sysChat('A conexão com o anfitrião foi encerrada.');
        set({ status: 'error', error: 'O anfitrião saiu da sala.' });
      }
    });
  };

  const startHeartbeat = () => {
    if (heartbeat) clearInterval(heartbeat);
    heartbeat = setInterval(() => {
      // remove jogadores silenciosos e reanuncia a empresa
      const now = Date.now();
      Object.values(get().players).forEach((p) => now - p.lastSeen > 45000 && removePlayer(p.id));
      get().publishListing();
    }, 10000);
  };

  const loadPeer = async () => (await import('peerjs')).Peer;

  return {
    status: 'offline',
    mode: 'p2p',
    isHost: false,
    room: '',
    myId: '',
    players: {},
    chat: [],
    unread: 0,
    listings: {},
    error: null,

    host: async (mode = 'p2p') => {
      get().leave();
      const code = makeCode();
      set({ status: 'connecting', mode, isHost: true, room: code, error: null, chat: [] });
      if (mode === 'local') {
        const myId = `local-${uid()}`;
        bc = new BroadcastChannel(PREFIX + code);
        bc.onmessage = (e) => handle(e.data as Envelope);
        set({ myId, status: 'online' });
        sysChat(`Sala local ${code} criada. Abra outra aba e entre com este código.`);
        startHeartbeat();
        return;
      }
      // o servidor público gratuito de conexão (PeerJS) às vezes está sobrecarregado: tenta até 3 vezes, com código novo
      let lastErr: unknown = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        const useCode = attempt === 1 ? code : makeCode();
        set({ status: 'connecting', room: useCode, error: null });
        try {
          const Peer = await loadPeer();
          await new Promise<void>((resolve, reject) => {
            const pr = new Peer(PREFIX + useCode, { debug: 0 });
            peer = pr;
            const to = setTimeout(() => reject({ type: 'timeout' }), 12000);
            pr.on('open', (id) => {
              clearTimeout(to);
              set({ myId: id, status: 'online', room: useCode });
              sysChat(`Sala ${useCode} criada! Envie o código para seus amigos.`);
              resolve();
            });
            pr.on('connection', (c) => {
              conns.set(c.peer, c);
              wireConn(c);
            });
            // se a conexão com o servidor cair depois de aberta, reconecta sozinho
            pr.on('disconnected', () => {
              if (get().status === 'online' && peer === pr && !pr.destroyed) setTimeout(() => !pr.destroyed && pr.reconnect(), 1500);
            });
            pr.on('error', (err) => {
              clearTimeout(to);
              if (get().status === 'online') return; // erro de um colega: não derruba a sala
              reject(err);
            });
          });
          startHeartbeat();
          return;
        } catch (e) {
          lastErr = e;
          try {
            peer?.destroy();
          } catch {
            /* ignora */
          }
          peer = null;
          if ((e as { type?: string })?.type === 'browser-incompatible') break;
          if (attempt < 3) await new Promise((r) => setTimeout(r, 1200 * attempt));
        }
      }
      set({ status: 'error', error: friendlyError(lastErr) });
    },

    join: async (rawCode, mode = 'p2p') => {
      get().leave();
      const code = rawCode.trim().toUpperCase();
      set({ status: 'connecting', mode, isHost: false, room: code, error: null, chat: [] });
      if (mode === 'local') {
        const myId = `local-${uid()}`;
        bc = new BroadcastChannel(PREFIX + code);
        bc.onmessage = (e) => handle(e.data as Envelope);
        set({ myId, status: 'online' });
        hello();
        sysChat(`Conectado à sala local ${code}.`);
        startHeartbeat();
        return;
      }
      try {
        const Peer = await loadPeer();
        await new Promise<void>((resolve, reject) => {
          peer = new Peer({ debug: 0 });
          peer.on('open', (id) => {
            set({ myId: id });
            const c = peer!.connect(PREFIX + code, { reliable: true });
            hostConn = c;
            wireConn(c);
            c.on('open', () => {
              set({ status: 'online' });
              sysChat(`Conectado à sala ${code}!`);
              hello();
              resolve();
            });
          });
          peer.on('error', (err) => {
            set({ status: 'error', error: friendlyError(err) });
            reject(err);
          });
          setTimeout(() => get().status === 'connecting' && (set({ status: 'error', error: 'Tempo esgotado. Confira o código da sala e se o anfitrião está com a sala aberta.' }), reject({ type: 'timeout' })), 15000);
        });
        startHeartbeat();
      } catch (e) {
        if (get().status !== 'error') set({ status: 'error', error: friendlyError(e) });
      }
    },

    leave: () => {
      if (get().status === 'online') send({ t: 'leave' });
      if (heartbeat) clearInterval(heartbeat);
      heartbeat = null;
      conns.forEach((c) => c.close());
      conns.clear();
      hostConn?.close();
      hostConn = null;
      peer?.destroy();
      peer = null;
      bc?.close();
      bc = null;
      set({ status: 'offline', players: {}, listings: {}, isHost: false, room: '', myId: '', error: null });
    },

    sendChat: (text) => {
      const t = text.trim().slice(0, 300);
      if (!t) return;
      const name = useGame.getState().profile.name;
      set((s) => ({ chat: [...s.chat, { id: uid(), fromId: s.myId, name, text: t, ts: Date.now() }].slice(-100) }));
      send({ t: 'chat', d: { name, text: t } });
    },

    sendState: (st) => {
      if (get().status !== 'online') return;
      send({ t: 'state', d: { ...st, level: me().level } });
    },

    publishListing: () => {
      if (get().status !== 'online') return;
      send({ t: 'listing', d: myListing(get().myId) });
    },

    requestBuy: async (listing, qty) => {
      const g = useGame.getState();
      const price = listing.price;
      if (!listing.ownerPeerId) return { ok: false, msg: 'Empresa sem dono conectado.' };
      if (g.cash < qty * price * 1.05) return { ok: false, msg: 'Saldo insuficiente (considere uma folga de 5% caso o preço mude).' };
      const reqId = uid();
      const res = await new Promise<{ ok: boolean; reason?: string; price: number }>((resolve) => {
        pending.set(reqId, resolve);
        send({ t: 'buyReq', to: listing.ownerPeerId, d: { reqId, companyId: listing.id, qty, buyerName: g.profile.name, maxPrice: price * 1.05 } });
        setTimeout(() => pending.has(reqId) && (pending.delete(reqId), resolve({ ok: false, reason: 'O dono da empresa não respondeu.', price })), 10000);
      });
      if (!res.ok) return { ok: false, msg: res.reason ?? 'Compra recusada.' };
      useGame.getState().recordRemoteBuy(listing, qty, res.price);
      return { ok: true, msg: `Você comprou ${qty} cotas de ${listing.name} a ${res.price.toFixed(2)} cada!` };
    },

    requestSell: async (companyId, ownerPeerId, qty) => {
      const reqId = uid();
      const res = await new Promise<{ ok: boolean; reason?: string; price: number }>((resolve) => {
        pending.set(reqId, resolve);
        send({ t: 'sellReq', to: ownerPeerId, d: { reqId, companyId, qty, sellerName: useGame.getState().profile.name } });
        setTimeout(() => pending.has(reqId) && (pending.delete(reqId), resolve({ ok: false, reason: 'O dono da empresa não respondeu (ele está online?).', price: 0 })), 10000);
      });
      if (!res.ok) return { ok: false, msg: res.reason ?? 'Venda recusada.' };
      useGame.getState().recordRemoteSell(companyId, qty, res.price);
      return { ok: true, msg: `Venda realizada a ${res.price.toFixed(2)} por cota.` };
    },

    notifyDividends: (perCota) => {
      const c = useGame.getState().company;
      if (!c) return;
      c.shareholders.forEach((h) => send({ t: 'dividend', to: h.id, d: { companyName: c.name, amount: perCota * h.qty } }));
    },

    markRead: () => set({ unread: 0 }),
  };
});

function friendlyError(err: unknown): string {
  const type = (err as { type?: string })?.type ?? '';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'Seu aparelho está sem internet agora. Conecte-se e tente de novo (ou use o modo local).';
  if (type === 'peer-unavailable') return 'Sala não encontrada. Confira o código (o anfitrião precisa estar online).';
  if (type === 'unavailable-id') return 'Este código de sala já está em uso. Tente criar outra.';
  if (type === 'browser-incompatible') return 'Seu navegador não suporta WebRTC.';
  if (type === 'network' || type === 'server-error' || type === 'socket-error' || type === 'timeout' || type === 'socket-closed')
    return 'Sua internet e o jogo estão funcionando: quem não respondeu foi o servidor gratuito que liga os jogadores (ele fica sobrecarregado ou é bloqueado por algumas redes, como escola e empresa). Toque em "Tentar de novo" em alguns instantes, tente em outra rede (por exemplo, dados do celular) ou use o Modo local.';
  return 'Não foi possível criar a conexão agora. Tente de novo em instantes ou use o Modo local.';
}

// Ao fechar a aba, avisa os outros.
if (typeof window !== 'undefined') window.addEventListener('beforeunload', () => useNet.getState().leave());
