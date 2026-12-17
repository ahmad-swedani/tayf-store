import { formatPrice } from './format.ts';
import type { Locale } from './i18n.ts';
import type { StoreInfo } from './types.ts';

export type StoreFacts = Partial<Pick<StoreInfo, 'whatsapp' | 'delivery'>> & { theme?: Pick<StoreInfo['theme'], 'contact'> };

/** The store's facts as text, or null when the store has not set one. */
const factsOf = (store: StoreFacts, locale: Locale): Record<string, string | null> => {
    const contact = store.theme?.contact || {};
    const fee = store.delivery?.fee;
    const freeOver = store.delivery?.freeOver;
    return {
        deliveryFee: fee == null ? null : fee > 0 ? formatPrice(fee, locale) : locale === 'ar' ? 'مجاني' : 'free',
        // When delivery is free for everyone, a free-delivery threshold says nothing.
        freeOver: freeOver && fee !== 0 ? formatPrice(freeOver, locale) : null,
        whatsapp: store.whatsapp || contact.whatsapp || null,
        address: contact.address || null,
        hours: contact.hours || null,
    };
};

const SENTENCE = /[^.!?؟]*[.!?؟]+\s*|[^.!?؟]+$/g;

/**
 * The pages' text with the store's own facts put in — `{deliveryFee}`,
 * `{freeOver}`, `{whatsapp}`, `{address}`, `{hours}`. A sentence whose fact
 * the store has not set is left out, never shown with a gap.
 */
export const fillFacts = (text: string, store: StoreFacts, locale: Locale): string => {
    const facts = factsOf(store, locale);
    return (text.match(SENTENCE) || [])
        .filter((sentence) => !(sentence.match(/\{(\w+)\}/g) || []).some((p) => facts[p.slice(1, -1)] == null))
        .map((sentence) => sentence.replace(/\{(\w+)\}/g, (p, key) => facts[key] ?? p))
        .join('')
        .trim();
};
