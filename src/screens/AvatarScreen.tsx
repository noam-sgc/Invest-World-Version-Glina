import { useState } from 'react';
import { AvatarSVG, CharacterArt } from '../components/Characters';
import { CHARACTER_PRESETS } from '../store/game';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import type { Accessory, AvatarConfig, CharacterPreset, HairStyle } from '../types';
import { levelFromXp } from '../utils';

const SKINS = ['#ffdbac', '#f1c27d', '#e0ac69', '#c68642', '#a0673d', '#8d5524', '#5c3a21'];
const HAIR_COLORS = ['#0f0f0f', '#2b1b10', '#5b3a1e', '#a0522d', '#d4a017', '#e5e7eb', '#7c3aed', '#ec4899', '#2563eb'];
const SHIRTS = ['#ffffff', '#2563eb', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0f172a', '#ec4899', '#14b8a6'];
const PANTS = ['#1e3a8a', '#0f172a', '#334155', '#78350f', '#166534', '#9ca3af', '#7f1d1d'];
const SHOES = ['#f8fafc', '#0f172a', '#dc2626', '#2563eb', '#f59e0b'];
const HAIRS: { id: HairStyle; label: string }[] = [
  { id: 'curto', label: 'Curto' },
  { id: 'cacheado', label: 'Cacheado' },
  { id: 'longo', label: 'Longo' },
  { id: 'trancas', label: 'Tranças' },
  { id: 'coque', label: 'Coque' },
  { id: 'raspado', label: 'Raspado' },
];
// Itens desbloqueáveis por nível (seção 4.1)
const ACCESSORIES: { id: Accessory; label: string; icon: string; level: number }[] = [
  { id: 'nenhum', label: 'Nenhum', icon: '🚫', level: 1 },
  { id: 'oculos', label: 'Óculos', icon: '👓', level: 1 },
  { id: 'bone', label: 'Boné', icon: '🧢', level: 2 },
  { id: 'laco', label: 'Laço', icon: '🎀', level: 2 },
  { id: 'fone', label: 'Fone', icon: '🎧', level: 3 },
  { id: 'coroa', label: 'Coroa', icon: '👑', level: 6 },
];

function Swatches({ colors, value, onChange, label }: { colors: string[]; value: string; onChange: (c: string) => void; label: string }) {
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="bold small">{label}</div>
      <div className="swatches" role="radiogroup" aria-label={label}>
        {colors.map((c) => (
          <button key={c} className={`swatch ${value === c ? 'sel' : ''}`} style={{ background: c }} onClick={() => onChange(c)} aria-label={c} role="radio" aria-checked={value === c} />
        ))}
      </div>
    </div>
  );
}

export default function AvatarScreen() {
  const profile = useGame((s) => s.profile);
  const setProfile = useGame((s) => s.setProfile);
  const level = useGame((s) => levelFromXp(s.xp));
  const back = useUI((s) => s.back);
  const [a, setA] = useState<AvatarConfig>(profile.avatar);
  const [name, setName] = useState(profile.name === 'Jogador(a)' ? '' : profile.name);
  const [tab, setTab] = useState<'personagens' | 'corpo' | 'cabelo' | 'roupa' | 'acessorios'>('personagens');
  const set = (patch: Partial<AvatarConfig>) => setA((x) => ({ ...x, ...patch, preset: undefined }));

  const confirm = () => {
    setProfile({ name: name.trim().slice(0, 18) || 'Jogador(a)', avatar: a });
    back();
  };

  return (
    <div className="page">
      <div className="page-head">
        <button className="btn sm ghost" onClick={back} aria-label="Voltar">
          ←
        </button>
        <h2>Personalizar seu Avatar</h2>
      </div>
      <div className="page-body">
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <div className="avatar-stage">
            <CharacterArt a={a} height={330} />
          </div>
          <div className="card-light col" style={{ gap: 12 }}>
            <div className="tabs">
              {(['personagens', 'corpo', 'cabelo', 'roupa', 'acessorios'] as const).map((t) => (
                <button key={t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                  {{ personagens: '⭐ Personagens', corpo: '🙂 Corpo', cabelo: '💇 Cabelo', roupa: '👕 Roupas', acessorios: '🕶️ Acessórios' }[t]}
                </button>
              ))}
            </div>
            {tab === 'personagens' && (
              <>
                <div className="opt-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                  {(Object.keys(CHARACTER_PRESETS) as CharacterPreset[]).map((k) => (
                    <button key={k} className={`opt ${a.preset === k ? 'sel' : ''}`} onClick={() => setA({ ...CHARACTER_PRESETS[k].avatar, accessory: a.accessory === 'nenhum' || !a.preset ? CHARACTER_PRESETS[k].avatar.accessory : a.accessory })} style={{ height: 170, justifyContent: 'flex-end' }}>
                      <img src={CHARACTER_PRESETS[k].img} alt={CHARACTER_PRESETS[k].label} style={{ height: 130, width: 'auto' }} />
                      {CHARACTER_PRESETS[k].label}
                    </button>
                  ))}
                </div>
                <div className="tiny muted">Escolha um personagem ilustrado ou monte o seu nas outras abas (corpo, cabelo, roupas e acessórios).</div>
              </>
            )}
            {tab === 'corpo' && <Swatches label="Tom de pele" colors={SKINS} value={a.skin} onChange={(skin) => set({ skin })} />}
            {tab === 'cabelo' && (
              <>
                <div className="opt-grid">
                  {HAIRS.map((h) => (
                    <button key={h.id} className={`opt ${a.hairStyle === h.id ? 'sel' : ''}`} onClick={() => set({ hairStyle: h.id })}>
                      <AvatarSVG a={{ ...a, hairStyle: h.id, accessory: 'nenhum' }} size={52} full={false} />
                      {h.label}
                    </button>
                  ))}
                </div>
                <Swatches label="Cor do cabelo" colors={HAIR_COLORS} value={a.hairColor} onChange={(hairColor) => set({ hairColor })} />
              </>
            )}
            {tab === 'roupa' && (
              <>
                <Swatches label="Camiseta" colors={SHIRTS} value={a.shirt} onChange={(shirt) => set({ shirt })} />
                <Swatches label="Calça" colors={PANTS} value={a.pants} onChange={(pants) => set({ pants })} />
                <Swatches label="Tênis" colors={SHOES} value={a.shoes} onChange={(shoes) => set({ shoes })} />
              </>
            )}
            {tab === 'acessorios' && (
              <div className="opt-grid">
                {ACCESSORIES.map((x) => {
                  const locked = level < x.level;
                  return (
                    <button key={x.id} className={`opt ${a.accessory === x.id ? 'sel' : ''} ${locked ? 'locked' : ''}`} disabled={locked} onClick={() => set({ accessory: x.id })}>
                      <span style={{ fontSize: 26 }}>{locked ? '🔒' : x.icon}</span>
                      {x.label}
                      {locked && <span className="tiny">Nível {x.level}</span>}
                    </button>
                  );
                })}
              </div>
            )}
            <label className="field">
              Seu nome
              <input className="input" placeholder="Jogador(a)" value={name} maxLength={18} onChange={(e) => setName(e.target.value)} />
            </label>
            <button className="btn green big block" onClick={confirm}>
              Confirmar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
