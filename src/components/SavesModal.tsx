import { useState } from 'react';
import { Modal } from './Common';
import { Portrait } from './Characters';
import { useSaves } from '../store/saves';
import { useUI } from '../store/ui';
import { monthLabel } from '../utils';

const fmtDate = (t: number) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });

/** Lista de jornadas salvas: continuar, renomear ou excluir. */
export default function SavesModal({ onClose }: { onClose: () => void }) {
  const { slots, active, load, rename, remove } = useSaves();
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const play = (id: string) => {
    if (!load(id)) {
      setError('Não foi possível abrir esta jornada.');
      return;
    }
    useSaves.getState().checkpoint();
    onClose();
    useUI.getState().go('world');
  };

  return (
    <Modal title="▶ Continuar uma jornada" onClose={onClose}>
      {slots.length === 0 && <div className="notice dark">Você ainda não tem jornadas salvas. Comece em "Novo Mundo de Investidor".</div>}
      <div className="col" style={{ gap: 10 }}>
        {[...slots]
          .sort((a, b) => b.savedAt - a.savedAt)
          .map((s) => (
            <div key={s.id} className={`save-card ${s.id === active ? 'active' : ''}`}>
              <div className="save-portrait">
                <Portrait a={s.avatar} size={56} />
              </div>
              <div className="grow" style={{ minWidth: 0 }}>
                {editing === s.id ? (
                  <form
                    className="row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      rename(s.id, name);
                      setEditing(null);
                    }}
                  >
                    <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoFocus aria-label="Nome da jornada" />
                    <button className="btn sm green" type="submit">OK</button>
                  </form>
                ) : (
                  <div className="bold" style={{ fontSize: 16 }}>
                    {s.name} {s.id === active && <span className="chip green">atual</span>}
                  </div>
                )}
                <div className="small muted">
                  {s.playerName} · Jornada {s.mode === 'compacta' ? 'curta' : 'completa'} · {monthLabel(s.day)} · Nível {s.level}
                </div>
                <div className="tiny muted">Salvo em {fmtDate(s.savedAt)}</div>
              </div>
              <div className="col" style={{ gap: 6 }}>
                <button className="btn green sm" onClick={() => play(s.id)}>
                  ▶ Continuar
                </button>
                <div className="row" style={{ gap: 6 }}>
                  <button className="btn xs ghost" onClick={() => { setEditing(s.id); setName(s.name); }} aria-label="Renomear">
                    ✏️
                  </button>
                  {confirmDel === s.id ? (
                    <button className="btn xs red" onClick={() => { remove(s.id); setConfirmDel(null); }}>
                      Excluir?
                    </button>
                  ) : (
                    <button className="btn xs ghost" onClick={() => setConfirmDel(s.id)} aria-label="Excluir">
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
      </div>
      {error && <div className="notice err mt">{error}</div>}
      <div className="tiny muted mt">As jornadas ficam salvas neste navegador. O jogo também salva automaticamente enquanto você joga.</div>
    </Modal>
  );
}

/** Botões de salvar dentro do jogo. */
export function SaveControls() {
  const { slots, active, saveNow, saveAsNew, lastSaved } = useSaves();
  const [newName, setNewName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const current = slots.find((s) => s.id === active);
  return (
    <div className="col">
      <div className="small">
        Jornada atual: <b>{current?.name ?? 'ainda não salva'}</b>
        {lastSaved > 0 && <span className="muted"> · salvo às {new Date(lastSaved).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>}
      </div>
      <button className="btn green" onClick={() => { const ok = saveNow(); useSaves.getState().checkpoint(); setMsg(ok ? '💾 Jornada salva!' : 'Não foi possível salvar.'); }}>
        💾 Salvar agora
      </button>
      <div className="row">
        <input className="input dark grow" placeholder="Nome da nova jornada" value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={40} />
        <button className="btn sm" disabled={!newName.trim()} onClick={() => { setMsg(saveAsNew(newName.trim()) ? `Salvo como "${newName.trim()}"` : 'Não foi possível salvar.'); setNewName(''); }}>
          Salvar como nova
        </button>
      </div>
      {msg && <div className="notice ok small">{msg}</div>}
    </div>
  );
}

/** Sair para a tela inicial, salvando ou descartando o progresso desde o último salvamento. */
export function ExitModal() {
  const close = () => useUI.getState().setExit(false);
  const hasCp = (() => {
    const id = useSaves.getState().active;
    try {
      return !!id && !!localStorage.getItem(`invest-world-slot-${id}-cp`);
    } catch {
      return false;
    }
  })();
  const leave = () => {
    close();
    useUI.getState().home();
  };
  return (
    <Modal title="🚪 Sair para a tela inicial" onClose={close}>
      <div className="col" style={{ gap: 10 }}>
        <div className="small">Você quer guardar o que fez nesta partida?</div>
        <button
          className="btn green big"
          onClick={() => {
            useSaves.getState().saveNow();
            useSaves.getState().checkpoint();
            leave();
          }}
        >
          💾 Salvar e sair
        </button>
        <button
          className="btn red"
          disabled={!hasCp}
          onClick={() => {
            useSaves.getState().discardToCheckpoint();
            leave();
          }}
        >
          🗑️ Sair sem salvar
        </button>
        <div className="tiny muted">
          {hasCp ? '“Sair sem salvar” volta a jornada para o último ponto salvo (quando você entrou ou clicou em Salvar).' : 'Ainda não há um ponto salvo anterior para voltar.'}
        </div>
        <button className="btn ghost" onClick={close}>
          Continuar jogando
        </button>
      </div>
    </Modal>
  );
}
