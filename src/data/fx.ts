import type { Currency } from '../types';

/** quantos R$ vale 1 unidade de cada moeda (cada bolsa negocia na moeda do seu país) */
export const BASE_FX: Record<Currency, number> = {
  USD: 5.1, EUR: 5.55, GBP: 6.45, JPY: 0.034,
  CAD: 3.9, MXN: 0.28, CLP: 0.0055, ARS: 0.0055,
  CNY: 0.75, INR: 0.06, ZAR: 0.29, NGN: 0.0035, EGP: 0.11,
  AUD: 3.7, NZD: 3.1, FJD: 2.2,
  BRX: 1, // o próprio Real (base de todas as cotações)
};
