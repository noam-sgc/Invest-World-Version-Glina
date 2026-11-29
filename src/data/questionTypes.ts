/** Assuntos das questões (cada teste sorteia uma questão por assunto principal). */
export type Concept =
  | 'cota' | 'acao' | 'tokenizacao' | 'registro' | 'carteira' | 'risco' | 'golpes' | 'diversificacao' | 'papeis' | 'fundos'
  | 'cambio' | 'juros' | 'inflacao' | 'rendafixa' | 'bolsa' | 'orcamento' | 'credito' | 'empreender' | 'perfil' | 'internacional'
  | 'offshore' | 'nacional' | 'intlbasico';

export interface BankQuestion {
  id: string;
  concept: Concept;
  q: string;
  options: string[];
  answer: number;
  explanation: string;
  source?: 'banco' | 'lume' | 'web';
  sourceUrl?: string;
}
