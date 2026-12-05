/**
 * Falas animadas da Lina e do Lume que aparecem de vez em quando, ao sair e voltar para a página inicial
 * ou para o menu do Novo Invest Games. Cada volta mostra a próxima fala da lista (revezando quem fala).
 */
export type Cheer = { who: 'lina' | 'lume'; text: string };
export const CHEERS: Cheer[] = [
  { who: 'lume', text: 'Nossa! Estou tão animado para lhe ensinar tudo que sei!' },
  { who: 'lina', text: 'Eh, bem... Estou muito feliz com seu aprendizado!' },
  { who: 'lume', text: 'Vem conosco aprender finanças!' },
  { who: 'lina', text: 'Oba, você voltou! Bora continuar a aventura?' },
  { who: 'lume', text: 'Uau! Cada visita sua deixa o planeta mais brilhante!' },
  { who: 'lina', text: 'Hmm... que tal descobrir uma coisa nova hoje?' },
  { who: 'lume', text: 'Ei! Tô com saudade de aprender com você!' },
  { who: 'lina', text: 'Que orgulho! Você está ficando craque em finanças!' },
];

const last: Record<string, number> = {};
const lastCheer: Record<string, Cheer | null> = {};
const visits: Record<string, number> = {};
let idx = 0;
/**
 * Chamada quando a pessoa entra no lugar ("title" ou "games"). Na primeira entrada não fala nada (já tem a abertura
 * ou as boas-vindas), a não ser com firstToo; nas voltas seguintes devolve uma fala, no máximo uma a cada 20 segundos ("de vez em quando").
 */
export const TITLE_WELCOME: Cheer = { who: 'lina', text: 'Vamos juntos? Escolha por onde começar!' };

export function cheerOnEnter(place: string, firstToo = false): Cheer | null {
  const now = Date.now();
  // o React (modo estrito) chama o efeito duas vezes seguidas: devolve a mesma resposta da primeira
  if (now - (last[`${place}:stamp`] ?? 0) < 800) return lastCheer[place] ?? null;
  last[`${place}:stamp`] = now;
  lastCheer[place] = null;
  visits[place] = (visits[place] ?? 0) + 1;
  // primeira vez na página inicial (logo depois da abertura): a Lina convida a escolher por onde começar
  if (visits[place] === 1 && place === 'title' && !firstToo) { last[place] = now; lastCheer[place] = TITLE_WELCOME; return TITLE_WELCOME; }
  if (visits[place] === 1 && !firstToo) return null;
  if (now - (last[place] ?? 0) < 20000) return null;
  last[place] = now;
  const c = CHEERS[idx % CHEERS.length];
  idx += 1;
  lastCheer[place] = c;
  return c;
}
