import { useRef, useState } from 'react';
import { CharacterArt } from '../components/Characters';
import { BASES, CHARACTERS, PALETTES, PICKABLE_BASES, regionColor, useCharacterImage, type CharacterDef, type Region } from '../art/characters';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import type { AvatarConfig, PhotoAvatar } from '../types';
import { DEFAULT_PHOTO_STYLE, PHOTO_ACCESSORIES, PHOTO_FILTERS, processUpload } from '../art/photoAvatar';

/** Início do modo corpo inteiro: foto inteira, fundo recortado e contorno branco de figurinha. */
const BODY_START: Partial<PhotoAvatar> = { kind: 'corpo', zoom: 1, ox: 0, oy: 0, frame: '#ffffff', bgRemove: true, bgTol: 40, turn: 0 };

/** Fotos em pé: começa mostrando a parte de cima, onde costuma ficar o rosto. */
const faceOy = (aspect: number) => (aspect > 1.15 ? Math.min(1.5, (aspect - 1) * 1.6) : 0);

const REGION_FIELD: Record<Region, keyof AvatarConfig> = { skin: 'skin', hair: 'hairColor', shirt: 'shirt', pants: 'pants', shoes: 'shoes', glasses: 'glassesColor' };

function CharacterThumb({ c, selected, onClick }: { c: CharacterDef; selected: boolean; onClick: () => void }) {
  const url = useCharacterImage(c.avatar);
  return (
    <button className={`opt char-opt ${selected ? 'sel' : ''}`} onClick={onClick} title={c.label}>
      {url && <img src={url} alt="" />}
      <span>{c.label}</span>
    </button>
  );
}

function Swatches({ region, value, onChange }: { region: Region; value: string; onChange: (c: string) => void }) {
  const pal = PALETTES[region];
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="bold small">{pal.label}</div>
      <div className="swatches" role="radiogroup" aria-label={pal.label}>
        {pal.colors.map((c) => (
          <button
            key={c || 'orig'}
            className={`swatch ${value === c ? 'sel' : ''} ${c ? '' : 'orig'}`}
            style={{ background: c || 'conic-gradient(#f6d2b8, #3b2314, #eef2ff, #1e2a5a, #f6d2b8)' }}
            onClick={() => onChange(c)}
            aria-label={c ? c : 'Cor original'}
            title={c ? c : 'Original da ilustração'}
            role="radio"
            aria-checked={value === c}
          />
        ))}
      </div>
    </div>
  );
}

const SHIRT_COLORS = ['#2563eb', '#16a34a', '#ef4444', '#facc15', '#7c3aed', '#ec4899', '#f97316', '#14b8a6', '#ffffff', '#1f2937'];
const PANTS_COLORS = ['#1f2937', '#334155', '#1d4ed8', '#78350f', '#c2a878', '#166534', '#7f1d1d', '#9ca3af'];
const SHOE_COLORS = ['#0f172a', '#ef4444', '#2563eb', '#facc15', '#16a34a', '#ec4899', '#ffffff'];
const FRAME_COLORS = ['#facc15', '#ffffff', '#ef4444', '#2563eb', '#16a34a', '#ec4899', '#7c3aed', '#0f172a'];

function ColorRow({ label, colors, value, onChange }: { label: string; colors: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <div className="col" style={{ gap: 6 }}>
      <div className="bold small">{label}</div>
      <div className="swatches" role="radiogroup" aria-label={label}>
        {colors.map((c) => (
          <button key={c} role="radio" aria-checked={value === c} aria-label={c} className={`swatch ${value === c ? 'sel' : ''}`} style={{ background: c }} onClick={() => onChange(c)} />
        ))}
        <input type="color" aria-label={`${label}: escolher qualquer cor`} value={value} onChange={(e) => onChange(e.target.value)} style={{ width: 34, height: 30, border: 0, background: 'none', padding: 0 }} />
      </div>
    </div>
  );
}

/** Editor de avatar: personagens ilustrados (das imagens enviadas) ou o seu próprio avatar a partir de uma foto. */
export default function AvatarScreen() {
  const profile = useGame((s) => s.profile);
  const setProfile = useGame((s) => s.setProfile);
  const back = useUI((s) => s.back);
  const [a, setA] = useState<AvatarConfig>(profile.avatar.preset && profile.avatar.preset !== 'trancas' && profile.avatar.preset !== 'cruzado' ? { ...profile.avatar, photo: undefined } : { ...CHARACTERS[0].avatar });
  const [photo, setPhoto] = useState<PhotoAvatar | undefined>(profile.avatar.photo);
  const [name, setName] = useState(profile.name === 'Jogador(a)' ? '' : profile.name);
  const [tab, setTab] = useState<'personagens' | 'pele' | 'cabelo' | 'roupa' | 'misturar'>('personagens');
  const [mode, setMode] = useState<'personagem' | 'foto'>(profile.avatar.photo ? 'foto' : 'personagem');
  const [editing, setEditing] = useState(false);
  const [kind, setKindState] = useState<'rosto' | 'corpo'>(profile.avatar.photo?.kind ?? 'rosto');
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; t: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const shown: AvatarConfig = mode === 'foto' && photo ? { ...a, photo } : { ...a, photo: undefined, look: undefined };

  const setRegion = (r: Region, c: string) => setA((x) => ({ ...x, [REGION_FIELD[r]]: c }));
  const upd = (patch: Partial<PhotoAvatar>) => setPhoto((p) => (p ? { ...p, ...patch } : p));
  const [aspect, setAspect] = useState(1);
  const tall = aspect > 1.3;
  const corpo = kind === 'corpo';
  const setKind = (k: 'rosto' | 'corpo') => {
    setKindState(k);
    if (photo && (photo.kind ?? 'rosto') !== k) upd(k === 'corpo' ? { ...BODY_START } : { kind: 'rosto', zoom: 1, ox: 0, oy: faceOy(aspect), frame: DEFAULT_PHOTO_STYLE.frame });
  };
  // arrastar a foto no palco para enquadrar; a rodinha do mouse aproxima/afasta
  const q = (v: number, lo: number, hi: number) => Math.round(Math.max(lo, Math.min(hi, v)) * 50) / 50;
  const stageEvents = mode === 'foto' && photo
    ? {
        onPointerDown: (e: React.PointerEvent) => {
          (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY, ox: photo.ox, oy: photo.oy, t: 0 };
        },
        onPointerMove: (e: React.PointerEvent) => {
          const d = drag.current;
          if (!d) return;
          const now = performance.now();
          if (now - d.t < 70) return;
          d.t = now;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (corpo) upd({ ox: q(d.ox - dx / 140, -1, 1), oy: q(d.oy - dy / 140, -1, 1) });
          else upd({ ox: q(d.ox + dx / 50, -1.5, 1.5), oy: q(d.oy + dy / 50, -1.5, 1.5) });
        },
        onPointerUp: () => { drag.current = null; },
        onPointerCancel: () => { drag.current = null; },
        onWheel: (e: React.WheelEvent) => upd({ zoom: q(photo.zoom - e.deltaY * 0.0015, corpo ? 1 : 0.8, 3) }),
      }
    : {};
  const confirm = () => {
    setProfile({ name: name.trim().slice(0, 18) || 'Jogador(a)', avatar: shown });
    back();
  };
  const sameChar = (c: CharacterDef) =>
    c.avatar.preset === a.preset && (['skin', 'hair', 'shirt', 'pants', 'shoes', 'glasses'] as Region[]).every((r) => regionColor(c.avatar, r) === regionColor(a, r));

  const onFile = async (f?: File | null) => {
    if (!f) return;
    setErr('');
    if (!f.type.startsWith('image/')) return setErr('Escolha um arquivo de imagem (JPG, PNG ou WEBP).');
    if (f.size > 15 * 1024 * 1024) return setErr('A foto é muito grande (máximo de 15 MB).');
    setBusy(true);
    try {
      const { src, thumb, aspect } = await processUpload(f);
      if (kind === 'corpo') setPhoto({ src, thumb, ...DEFAULT_PHOTO_STYLE, ...BODY_START });
      else setPhoto({ src, thumb, ...DEFAULT_PHOTO_STYLE, oy: faceOy(aspect) });
      setAspect(aspect);
      setMode('foto');
      setEditing(true);
    } catch {
      setErr('Não consegui abrir essa foto. Tente outra imagem.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="page-head" role="banner">
        <button className="btn sm ghost" onClick={back} aria-label="Voltar">
          ←
        </button>
        <h1>Personalizar seu Avatar</h1>
      </div>
      <div className="page-body" role="main" id="conteudo" tabIndex={-1}>
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
          <div className={`avatar-stage ${mode === 'foto' && photo ? 'photo-stage' : ''}`} {...stageEvents}>
            <CharacterArt a={shown} height={360} />
            {mode === 'foto' && photo && <div className="photo-stage-tip">✋ Arraste para enquadrar{corpo ? '' : ' o rosto'} · 🖱️ rodinha = zoom</div>}
          </div>
          <div className="card-light col" style={{ gap: 12 }}>
            <div className="row wrap" role="radiogroup" aria-label="Tipo de avatar">
              <button role="radio" aria-checked={mode === 'foto'} className={`btn sm ${mode === 'foto' ? 'yellow' : 'light'}`} onClick={() => setMode('foto')}>
                📷 Minha foto
              </button>
              <button role="radio" aria-checked={mode === 'personagem'} className={`btn sm ${mode === 'personagem' ? 'yellow' : 'light'}`} onClick={() => setMode('personagem')}>
                🖼️ Personagens
              </button>
            </div>

            {mode === 'foto' && (
              <>
                <div className="col" style={{ gap: 6 }}>
                  <div className="bold small">Como usar a foto?</div>
                  <div className="row wrap" role="radiogroup" aria-label="Tipo de foto">
                    <button role="radio" aria-checked={!corpo} className={`btn sm ${!corpo ? 'yellow' : 'light'}`} onClick={() => setKind('rosto')}>🙂 Só o rosto</button>
                    <button role="radio" aria-checked={corpo} className={`btn sm ${corpo ? 'yellow' : 'light'}`} onClick={() => setKind('corpo')}>🧍 Corpo inteiro</button>
                  </div>
                  <span className="tiny muted">
                    {corpo
                      ? 'Use uma foto sua de pé, da cabeça aos pés. O fundo sai sozinho (funciona melhor com parede lisa atrás) e você vira uma figurinha no jogo.'
                      : 'A foto vira a cabeça do seu boneco, e você escolhe a roupa e os acessórios.'}
                  </span>
                  {photo && !corpo && tall && <div className="notice info small">💡 Essa foto parece de corpo inteiro. Que tal escolher <b>🧍 Corpo inteiro</b>?</div>}
                </div>
                {!photo ? (
                  <>
                    <label className="photo-drop" style={{ display: 'grid', placeItems: 'center', gap: 6, padding: 22, border: '3px dashed #6366f1', borderRadius: 16, textAlign: 'center', cursor: 'pointer', background: 'rgba(99,102,241,0.08)' }}>
                      <span style={{ fontSize: 40 }} aria-hidden="true">📷</span>
                      <b>Envie a sua foto</b>
                      <span className="small muted">{corpo ? 'Toque aqui para escolher uma foto de corpo inteiro (de pé, da cabeça aos pés).' : 'Toque aqui para escolher uma imagem do aparelho (de preferência com o rosto de frente).'}</span>
                      <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} aria-label="Enviar foto do aparelho" />
                    </label>
                    <label className="btn sm light" style={{ cursor: 'pointer', textAlign: 'center' }}>
                      📸 Tirar uma foto agora
                       <input type="file" accept="image/*" capture={corpo ? 'environment' : 'user'} style={{ display: 'none' }} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} aria-label="Tirar foto com a câmera" />
                    </label>
                    {busy && <div className="notice info small">Preparando a sua foto…</div>}
                    <div className="tiny muted">🔒 A foto fica só no seu aparelho. Para os amigos no multiplayer vai apenas uma miniatura pequena.</div>
                    <button className="btn sm light" disabled title="Envie uma foto primeiro">🎨 Customizar meu avatar a partir da foto</button>
                  </>
                ) : (
                  <>
                    <div className="row wrap">
                      <button className={`btn sm ${editing ? 'green' : 'yellow'}`} aria-expanded={editing} onClick={() => setEditing(!editing)}>
                        🎨 {editing ? 'Fechar a customização' : 'Customizar meu avatar a partir da foto'}
                      </button>
                      <label className="btn sm light" style={{ cursor: 'pointer' }}>
                        🔄 Trocar foto
                        <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} aria-label="Trocar a foto" />
                      </label>
                      <button className="btn sm light" onClick={() => { setPhoto(undefined); setEditing(false); }}>🗑️ Remover foto</button>
                    </div>
                    {busy && <div className="notice info small">Preparando a sua foto…</div>}
                    {editing && (
                      <>
                        <div className="col" style={{ gap: 4 }}>
                          <label className="field small">{corpo ? 'Aproximar (cortar sobras da foto)' : 'Tamanho do rosto'}
                            <input type="range" min={corpo ? 1 : 0.8} max={3} step={0.05} value={photo.zoom} onChange={(e) => upd({ zoom: +e.target.value })} aria-label="Aproximar ou afastar a foto" />
                          </label>
                          <label className="field small">Mover para os lados
                            <input type="range" min={corpo ? -1 : -1.5} max={corpo ? 1 : 1.5} step={0.02} value={photo.ox} onChange={(e) => upd({ ox: +e.target.value })} aria-label="Mover a foto na horizontal" />
                          </label>
                          <label className="field small">Mover para cima e para baixo
                            <input type="range" min={corpo ? -1 : -1.5} max={corpo ? 1 : 1.5} step={0.02} value={photo.oy} onChange={(e) => upd({ oy: +e.target.value })} aria-label="Mover a foto na vertical" />
                          </label>
                          {corpo ? (
                            <button className="btn xs light" style={{ alignSelf: 'start' }} onClick={() => upd({ turn: ((photo.turn ?? 0) + 1) % 4 })}>↻ Girar a foto (se ela estiver deitada)</button>
                          ) : (
                            <label className="field small">Girar o rosto
                              <input type="range" min={-45} max={45} step={1} value={photo.rot ?? 0} onChange={(e) => upd({ rot: +e.target.value })} aria-label="Girar a foto" />
                            </label>
                          )}
                          <label className="field small">☀️ Brilho
                            <input type="range" min={-0.5} max={0.5} step={0.02} value={photo.light ?? 0} onChange={(e) => upd({ light: +e.target.value })} aria-label="Brilho da foto" />
                          </label>
                          <label className="field small">◐ Contraste
                            <input type="range" min={-0.5} max={0.5} step={0.02} value={photo.contrast ?? 0} onChange={(e) => upd({ contrast: +e.target.value })} aria-label="Contraste da foto" />
                          </label>
                        </div>
                        {corpo && (
                          <div className="col" style={{ gap: 4 }}>
                            <label className="row small" style={{ gap: 8, cursor: 'pointer' }}>
                              <input type="checkbox" checked={photo.bgRemove !== false} onChange={(e) => upd({ bgRemove: e.target.checked })} />
                              <b>✂️ Tirar o fundo automaticamente</b>
                            </label>
                            {photo.bgRemove !== false && (
                              <label className="field small">Força do recorte (aumente se sobrou fundo; diminua se cortou você)
                                <input type="range" min={10} max={90} step={2} value={photo.bgTol ?? 40} onChange={(e) => upd({ bgTol: +e.target.value })} aria-label="Força do recorte do fundo" />
                              </label>
                            )}
                          </div>
                        )}
                        <div className="col" style={{ gap: 6 }}>
                          <div className="bold small">Estilo da foto</div>
                          <div className="row wrap" role="radiogroup" aria-label="Estilo da foto">
                            {PHOTO_FILTERS.map((f) => (
                              <button key={f.id} role="radio" aria-checked={photo.filter === f.id} className={`btn xs ${photo.filter === f.id ? 'yellow' : 'light'}`} onClick={() => upd({ filter: f.id })}>{f.label}</button>
                            ))}
                          </div>
                        </div>
                        <div className="col" style={{ gap: 6 }}>
                          <div className="bold small">Acessório</div>
                          <div className="row wrap" role="radiogroup" aria-label="Acessório">
                            {PHOTO_ACCESSORIES.map((f) => (
                              <button key={f.id} role="radio" aria-checked={photo.accessory === f.id} className={`btn xs ${photo.accessory === f.id ? 'yellow' : 'light'}`} onClick={() => upd({ accessory: f.id })}>{f.label}</button>
                            ))}
                          </div>
                        </div>
                        <ColorRow label={corpo ? (photo.bgRemove !== false ? 'Contorno de figurinha' : 'Moldura do cartaz') : 'Moldura da foto'} colors={FRAME_COLORS} value={photo.frame} onChange={(c) => upd({ frame: c })} />
                        {!corpo && (
                          <>
                            <ColorRow label="Camisa" colors={SHIRT_COLORS} value={photo.shirt} onChange={(c) => upd({ shirt: c })} />
                            <ColorRow label="Calça" colors={PANTS_COLORS} value={photo.pants} onChange={(c) => upd({ pants: c })} />
                            <ColorRow label="Tênis" colors={SHOE_COLORS} value={photo.shoes} onChange={(c) => upd({ shoes: c })} />
                          </>
                        )}
                        <button className="btn sm light" onClick={() => upd({ ...DEFAULT_PHOTO_STYLE, ...(corpo ? BODY_START : {}) })}>↺ Voltar ao estilo inicial</button>
                      </>
                    )}
                  </>
                )}
                {err && <div className="notice err small" role="alert">{err}</div>}
              </>
            )}

            {mode === 'personagem' && (<>
            <div className="tabs" role="tablist" aria-label="Seções">
              {(['personagens', 'pele', 'cabelo', 'roupa', 'misturar'] as const).map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                  {{ personagens: '⭐ Personagens', pele: '🙂 Pele', cabelo: '💇 Cabelo', roupa: '👕 Roupa e tênis', misturar: '🎨 Misturar estilos' }[t]}
                </button>
              ))}
            </div>
            {tab === 'personagens' && (
              <>
                <div className="char-grid">
                  {CHARACTERS.map((c) => (
                    <CharacterThumb key={c.id} c={c} selected={sameChar(c)} onClick={() => setA({ ...c.avatar })} />
                  ))}
                </div>
                <div className="tiny muted">Escolha um personagem e depois ajuste os detalhes nas outras abas.</div>
              </>
            )}
            {tab === 'pele' && <Swatches region="skin" value={regionColor(a, 'skin')} onChange={(c) => setRegion('skin', c)} />}
            {tab === 'cabelo' && (
              <>
                <div className="bold small">Estilo do cabelo</div>
                <div className="row wrap">
                  {PICKABLE_BASES.map((p) => (
                    <button key={p} className={`btn sm ${a.preset === p ? 'yellow' : 'light'}`} onClick={() => setA((x) => ({ ...x, preset: p, hairStyle: 'cacheado' }))}>
                      {BASES[p].label}
                    </button>
                  ))}
                </div>
                <Swatches region="hair" value={regionColor(a, 'hair')} onChange={(c) => setRegion('hair', c)} />
                {a.preset !== 'cacheado' && <Swatches region="glasses" value={regionColor(a, 'glasses')} onChange={(c) => setRegion('glasses', c)} />}
              </>
            )}
            {tab === 'roupa' && (
              <>
                <Swatches region="shirt" value={regionColor(a, 'shirt')} onChange={(c) => setRegion('shirt', c)} />
                <Swatches region="pants" value={regionColor(a, 'pants')} onChange={(c) => setRegion('pants', c)} />
                <Swatches region="shoes" value={regionColor(a, 'shoes')} onChange={(c) => setRegion('shoes', c)} />
              </>
            )}
            {tab === 'misturar' && (
              <>
                <div className="small">Aplique as cores (pele, cabelo, roupa, tênis e óculos) de outro personagem no seu estilo atual de cabelo e pose:</div>
                <div className="char-grid">
                  {CHARACTERS.map((c) => (
                    <CharacterThumb
                      key={c.id}
                      c={c}
                      selected={false}
                      onClick={() =>
                        setA((x) => ({
                          ...x,
                          skin: c.avatar.skin,
                          hairColor: c.avatar.hairColor,
                          shirt: c.avatar.shirt,
                          pants: c.avatar.pants,
                          shoes: c.avatar.shoes,
                          glassesColor: c.avatar.glassesColor,
                        }))
                      }
                    />
                  ))}
                </div>
              </>
            )}
            <button className="btn sm light" onClick={() => setA((x) => ({ ...x, skin: '', hairColor: '', shirt: '', pants: '', shoes: '', glassesColor: '' }))}>
              ↺ Voltar às cores originais
            </button>
            </>)}
            <label className="field">
              Seu nome no jogo
              <input className="input" placeholder="Jogador(a)" value={name} maxLength={18} onChange={(e) => setName(e.target.value)} />
            </label>
            <button className="btn green big block" onClick={confirm}>
              Confirmar avatar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
