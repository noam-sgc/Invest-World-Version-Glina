import { useEffect, useRef, useState } from 'react';
import { Portrait } from '../components/Characters';
import { useNet } from '../net/multiplayer';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import { LEAN } from '../edition';

export function ChatBox({ compact = false }: { compact?: boolean }) {
  const chat = useNet((s) => s.chat);
  const myId = useNet((s) => s.myId);
  const [text, setText] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
    useNet.getState().markRead();
  }, [chat.length]);
  return (
    <div className="col" style={{ height: '100%', gap: 0 }}>
      <div className="msgs scroll grow" ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 5, padding: compact ? '8px 10px' : 10, fontSize: 13.5 }}>
        {chat.length === 0 && <div className="muted small">Nenhuma mensagem ainda. Diga oi! 👋</div>}
        {chat.map((m) =>
          m.system ? (
            <div key={m.id} className="sys" style={{ color: '#93c5fd', fontStyle: 'italic', fontSize: 12 }}>
              {m.text}
            </div>
          ) : (
            <div key={m.id}>
              <span className="bold" style={{ color: m.fromId === myId ? '#86efac' : 'var(--yellow)' }}>{m.fromId === myId ? 'Você' : m.name}:</span> {m.text}
            </div>
          ),
        )}
      </div>
      <form
        className="row"
        style={{ padding: 8, borderTop: '1px solid rgba(255,255,255,0.15)' }}
        onSubmit={(e) => {
          e.preventDefault();
          useNet.getState().sendChat(text);
          setText('');
        }}
      >
        <input className="input dark grow" value={text} onChange={(e) => setText(e.target.value)} placeholder="Mensagem..." maxLength={300} aria-label="Mensagem do chat" />
        <button className="btn sm" type="submit" disabled={!text.trim()}>
          Enviar
        </button>
      </form>
    </div>
  );
}

export default function FriendsScreen() {
  const go = useUI((s) => s.go);
  const started = useGame((s) => s.started);
  const net = useNet();
  const [code, setCode] = useState('');
  const [local, setLocal] = useState(false);
  const players = Object.values(net.players);
  const profile = useGame((s) => s.profile);
  const shareUrl = typeof window !== 'undefined' ? `${location.origin}${location.pathname}?sala=${net.room}${net.mode === 'local' ? '&local=1' : ''}` : '';

  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const sala = p.get('sala');
    if (sala && net.status === 'offline') {
      setCode(sala.toUpperCase());
      if (p.get('local')) setLocal(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enterWorld = () => {
    if (!started) {
      useGame.getState().newWorld('completa');
      useGame.getState().award('primeiro-passo');
    }
    go('world');
  };

  return (
    <div className="page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={() => useUI.getState().back()} aria-label="Voltar">
          ←
        </button>
        <h1>Chamar Amigos</h1>
        <div className="spacer" />
        {net.status === 'online' && <span className="chip" style={{ background: '#16a34a' }}>● Online · sala {net.room}</span>}
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        <div className="container col" style={{ gap: 14 }}>
          <div className="notice dark">
            🔗 <b>Multiplayer peer-to-peer:</b> os navegadores se conectam diretamente (WebRTC). Vocês se veem na cidade, conversam no chat e podem comprar e vender cotas
            tokenizadas fictícias das empresas uns dos outros. O dono de cada empresa valida as operações.
          </div>

          {LEAN && (
            <div className="panel row wrap" style={{ alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 28 }} aria-hidden="true">🎮</span>
              <div className="grow"><b>Escolha um Invest Game</b><div className="small muted">Online ou não, você escolhe qual jogo quer jogar: Labirinto das Cotas, Pac-Man dos Impostos, Monstro do Câmbio e outros.</div></div>
              <button className="btn yellow" onClick={() => useUI.getState().go('games')}>Escolher jogo →</button>
            </div>
          )}

          {net.status !== 'online' ? (
            <div className="grid c2">
              <div className="panel col">
                <h3>🏠 Criar sala</h3>
                <p className="muted small">Você será o anfitrião. Compartilhe o código com seus amigos.</p>
                <button className="btn yellow big" disabled={net.status === 'connecting'} onClick={() => net.host(local ? 'local' : 'p2p')}>
                  {net.status === 'connecting' && net.isHost ? 'Criando…' : 'Criar sala'}
                </button>
              </div>
              <div className="panel col">
                <h3>🚪 Entrar em uma sala</h3>
                <input className="input" placeholder="Código (ex.: K7P2Q)" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={5} style={{ letterSpacing: 4, fontWeight: 800, textAlign: 'center' }} aria-label="Código da sala" />
                <button className="btn green big" disabled={code.length < 5 || net.status === 'connecting'} onClick={() => net.join(code, local ? 'local' : 'p2p')}>
                  {net.status === 'connecting' && !net.isHost ? 'Conectando…' : 'Entrar'}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid c2">
              <div className="panel col">
                <h3>Sala {net.room}</h3>
                {net.isHost && (
                  <>
                    <div className="center" style={{ fontSize: 44, fontWeight: 900, letterSpacing: 10, fontFamily: 'var(--font-title)', color: 'var(--yellow)' }}>{net.room}</div>
                    <div className="row">
                      <button className="btn sm grow" onClick={() => navigator.clipboard?.writeText(net.room)}>
                        📋 Copiar código
                      </button>
                      <button
                        className="btn sm grow"
                        onClick={() => (navigator.share ? navigator.share({ title: 'Invest World', text: `Entre na minha sala do Invest World: ${net.room}`, url: shareUrl }).catch(() => {}) : navigator.clipboard?.writeText(shareUrl))}
                      >
                        📤 Compartilhar link
                      </button>
                    </div>
                  </>
                )}
                <div className="bold small mt">Jogadores ({players.length + 1})</div>
                <div className="row" style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 6 }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', background: '#93c5fd' }}>
                    <Portrait a={profile.avatar} size={40} />
                  </div>
                  <div className="grow bold">{profile.name} (você){net.isHost ? ' · anfitrião' : ''}</div>
                </div>
                {players.map((p) => (
                  <div key={p.id} className="row" style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: 6 }}>
                    <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', background: '#c4b5fd' }}>
                      <Portrait a={p.avatar} size={40} />
                    </div>
                    <div className="grow">
                      <div className="bold">{p.name}</div>
                      <div className="tiny muted">Nível {p.level}{net.listings[p.id] ? ` · 🪙 ${net.listings[p.id].name}` : ''}</div>
                    </div>
                  </div>
                ))}
                {players.length === 0 && <div className="muted small">Aguardando amigos entrarem…</div>}
                <div className="row mt">
                  <button className="btn red sm" onClick={() => net.leave()}>
                    Sair da sala
                  </button>
                  {LEAN && <button className="btn yellow grow" onClick={() => useUI.getState().go('games')}>🎮 Escolher Invest Game</button>}
                  <button className="btn green grow" onClick={enterWorld}>
                    Ir para a cidade →
                  </button>
                </div>
              </div>
              <div className="panel" style={{ padding: 0, height: 380, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div className="bold" style={{ padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.15)' }}>💬 Chat da sala</div>
                <div className="grow" style={{ minHeight: 0 }}>
                  <ChatBox />
                </div>
              </div>
            </div>
          )}

          {net.error && (
            <div className="notice err col" style={{ gap: 6 }} role="alert">
              <span>{net.error}</span>
              <div className="row wrap">
                <button className="btn xs yellow" onClick={() => (net.isHost ? net.host(net.mode) : net.join(net.room, net.mode))}>🔁 Tentar de novo</button>
                {net.mode !== 'local' && <button className="btn xs light" onClick={() => (net.isHost ? net.host('local') : net.join(net.room, 'local'))}>💻 Usar o modo local</button>}
              </div>
            </div>
          )}

          <label className="row small" style={{ gap: 8 }}>
            <input type="checkbox" checked={local} onChange={(e) => setLocal(e.target.checked)} disabled={net.status === 'online'} />
            Modo local (testar com várias abas no mesmo navegador, sem internet)
          </label>
          <div className="notice dark small">
            💡 Como funciona a mecânica de cotas entre jogadores: crie sua empresa no Distrito Empresarial e divida-a em cotas. Ela aparece no <b>Mercado de Cotas</b> dos seus
            amigos com o selo P2P. Quando alguém compra, o pedido vai até o seu navegador, que confere a disponibilidade e o preço e registra a transferência no seu registro
            digital (blockchain educativa). Tudo fictício!
          </div>
        </div>
      </div>
    </div>
  );
}
