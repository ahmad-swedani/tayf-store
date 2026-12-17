import { fill, t } from '@/dictionaries';
import { formatPrice } from '@/lib/format';
import type { Locale } from '@/lib/i18n';
import type { StoreInfo } from '@/lib/types';

/** Free delivery from the shop's threshold (when it has one), and gift wrapping. */
export function AnnouncementBar({ store, locale }: { store: StoreInfo; locale: Locale }) {
    const d = t(locale);
    const lines = [
        store.delivery?.freeOver != null ? fill(d.announce.freeDelivery, { amount: formatPrice(store.delivery.freeOver, locale) }) : null,
        d.announce.giftWrap,
    ].filter(Boolean);
    return (
        <div className="bg-[var(--c-ink)] text-[var(--c-bg)]">
            <p className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-2 text-center text-xs tracking-wide">
                {lines.map((l) => (
                    <span key={l}>{l}</span>
                ))}
            </p>
        </div>
    );
}
