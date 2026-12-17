import Image from 'next/image';
import Link from 'next/link';
import { t } from '@/dictionaries';
import { formatPrice } from '@/lib/format';
import { pick, type Locale } from '@/lib/i18n';
import { productImage, productImages } from '@/lib/images';
import type { StoreProduct } from '@/lib/types';
import localImages from '@/content/images.json';
import { WishButton } from './WishButton';

/**
 * A perfume in a grid: its picture (a second one on hover when it has one),
 * the house, the name, what it is inspired by, and the price — the same card
 * on every list, as Oscar's.
 */
export function ProductCard({ item, locale, priority = false }: { item: StoreProduct; locale: Locale; priority?: boolean }) {
    const d = t(locale);
    const p = item.product;
    const name = pick(item.displayName?.ar ? item.displayName : p.name, locale);
    const href = `/${locale}/products/${p.slug || item._id}`;
    const cover = productImage(item, 'card', localImages as Record<string, string>);
    const second = productImages(item, 'card')[1];
    const onSale = typeof item.originalPrice === 'number' && item.currentPrice < item.originalPrice;
    const brand = p.company ? pick(p.company.name, locale) : '';
    const inspired = p.inspiredBy?.name;

    return (
        <article className="group relative flex flex-col">
            <Link href={href} className="relative block aspect-[4/5] overflow-hidden rounded-md bg-[var(--c-surface)]">
                <Image
                    src={cover}
                    alt={name}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    priority={priority}
                    className={`object-contain p-4 transition-opacity duration-300 ${second ? 'group-hover:opacity-0' : ''}`}
                />
                {second && (
                    <Image src={second} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-contain p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                )}
                <span className="absolute start-2 top-2 flex flex-col items-start gap-1 text-[11px]">
                    {!item.inStock && <span className="rounded-full bg-[var(--c-ink)] px-2 py-0.5 text-[var(--c-bg)]">{d.product.soldOut}</span>}
                    {item.inStock && item.labelKind === 'featured' && (
                        <span className="rounded-full bg-[var(--c-accent)] px-2 py-0.5 text-[var(--c-accent-ink)]">{d.product.featured}</span>
                    )}
                    {item.inStock && onSale && <span className="rounded-full border border-[var(--c-accent)] bg-[var(--c-bg)] px-2 py-0.5 text-[var(--c-accent)]">{d.product.sale}</span>}
                </span>
            </Link>
            <WishButton productId={item._id} label={d.nav.wishlist} />
            <div className="mt-3 flex flex-1 flex-col gap-1">
                {brand && (
                    <p className="flex items-center gap-2 text-xs text-[var(--c-muted)]">
                        {p.company?.Image && <Image src={p.company.Image} alt="" width={18} height={18} className="h-[18px] w-[18px] rounded-full object-cover" />}
                        {brand}
                    </p>
                )}
                <h3 className="font-display text-base leading-snug">
                    <Link href={href} className="hover:text-[var(--c-accent)]">
                        {name}
                    </Link>
                </h3>
                {/* Only when known: «إبداع أصلي» would claim what the shop never said. */}
                {inspired && <p className="text-xs text-[var(--c-muted)]">{`${d.product.inspiredBy} ${inspired}`}</p>}
                <p className="mt-auto flex items-baseline gap-2 pt-1">
                    <span className="font-bold">{formatPrice(item.currentPrice, locale)}</span>
                    {onSale && <s className="text-xs text-[var(--c-muted)]">{formatPrice(item.originalPrice as number, locale)}</s>}
                </p>
            </div>
        </article>
    );
}
