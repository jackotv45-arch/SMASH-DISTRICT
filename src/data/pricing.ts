export const FREE_DELIVERY_XAF = 16400;
export const DELIVERY_FEE_XAF = 1900;

const numberFormat = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
export const formatXaf = (amount: number) => `${numberFormat.format(amount)} XAF`;
export const xafFromPrice = (price: string) => Number(price.replace(/\D/g, ""));
