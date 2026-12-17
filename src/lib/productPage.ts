import { t } from '../dictionaries/index.ts';
import { formatNumber, formatPrice } from './format.ts';
import { pick, type Locale } from './i18n.ts';
import { CONCENTRATION, GENDER, STRENGTH, label } from './productFacts.ts';
import type { StoreProduct } from './types';

/**
 * What a product page says, built only from what the product holds: its
 * specification rows, its questions and answers (one per fact it has — none
 * invented), and the messages its WhatsApp buttons prefill.
 */
export const nameOf = (item: StoreProduct, locale: Locale) => pick(item.displayName?.ar ? item.displayName : item.product.name, locale);

const sizeText = (item: StoreProduct, locale: Locale) =>
    item.product.amplitude ? `${formatNumber(item.product.amplitude, locale)} ${t(locale).product.ml}` : '';

export const specRows = (item: StoreProduct, locale: Locale) => {
    const d = t(locale).product;
    const p = item.product;
    return [
        { label: d.concentration, value: label(CONCENTRATION, p.concentration, locale) },
        { label: d.size, value: sizeText(item, locale) },
        { label: d.gender, value: label(GENDER, p.gender, locale) },
        { label: d.sillage, value: label(STRENGTH, p.sillage, locale) },
        { label: d.longevity, value: label(STRENGTH, p.longevity, locale) },
    ].filter((r) => r.value);
};

const list = (names: string[], locale: Locale) => names.join(locale === 'ar' ? '، ' : ', ');

export const productFaq = (item: StoreProduct, locale: Locale): { q: string; a: string }[] => {
    const name = nameOf(item, locale);
    const p = item.product;
    const ar = locale === 'ar';
    const out: { q: string; a: string }[] = [];
    const notes = p.notes || [];
    if (notes.length) {
        const by = (pos: string) => notes.filter((n) => n.position === pos).map((n) => pick(n.name, locale));
        const parts = [
            [ar ? 'العليا' : 'top', by('top')],
            [ar ? 'القلب' : 'heart', by('heart')],
            [ar ? 'القاعدة' : 'base', by('base')],
        ].filter(([, n]) => (n as string[]).length) as [string, string[]][];
        out.push({
            q: ar ? `ما هي نوتات ${name}؟` : `What are the notes of ${name}?`,
            a: parts.map(([pos, n]) => (ar ? `${pos}: ${list(n, locale)}` : `${pos}: ${list(n, locale)}`)).join(ar ? '. ' : '. ') + '.',
        });
    }
    if (p.inspiredBy?.name) {
        const original = p.inspiredBy.house ? `${p.inspiredBy.name} ${ar ? 'من' : 'by'} ${p.inspiredBy.house}` : p.inspiredBy.name;
        out.push({
            q: ar ? `ممّ استوحي ${name}؟` : `What is ${name} inspired by?`,
            a: ar ? `مستوحى من ${original}، بأسلوب ${pick(p.company?.name, locale) || 'الدار'}.` : `It is inspired by ${original}, in ${pick(p.company?.name, locale) || 'the house'}'s style.`,
        });
    }
    if (p.longevity) {
        const strength = label(STRENGTH, p.longevity, locale);
        out.push({
            q: ar ? `كم يدوم ${name}؟` : `How long does ${name} last?`,
            a: ar ? `ثباته ${strength}، ويختلف حسب البشرة والجو.` : `${strength} longevity; it varies with skin and weather.`,
        });
    }
    out.push({
        q: ar ? `كم سعر ${name}؟` : `How much is ${name}?`,
        a: ar
            ? `سعره ${formatPrice(item.currentPrice, locale)}${sizeText(item, locale) ? ` لعبوة ${sizeText(item, locale)}` : ''}، أصلي ومختوم.`
            : `${formatPrice(item.currentPrice, locale)}${sizeText(item, locale) ? ` for ${sizeText(item, locale)}` : ''}, authentic and sealed.`,
    });
    return out;
};

export const whatsappOrderText = (item: StoreProduct, qty: number, locale: Locale) => {
    const ar = locale === 'ar';
    const size = sizeText(item, locale);
    return [
        ar ? 'مرحباً، بدي أطلب:' : 'Hello, I would like to order:',
        `${nameOf(item, locale)}${size ? ` (${size})` : ''} × ${formatNumber(qty, locale)}`,
        `${ar ? 'السعر' : 'Price'}: ${formatPrice(item.currentPrice, locale)}`,
        `${ar ? 'المرجع' : 'Ref'}: ${item._id}`,
    ].join('\n');
};

export const notifyText = (item: StoreProduct, locale: Locale) => {
    const size = sizeText(item, locale);
    const name = `${nameOf(item, locale)}${size ? ` (${size})` : ''}`;
    return locale === 'ar' ? `ممكن تبلغوني لما يتوفر ${name}؟` : `Could you tell me when ${name} is back in stock?`;
};

export const similarText = (item: StoreProduct, locale: Locale) =>
    locale === 'ar'
        ? `${nameOf(item, locale)} غير متوفر، ممكن تقترحوا علي عطر قريب منه متوفر؟`
        : `${nameOf(item, locale)} is sold out — could you suggest a similar one in stock?`;
