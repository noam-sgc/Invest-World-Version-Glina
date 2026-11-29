import { useState } from 'react';
import { EXCHANGES } from '../../data/assets';
import { useUI } from '../../store/ui';

/** Mini-aulas curtas, para iniciantes, que ficam DENTRO do celular (e também na Biblioteca Financeira). */
export interface Mini {
  id: string;
  icon: string;
  title: string;
  simple: string;
  points: string[];
  example?: string;
}

export const MINIS: Record<string, Mini> = {
  mercado: {
    id: 'mercado',
    icon: '🏪',
    title: 'Como funciona o mercado de ações',
    simple: 'Uma bolsa é como uma feira onde quem quer comprar e quem quer vender um pedacinho de empresa se encontram. O preço é o ponto em que os dois concordam.',
    points: [
      'Ação = um pedacinho de uma empresa. Quem compra vira sócio(a): ganha se a empresa for bem e perde se for mal.',
      'Preço sobe quando há mais gente querendo comprar do que vender, e desce no contrário. Notícias e resultados mexem com isso.',
      'Para comprar ou vender você usa uma corretora (aqui, o app IW Investimentos). Ela leva a sua ordem até a bolsa.',
      'Existem duas pontas: o preço de compra (quem vende pede) e o de venda (quem compra oferece). A diferença é o spread.',
      'Ninguém garante ganho. Por isso, diversifique e invista só o que pode ficar parado.',
    ],
    example: 'Se uma empresa vale 1.000 e tem 100 ações, cada ação “vale” 10. Comprando 5 ações, você é dono de 5% dela.',
  },
  comprar: {
    id: 'comprar',
    icon: '🛒',
    title: 'Como comprar e vender uma ação',
    simple: 'Escolha o ativo, defina a quantidade e confirme. Antes, confira se tem saldo (na moeda do ativo!).',
    points: [
      '1) Abra o app e toque no ativo para ver preço, gráfico e descrição.',
      '2) Escolha a quantidade. O total = preço × quantidade + taxa de negociação da bolsa.',
      '3) Toque em Comprar. Para vender, é o mesmo caminho em Vender (só dá para vender o que você tem).',
      '4) Acompanhe na Carteira: ela mostra quanto você pagou, quanto vale hoje e o resultado.',
      'Pré-requisito: saldo suficiente. Se faltar, depósito no Banco; se o ativo for de outro país, câmbio primeiro.',
    ],
  },
  cotas: {
    id: 'cotas',
    icon: '🪙',
    title: 'Como funcionam as cotas',
    simple: 'Cota é uma fatia de uma empresa que ainda não está na bolsa. Cada cota é um token registrado em blockchain, e você vira sócio(a) na proporção das cotas.',
    points: [
      'Exemplo: 100 cotas no total; ter 10 significa 10% da empresa (e dos lucros ou prejuízos).',
      'As cotas são negociadas no Mercado de Cotas, com preço e disponibilidade próprios.',
      'Diferente de ações: o mercado é menor (menos liquidez), há menos informação pública e o risco é maior.',
      'O registro digital mostra quem é dono de quê. Ele não garante que a empresa vá bem.',
    ],
  },
  cambio: {
    id: 'cambio',
    icon: '💱',
    title: 'Como funciona o câmbio',
    simple: 'Câmbio é trocar uma moeda por outra. O preço de uma moeda em outra é a cotação, e ela muda todo dia.',
    points: [
      'Sua moeda da casa é a da cidade onde você está; seu saldo nela não muda com a cotação.',
      'Para comprar algo em outra moeda (um ativo de outro país, por exemplo), você precisa antes trocar dinheiro por ela.',
      'Toda troca tem spread: você compra um pouquinho mais caro e vende um pouquinho mais barato. Trocar ida e volta custa duas vezes.',
      'Se a moeda estrangeira sobe, o que você tem nela vale mais na sua moeda (e vice-versa): é o risco cambial.',
    ],
    example: 'Se 1 Dólar Siliciano custa 5 na sua moeda, 100 da sua moeda compram cerca de 20 (menos o spread).',
  },
  internacional: {
    id: 'internacional',
    icon: '🌍',
    title: 'Como investir no exterior, passo a passo',
    simple: 'Investir lá fora é comprar ativos de outro país, em outra moeda. Resultado = o que o ativo faz + o que a moeda faz.',
    points: [
      '1) Tenha saldo na sua moeda (Banco).',
      '2) Vá ao Câmbio e compre a moeda do país do ativo.',
      '3) Abra a Bolsa Mundial (ações) ou as Cotas Mundiais (empresas fora da bolsa) e compre com essa moeda.',
      '4) Acompanhe na Carteira, que mostra o seu patrimônio em várias moedas.',
      '5) Para trazer o dinheiro de volta: venda o ativo e troque a moeda de novo no Câmbio.',
      'Cuidados: custos (spread e taxas), risco cambial, impostos e ter uma corretora regulada.',
    ],
  },
  bolsamundial: {
    id: 'bolsamundial',
    icon: '🏛️',
    title: 'Como funciona uma bolsa mundial',
    simple: 'As bolsas do Planeta Lume funcionam como as grandes bolsas internacionais: cada uma tem regras, horários, moeda e tipos de empresa.',
    points: [
      'Listagem: a empresa vende ações ao público pela primeira vez (IPO) e passa a ser negociada na bolsa.',
      'Livro de ofertas: lista de quem quer comprar (por quanto) e quem quer vender. Quando os preços se encontram, o negócio acontece.',
      'Custódia: as ações ficam guardadas em seu nome numa entidade registradora; a corretora só leva as ordens.',
      'Liquidação: alguns dias depois do negócio, o dinheiro e as ações são trocados oficialmente.',
      'Cada bolsa negocia em sua moeda: para comprar lá, você precisa dessa moeda (Câmbio).',
      'Índices (como o Índice 500 de Techvânia) são termômetros: não se compra o índice, mas dá para comprar um ETF que o acompanha.',
    ],
  },
  cotasint: {
    id: 'cotasint',
    icon: '🌐',
    title: 'Cotas internacionais',
    simple: 'O Mercado de Cotas Mundial negocia cotas de empresas fechadas de outros países, em moeda estrangeira.',
    points: [
      'Funciona como o mercado de cotas local, mas o preço é em moeda estrangeira.',
      'Você paga com saldo naquela moeda: compre antes no Câmbio.',
      'Risco duplo: a empresa pode ir mal E a moeda pode cair.',
      'Menos liquidez e menos informação do que uma bolsa grande: confira a empresa antes.',
    ],
  },
};

/** Cartão de mini-aula (usado nas abas "Como funciona" dos apps). */
export function MiniCard({ id, open: initial = false }: { id: string; open?: boolean }) {
  const m = MINIS[id];
  const [open, setOpen] = useState(initial);
  if (!m) return null;
  return (
    <section className="card-light col" aria-label={m.title} style={{ gap: 8 }}>
      <button className="row" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0, cursor: 'pointer' }} onClick={() => setOpen(!open)} aria-expanded={open}>
        <span style={{ fontSize: 26 }} aria-hidden="true">{m.icon}</span>
        <b className="grow">{m.title}</b>
        <span className="chip">{open ? 'fechar' : 'abrir'}</span>
      </button>
      <div className="small">{m.simple}</div>
      {open && (
        <>
          <ul className="small" style={{ paddingLeft: 18, margin: 0, display: 'grid', gap: 4 }}>
            {m.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          {m.example && <div className="notice info small">💡 {m.example}</div>}
        </>
      )}
    </section>
  );
}

/** Aba "Como funciona" da Bolsa Mundial. */
export function GlobalExchangeGuide() {
  return (
    <div className="col" style={{ gap: 10 }}>
      <MiniCard id="bolsamundial" open />
      <MiniCard id="comprar" />
      <MiniCard id="internacional" />
      <MiniCard id="cambio" />
      <section className="card-light col" aria-label="As bolsas do Planeta Lume" style={{ gap: 6 }}>
        <b>🏛️ As bolsas do Planeta Lume</b>
        {Object.values(EXCHANGES).map((e) => (
          <div key={e.code} className="small">
            <b>{e.code} · {e.name}</b> <span className="muted">({e.country})</span>
            <br />
            <span className="muted">{e.kind}. {e.desc}</span>
          </div>
        ))}
      </section>
      <button className="btn xs light" onClick={() => useUI.getState().openLibrary('bolsas-internacionais', 'internacional')}>
        📚 Aprofundar na Biblioteca Financeira
      </button>
    </div>
  );
}
