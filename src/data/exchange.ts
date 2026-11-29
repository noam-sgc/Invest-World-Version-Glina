/**
 * Taxas (fictícias, mas inspiradas nas reais) cobradas pela Bolsa de Valores do jogo.
 * Servem para mostrar que negociar e abrir capital tem custos.
 */
export const EXCHANGE_FEES = {
  /** taxa de negociação e liquidação (emolumentos) sobre cada compra ou venda */
  trade: 0.0003,
  /** taxa fixa de listagem para abrir capital */
  listing: 1500,
  /** comissão do banco coordenador sobre o valor vendido na oferta */
  underwriting: 0.04,
  /** taxa de registro e análise da oferta sobre o valor vendido */
  registration: 0.005,
  /** anuidade de manutenção da empresa listada (sobre o valor de mercado, com mínimo) */
  annualRate: 0.001,
  annualMin: 600,
};

export const tradeFee = (value: number) => Math.round(value * EXCHANGE_FEES.trade * 100) / 100;

export function ipoFees(offerValue: number) {
  const listing = EXCHANGE_FEES.listing;
  const underwriting = offerValue * EXCHANGE_FEES.underwriting;
  const registration = offerValue * EXCHANGE_FEES.registration;
  return { listing, underwriting, registration, total: listing + underwriting + registration };
}

export const annualFee = (marketValue: number) => Math.max(EXCHANGE_FEES.annualMin, marketValue * EXCHANGE_FEES.annualRate);
