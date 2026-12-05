/**
 * Ilustrações animadas (SVG) para as aulas da Biblioteca: uma cena por assunto.
 * Tudo desenhado aqui, sem imagens externas, para funcionar offline e carregar na hora.
 */
import { translate } from '../i18n';

export type ArtKey =
  | 'money' | 'budget' | 'goals' | 'inflation' | 'compound' | 'bond' | 'stock' | 'funds' | 'company' | 'cota'
  | 'token' | 'chain' | 'registry' | 'globe' | 'exchange' | 'risk' | 'wallet' | 'offshore' | 'tax' | 'security' | 'analysis' | 'lenses';

const RULES: [RegExp, ArtKey][] = [
  [/^tax-offshore|^offshore/, 'offshore'],
  [/^tax-|tributacao|custos-impostos/, 'tax'],
  [/blockchain|emissor-custodia/, 'chain'],
  [/registro-propriedade|direitos-riscos/, 'registry'],
  [/tokeniza|representacao-digital/, 'token'],
  [/cota|capital-social/, 'cota'],
  [/seguranca|corretora-custodia/, 'security'],
  [/carteira|diversifica/, 'wallet'],
  [/risco|perfil/, 'risk'],
  [/cambio|spread/, 'exchange'],
  [/moedas|economia-mundial|primeiros-passos|comercio/, 'globe'],
  [/etf|fundos|fiis/, 'funds'],
  [/bolsa|acoes|indices/, 'stock'],
  [/empresa|produtos-precos|custos-lucro|sociedades/, 'company'],
  [/juros-compostos|rentabilidade/, 'compound'],
  [/inflacao/, 'inflation'],
  [/renda-fixa|tesouro|investimento-nacional/, 'bond'],
  [/analise|checklist/, 'analysis'],
  [/orcamento/, 'budget'],
  [/consumo|metas/, 'goals'],
  [/dinheiro/, 'money'],
];

export function artFor(topicId: string): ArtKey {
  for (const [re, k] of RULES) if (re.test(topicId)) return k;
  return 'money';
}

export const ART_CAPTION: Record<ArtKey, string> = {
  money: 'O dinheiro circula pela cidade', budget: 'Receitas, despesas e a sobra', goals: 'Guardar um pouco para chegar à meta',
  inflation: 'Os preços sobem com a inflação', compound: 'Juros sobre juros: a bola de neve', bond: 'Emprestar dinheiro e receber juros',
  stock: 'O sobe e desce da Bolsa', funds: 'Uma cesta com vários investimentos', company: 'Uma empresa: custos, vendas e lucro',
  cota: 'A empresa dividida em fatias (cotas)', token: 'Um bem real vira um registro digital', chain: 'Blocos ligados: ninguém apaga escondido',
  registry: 'O registro prova quem é o dono', globe: 'Moedas e economias pelo mundo', exchange: 'Trocando uma moeda por outra',
  risk: 'Pesar risco e retorno', wallet: 'Uma carteira bem dividida', offshore: 'Investir e ter empresas fora do país',
  tax: 'Impostos fazem parte da conta', security: 'Guardar bem: custódia e segurança', analysis: 'Analisar antes de decidir',
  lenses: 'Os seis conteúdos do módulo',
};

const Coin = ({ x, y, r = 14, sym = '$', fill = '#facc15' }: { x: number; y: number; r?: number; sym?: string; fill?: string }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={fill} stroke="#a16207" strokeWidth={2.5} />
    <circle cx={x} cy={y} r={r - 4} fill="none" stroke="#fde68a" strokeWidth={1.5} />
    <text x={x} y={y + r * 0.38} textAnchor="middle" fontSize={r * (sym.length > 2 ? 0.6 : sym.length > 1 ? 0.8 : 1.05)} fontWeight={900} fill="#854d0e">{sym}</text>
  </g>
);

function Scene({ k }: { k: ArtKey }) {
  switch (k) {
    case 'money':
      return (
        <g>
          <circle cx="160" cy="104" r="62" fill="none" stroke="#93c5fd" strokeWidth="4" strokeDasharray="8 8" className="la-spin" style={{ transformOrigin: '160px 104px' }} />
          {[['🌾', 160, 34], ['🏭', 228, 104], ['🏪', 160, 172], ['🧑', 92, 104]].map(([e, x, y]) => (
            <g key={e as string}><circle cx={x as number} cy={y as number} r="24" fill="#fff" stroke="#1e40af" strokeWidth="3" /><text x={x as number} y={(y as number) + 9} textAnchor="middle" fontSize="26">{e}</text></g>
          ))}
          <g className="la-orbit" style={{ transformOrigin: '160px 104px' }}><Coin x={204} y={58} r={12} /></g>
          <g className="la-orbit d2" style={{ transformOrigin: '160px 104px' }}><Coin x={116} y={150} r={12} /></g>
        </g>
      );
    case 'budget':
      return (
        <g>
          <rect x="70" y="26" width="180" height="152" rx="14" fill="#fff" stroke="#1e40af" strokeWidth="4" />
          <rect x="128" y="16" width="64" height="20" rx="6" fill="#64748b" />
          <rect x="96" y="142" width="34" height="0" fill="#22c55e" className="la-bar" style={{ ['--h' as string]: '96px' }} />
          <rect x="143" y="142" width="34" height="0" fill="#ef4444" className="la-bar d2" style={{ ['--h' as string]: '62px' }} />
          <rect x="190" y="142" width="34" height="0" fill="#f59e0b" className="la-bar d3" style={{ ['--h' as string]: '30px' }} />
          <line x1="88" y1="142" x2="234" y2="142" stroke="#334155" strokeWidth="3" />
          <text x="113" y="162" textAnchor="middle" fontSize="12" fontWeight="800" fill="#166534">{translate('entra')}</text>
          <text x="160" y="162" textAnchor="middle" fontSize="12" fontWeight="800" fill="#991b1b">{translate('sai')}</text>
          <text x="207" y="162" textAnchor="middle" fontSize="12" fontWeight="800" fill="#92400e">{translate('sobra')}</text>
        </g>
      );
    case 'goals':
      return (
        <g>
          <ellipse cx="140" cy="122" rx="66" ry="50" fill="#f9a8d4" stroke="#be185d" strokeWidth="4" />
          <circle cx="198" cy="112" r="20" fill="#f9a8d4" stroke="#be185d" strokeWidth="4" />
          <circle cx="204" cy="108" r="3" fill="#831843" /><circle cx="214" cy="116" r="2.5" fill="#831843" />
          <rect x="120" y="70" width="34" height="6" rx="3" fill="#831843" />
          <rect x="100" y="164" width="12" height="20" rx="4" fill="#be185d" /><rect x="164" y="164" width="12" height="20" rx="4" fill="#be185d" />
          <g className="la-drop"><Coin x={137} y={40} r={13} /></g>
          <line x1="262" y1="40" x2="262" y2="184" stroke="#334155" strokeWidth="4" />
          <path d="M262 40 L300 52 L262 64 Z" fill="#22c55e" className="la-wave" />
          <text x="262" y="196" textAnchor="middle" fontSize="12" fontWeight="800" fill="#e2e8f0">{translate('META')}</text>
        </g>
      );
    case 'inflation':
      return (
        <g>
          <rect x="66" y="30" width="26" height="130" rx="13" fill="#fff" stroke="#334155" strokeWidth="4" />
          <circle cx="79" cy="164" r="22" fill="#ef4444" stroke="#334155" strokeWidth="4" />
          <rect x="72" y="150" width="14" height="0" fill="#ef4444" className="la-bar" style={{ ['--h' as string]: '108px' }} />
          {[0, 1, 2].map((i) => (
            <g key={i} className={`la-rise d${i + 1}`}>
              <rect x={128 + i * 58} y={128 - i * 34} width="50" height="30" rx="6" fill="#fde68a" stroke="#a16207" strokeWidth="3" />
              <text x={153 + i * 58} y={148 - i * 34} textAnchor="middle" fontSize="14" fontWeight="900" fill="#7c2d12">R${(5 + i * 2).toFixed(0)}</text>
            </g>
          ))}
          <path d="M122 184 L296 116" stroke="#ef4444" strokeWidth="5" markerEnd="url(#la-arrow)" className="la-draw" />
        </g>
      );
    case 'compound':
      return (
        <g>
          {[18, 26, 38, 54, 76, 104].map((h, i) => (
            <rect key={i} x={70 + i * 32} y={170} width="22" height="0" rx="4" fill={i < 3 ? '#60a5fa' : '#22c55e'} className={`la-bar d${(i % 3) + 1}`} style={{ ['--h' as string]: `${h}px`, animationDelay: `${i * 0.18}s` }} />
          ))}
          <path d="M70 160 Q170 150 262 54" fill="none" stroke="#facc15" strokeWidth="4" strokeDasharray="6 6" className="la-draw" />
          <circle cx="262" cy="54" r="16" fill="#fff" stroke="#93c5fd" strokeWidth="3" className="la-pulse" style={{ transformOrigin: '262px 54px' }} />
          <line x1="60" y1="170" x2="270" y2="170" stroke="#e2e8f0" strokeWidth="3" />
        </g>
      );
    case 'bond':
      return (
        <g>
          <path d="M60 70 L130 34 L200 70 Z" fill="#cbd5e1" stroke="#334155" strokeWidth="3" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={72 + i * 34} y="76" width="14" height="70" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />)}
          <rect x="60" y="146" width="140" height="14" fill="#94a3b8" stroke="#334155" strokeWidth="3" />
          <text x="130" y="62" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e293b">{translate('BANCO')}</text>
          <g className="la-float">
            <rect x="200" y="74" width="92" height="66" rx="8" fill="#fef9c3" stroke="#a16207" strokeWidth="3" />
            <text x="246" y="98" textAnchor="middle" fontSize="12" fontWeight="900" fill="#713f12">{translate('TÍTULO')}</text>
            <text x="246" y="118" textAnchor="middle" fontSize="16" fontWeight="900" fill="#15803d">{translate('+ juros')}</text>
            <circle cx="276" cy="130" r="7" fill="#dc2626" />
          </g>
          <g className="la-orbit" style={{ transformOrigin: '200px 110px' }}><Coin x={230} y={168} r={11} /></g>
        </g>
      );
    case 'stock':
      return (
        <g>
          <rect x="54" y="28" width="212" height="148" rx="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
          {[[78, 110, 40, 1], [102, 96, 30, 0], [126, 84, 44, 1], [150, 100, 26, 0], [174, 70, 40, 1], [198, 60, 34, 1], [222, 74, 22, 0], [246, 46, 40, 1]].map(([x, y, h, up], i) => (
            <g key={i} className="la-pop" style={{ animationDelay: `${i * 0.12}s` }}>
              <line x1={x} y1={y - 10} x2={x} y2={y + h + 10} stroke={up ? '#4ade80' : '#f87171'} strokeWidth="2" />
              <rect x={x - 7} y={y} width="14" height={h} rx="2" fill={up ? '#22c55e' : '#ef4444'} />
            </g>
          ))}
          <path d="M66 150 L110 132 L150 140 L196 96 L250 70" fill="none" stroke="#facc15" strokeWidth="3" className="la-draw" />
        </g>
      );
    case 'funds':
      return (
        <g>
          <path d="M80 100 L240 100 L222 178 L98 178 Z" fill="#d97706" stroke="#78350f" strokeWidth="4" />
          <path d="M100 100 Q160 30 220 100" fill="none" stroke="#78350f" strokeWidth="6" />
          {[['📈', 110, 92], ['🏢', 146, 84], ['🏠', 182, 88], ['🌍', 214, 94], ['💵', 128, 70]].map(([e, x, y], i) => (
            <text key={i} x={x as number} y={y as number} textAnchor="middle" fontSize="28" className="la-pop" style={{ animationDelay: `${i * 0.2}s` }}>{e}</text>
          ))}
          {[0, 1, 2].map((i) => <line key={i} x1={100 + i * 4} y1={122 + i * 20} x2={220 - i * 4} y2={122 + i * 20} stroke="#78350f" strokeWidth="2" opacity=".5" />)}
        </g>
      );
    case 'company':
      return (
        <g>
          <rect x="80" y="70" width="160" height="108" fill="#fff" stroke="#1e3a8a" strokeWidth="4" />
          <path d="M70 70 L250 70 L238 44 L82 44 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="3" />
          {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={82 + i * 26} y="70" width="13" height="16" fill="#fff" opacity=".85" />)}
          <rect x="140" y="118" width="40" height="60" fill="#60a5fa" stroke="#1e3a8a" strokeWidth="3" />
          <rect x="96" y="100" width="34" height="28" fill="#bae6fd" stroke="#1e3a8a" strokeWidth="3" />
          <rect x="190" y="100" width="34" height="28" fill="#bae6fd" stroke="#1e3a8a" strokeWidth="3" />
          <g className="la-float"><rect x="250" y="40" width="58" height="34" rx="8" fill="#22c55e" /><text x="279" y="62" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">{translate('LUCRO')}</text></g>
        </g>
      );
    case 'cota':
      return (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a0 = (i / 6) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 6) * Math.PI * 2 - Math.PI / 2;
            const cx = 160, cy = 104, r = 76;
            const mid = (a0 + a1) / 2;
            return (
              <g key={i} className="la-slice" style={{ ['--dx' as string]: `${Math.cos(mid) * 14}px`, ['--dy' as string]: `${Math.sin(mid) * 14}px`, animationDelay: `${i * 0.25}s` }}>
                <path d={`M${cx} ${cy} L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`} fill={['#f97316', '#facc15', '#22c55e', '#38bdf8', '#a78bfa', '#f472b6'][i]} stroke="#fff" strokeWidth="3" />
                <text x={cx + r * 0.6 * Math.cos(mid)} y={cy + r * 0.6 * Math.sin(mid) + 5} textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e293b">1/6</text>
              </g>
            );
          })}
        </g>
      );
    case 'token':
      return (
        <g>
          <rect x="56" y="64" width="80" height="110" fill="#e2e8f0" stroke="#334155" strokeWidth="3" />
          {[0, 1, 2].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={68 + c * 34} y={78 + r * 30} width="22" height="18" fill="#7dd3fc" />))}
          <path d="M150 118 L190 118" stroke="#facc15" strokeWidth="5" strokeDasharray="6 5" className="la-dash" />
          <path d="M186 106 L202 118 L186 130 Z" fill="#facc15" />
          <g className="la-spin-y" style={{ transformOrigin: '250px 118px' }}>
            <circle cx="250" cy="118" r="42" fill="#a78bfa" stroke="#4c1d95" strokeWidth="4" />
            <rect x="232" y="100" width="36" height="36" rx="4" fill="none" stroke="#fff" strokeWidth="3" />
            {[0, 1, 2].map((i) => <line key={i} x1={238 + i * 12} y1="100" x2={238 + i * 12} y2="92" stroke="#fff" strokeWidth="3" />)}
            <text x="250" y="124" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff">T</text>
          </g>
        </g>
      );
    case 'chain':
      return (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} className="la-pop" style={{ animationDelay: `${i * 0.3}s` }}>
              <rect x={30 + i * 72} y="70" width="54" height="64" rx="10" fill={['#6366f1', '#8b5cf6', '#0ea5e9', '#14b8a6'][i]} stroke="#fff" strokeWidth="3" />
              <text x={57 + i * 72} y="98" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fff">{translate('BLOCO')}</text>
              <text x={57 + i * 72} y="118" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff">#{i + 1}</text>
              {i < 3 && <path d={`M${84 + i * 72} 102 L${102 + i * 72} 102`} stroke="#facc15" strokeWidth="6" strokeLinecap="round" />}
            </g>
          ))}
          <text x="160" y="170" textAnchor="middle" fontSize="11" fontWeight="800" fill="#e2e8f0">{translate('cada bloco guarda a “impressão digital” do anterior')}</text>
        </g>
      );
    case 'registry':
      return (
        <g>
          <rect x="84" y="24" width="152" height="160" rx="8" fill="#fff" stroke="#334155" strokeWidth="4" />
          <text x="160" y="52" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1e293b">{translate('REGISTRO')}</text>
          {[0, 1, 2, 3].map((i) => <rect key={i} x="104" y={66 + i * 18} width={i === 3 ? 70 : 112} height="7" rx="3" fill="#cbd5e1" />)}
          <path d="M108 150 Q130 136 150 152" fill="none" stroke="#1e40af" strokeWidth="3" />
          <g className="la-stamp" style={{ transformOrigin: '204px 148px' }}>
            <circle cx="204" cy="148" r="28" fill="rgba(255,255,255,.85)" stroke="#dc2626" strokeWidth="5" />
            <text x="204" y="152" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#dc2626">{translate('DONO ✓')}</text>
          </g>
        </g>
      );
    case 'globe':
      return (
        <g>
          <circle cx="160" cy="104" r="70" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="4" />
          <path d="M120 60 q20 -10 34 6 q-6 18 10 26 q-14 18 -34 6 q-16 -10 -10 -38z M180 120 q22 -6 30 12 q-10 22 -30 18 q-12 -14 0 -30z M108 128 q12 0 16 14 q-10 10 -20 0z" fill="#4ade80" />
          <ellipse cx="160" cy="104" rx="70" ry="24" fill="none" stroke="#bfdbfe" strokeWidth="2" opacity=".6" />
          <g className="la-orbit" style={{ transformOrigin: '160px 104px' }}><Coin x={160} y={18} r={14} sym="$" /></g>
          <g className="la-orbit d2" style={{ transformOrigin: '160px 104px' }}><Coin x={160} y={190} r={14} sym="€" fill="#a5f3fc" /></g>
          <g className="la-orbit d3" style={{ transformOrigin: '160px 104px' }}><Coin x={248} y={104} r={14} sym="¥" fill="#fecaca" /></g>
        </g>
      );
    case 'exchange':
      return (
        <g>
          <g className="la-float"><Coin x={96} y={104} r={44} sym="R$" /></g>
          <g className="la-float d2"><Coin x={224} y={104} r={44} sym="US$" fill="#86efac" /></g>
          <path d="M140 80 Q160 60 180 80" fill="none" stroke="#fff" strokeWidth="5" markerEnd="url(#la-arrow-w)" />
          <path d="M180 128 Q160 148 140 128" fill="none" stroke="#fff" strokeWidth="5" markerEnd="url(#la-arrow-w)" />
          <rect x="120" y="164" width="80" height="26" rx="8" fill="#fef08a" /><text x="160" y="182" textAnchor="middle" fontSize="12" fontWeight="900" fill="#713f12">{translate('+ spread')}</text>
        </g>
      );
    case 'risk':
      return (
        <g>
          <rect x="154" y="40" width="12" height="130" fill="#64748b" />
          <rect x="120" y="168" width="80" height="14" rx="6" fill="#475569" />
          <g className="la-tilt" style={{ transformOrigin: '160px 46px' }}>
            <rect x="70" y="42" width="180" height="8" rx="4" fill="#94a3b8" />
            <line x1="84" y1="50" x2="84" y2="96" stroke="#94a3b8" strokeWidth="2" /><line x1="236" y1="50" x2="236" y2="96" stroke="#94a3b8" strokeWidth="2" />
            <path d="M56 96 L112 96 Q84 124 56 96Z" fill="#fca5a5" stroke="#991b1b" strokeWidth="3" />
            <path d="M208 96 L264 96 Q236 124 208 96Z" fill="#86efac" stroke="#166534" strokeWidth="3" />
            <text x="84" y="90" textAnchor="middle" fontSize="12" fontWeight="900" fill="#fecaca">{translate('RISCO')}</text>
            <text x="236" y="90" textAnchor="middle" fontSize="12" fontWeight="900" fill="#bbf7d0">{translate('RETORNO')}</text>
          </g>
        </g>
      );
    case 'wallet':
      return (
        <g>
          <rect x="44" y="70" width="140" height="96" rx="14" fill="#16a34a" stroke="#14532d" strokeWidth="4" />
          <rect x="140" y="98" width="52" height="40" rx="10" fill="#15803d" stroke="#14532d" strokeWidth="3" /><circle cx="160" cy="118" r="6" fill="#facc15" />
          <rect x="56" y="54" width="100" height="26" rx="4" fill="#bbf7d0" transform="rotate(-6 106 67)" />
          <g className="la-spin" style={{ transformOrigin: '250px 104px', animationDuration: '14s' }}>
            <circle cx="250" cy="104" r="48" fill="#38bdf8" />
            <path d="M250 104 L250 56 A48 48 0 0 1 296 116 Z" fill="#facc15" />
            <path d="M250 104 L296 116 A48 48 0 0 1 222 143 Z" fill="#a78bfa" />
            <circle cx="250" cy="104" r="18" fill="#1e3a8a" />
          </g>
        </g>
      );
    case 'offshore':
      return (
        <g>
          <path d="M20 160 Q60 150 100 160 T180 160 T260 160 T340 160 L340 200 L20 200Z" fill="#38bdf8" className="la-wave" />
          <ellipse cx="160" cy="160" rx="90" ry="22" fill="#fde68a" stroke="#ca8a04" strokeWidth="3" />
          <path d="M150 158 Q146 110 160 70" fill="none" stroke="#92400e" strokeWidth="8" strokeLinecap="round" />
          <g className="la-sway" style={{ transformOrigin: '160px 70px' }}>
            <path d="M160 70 Q130 50 108 70 M160 70 Q190 48 214 66 M160 70 Q150 40 130 34 M160 70 Q176 40 198 36" fill="none" stroke="#16a34a" strokeWidth="10" strokeLinecap="round" />
          </g>
          <g className="la-float"><rect x="196" y="122" width="44" height="30" rx="5" fill="#7c3aed" stroke="#3b0764" strokeWidth="3" /><rect x="210" y="114" width="16" height="10" rx="3" fill="none" stroke="#3b0764" strokeWidth="3" /></g>
          <circle cx="270" cy="40" r="20" fill="#fde047" className="la-pulse" style={{ transformOrigin: '270px 40px' }} />
        </g>
      );
    case 'tax':
      return (
        <g>
          <path d="M96 24 L224 24 L224 176 L210 166 L196 176 L182 166 L168 176 L154 166 L140 176 L126 166 L112 176 L96 166 Z" fill="#fff" stroke="#334155" strokeWidth="4" />
          {[0, 1, 2].map((i) => <g key={i}><rect x="112" y={48 + i * 22} width="60" height="7" rx="3" fill="#cbd5e1" /><rect x="184" y={48 + i * 22} width="26" height="7" rx="3" fill="#94a3b8" /></g>)}
          <line x1="112" y1="122" x2="210" y2="122" stroke="#334155" strokeWidth="2" strokeDasharray="4 4" />
          <text x="112" y="146" fontSize="14" fontWeight="900" fill="#1e293b">{translate('IMPOSTO')}</text>
          <g className="la-pulse" style={{ transformOrigin: '262px 70px' }}><circle cx="262" cy="70" r="30" fill="#ef4444" /><text x="262" y="81" textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff">%</text></g>
        </g>
      );
    case 'security':
      return (
        <g>
          <rect x="90" y="40" width="140" height="130" rx="14" fill="#64748b" stroke="#1e293b" strokeWidth="4" />
          <rect x="104" y="54" width="112" height="102" rx="8" fill="#94a3b8" />
          <g className="la-spin" style={{ transformOrigin: '160px 105px', animationDuration: '6s' }}>
            <circle cx="160" cy="105" r="30" fill="#e2e8f0" stroke="#1e293b" strokeWidth="4" />
            {[0, 1, 2, 3].map((i) => <line key={i} x1="160" y1="105" x2={160 + 26 * Math.cos((i * Math.PI) / 2)} y2={105 + 26 * Math.sin((i * Math.PI) / 2)} stroke="#1e293b" strokeWidth="4" />)}
          </g>
          <g className="la-float"><path d="M262 60 L292 72 L292 100 Q292 124 262 136 Q232 124 232 100 L232 72 Z" fill="#22c55e" stroke="#14532d" strokeWidth="3" /><path d="M248 98 L258 108 L278 86" fill="none" stroke="#fff" strokeWidth="5" /></g>
        </g>
      );
    case 'analysis':
      return (
        <g>
          <rect x="60" y="34" width="150" height="140" rx="8" fill="#fff" stroke="#334155" strokeWidth="4" />
          <text x="135" y="58" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1e293b">{translate('NOTÍCIAS')}</text>
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="76" y={70 + i * 18} width={i % 2 ? 90 : 118} height="7" rx="3" fill="#cbd5e1" />)}
          <g className="la-scan">
            <circle cx="200" cy="110" r="34" fill="rgba(186,230,253,.55)" stroke="#1e3a8a" strokeWidth="6" />
            <line x1="224" y1="134" x2="262" y2="172" stroke="#1e3a8a" strokeWidth="10" strokeLinecap="round" />
          </g>
        </g>
      );
    case 'lenses':
      return (
        <g>
          {['🍕', '📜', '🔗', '🪙', '👛', '🏝️'].map((e, i) => {
            const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
            return (
              <g key={i} className="la-pop" style={{ animationDelay: `${i * 0.15}s` }}>
                <circle cx={160 + 70 * Math.cos(a)} cy={104 + 70 * Math.sin(a)} r="26" fill="#fff" stroke="#facc15" strokeWidth="3" />
                <text x={160 + 70 * Math.cos(a)} y={114 + 70 * Math.sin(a)} textAnchor="middle" fontSize="26">{e}</text>
              </g>
            );
          })}
          <circle cx="160" cy="104" r="26" fill="#facc15" className="la-pulse" style={{ transformOrigin: '160px 104px' }} />
          <text x="160" y="111" textAnchor="middle" fontSize="18" fontWeight="900" fill="#713f12">6</text>
        </g>
      );
  }
}

/** Cena ilustrativa do assunto, com legenda. */
export default function LessonArt({ k, caption = true }: { k: ArtKey; caption?: boolean }) {
  return (
    <figure className="lesson-art" aria-label={translate(ART_CAPTION[k])}>
      <svg viewBox="0 0 320 200" role="img" aria-hidden="true">
        <defs>
          <radialGradient id="la-bg" cx="50%" cy="40%" r="75%"><stop offset="0" stopColor="#1e3a8a" /><stop offset="1" stopColor="#0b1a4a" /></radialGradient>
          <marker id="la-arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#ef4444" /></marker>
          <marker id="la-arrow-w" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#fff" /></marker>
        </defs>
        <rect width="320" height="200" rx="18" fill="url(#la-bg)" />
        {[[30, 30], [290, 24], [40, 180], [300, 170], [250, 190]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#fff" opacity=".5" />)}
        <Scene k={k} />
      </svg>
      {caption && <figcaption>{translate(ART_CAPTION[k])}</figcaption>}
    </figure>
  );
}
