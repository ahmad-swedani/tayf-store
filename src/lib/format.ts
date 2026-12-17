import type { Locale } from './i18n';

/**
 * Prices in Jordanian dinars: «١٥٫٠٠ د.أ» in Arabic (Arabic-Indic digits),
 * «JOD 15.00» in English. Always two decimals, as the shop prices.
 */
const AR_NUMBER = new Intl.NumberFormat('ar-JO', { minimumFractionDigits: 2, maximumFractionDigits: 2, numberingSystem: 'arab' });
const EN_NUMBER = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatPrice = (n: number, locale: Locale): string =>
    locale === 'ar' ? `${AR_NUMBER.format(n)}\u00a0د.أ` : `JOD\u00a0${EN_NUMBER.format(n)}`;

export const formatNumber = (n: number, locale: Locale): string =>
    new Intl.NumberFormat(locale === 'ar' ? 'ar-JO' : 'en-US', locale === 'ar' ? { numberingSystem: 'arab' } : {}).format(n);
