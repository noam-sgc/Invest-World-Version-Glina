import { useState } from 'react';
import { CharacterArt } from '../components/Characters';
import { BASES, CHARACTERS, PALETTES, regionColor, useCharacterImage, type CharacterDef, type Region } from '../art/characters';
import { useGame } from '../store/game';
import { useUI } from '../store/ui';
import type { AvatarConfig, CharacterPreset } from '../types';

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

/** Editor de avatar: escolhe uma ilustração e muda detalhes direto na arte. */
export default function AvatarScreen() {
  const profile = useGame((s) => s.profile);
  const setProfile = useGame((s) => s.setProfile);
  const back = useUI((s) => s.back);
  const [a, setA] = useState<AvatarConfig>(profile.avatar.preset ? profile.avatar : { ...CHARACTERS[0].avatar });
  const [name, setName] = useState(profile.name === 'Jogador(a)' ? '' : profile.name);
  const [tab, setTab] = useState<'personagens' | 'pele' | 'cabelo' | 'roupa' | 'misturar'>('personagens');

  const setRegion = (r: Region, c: string) => setA((x) => ({ ...x, [REGION_FIELD[r]]: c }));
  const confirm = () => {
    setProfile({ name: name.trim().slice(0, 18) || 'Jogador(a)', avatar: a });
    back();
  };
  const sameChar = (c: CharacterDef) =>
    c.avatar.preset === a.preset && (['skin', 'hair', 'shirt', 'pants', 'shoes', 'glasses'] as Region[]).every((r) => regionColor(c.avatar, r) === regionColor(a, r));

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
          <div className="avatar-stage">
            <CharacterArt a={a} height={360} />
          </div>
          <div className="card-light col" style={{ gap: 12 }}>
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
                  {(Object.keys(BASES) as CharacterPreset[]).map((p) => (
                    <button key={p} className={`btn sm ${a.preset === p ? 'yellow' : 'light'}`} onClick={() => setA((x) => ({ ...x, preset: p, hairStyle: p === 'trancas' ? 'trancas' : 'cacheado' }))}>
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
