import Image from 'next/image';
import Link from 'next/link';
import { t } from '@/dictionaries';
import { formatPrice } from '@/lib/format';
import { pick, type Locale } from '@/lib/i18n';
import { productImage } from '@/lib/images';
import { cartLineOf, meterLevel } from '@/lib/card';
import type { StoreProduct } from '@/lib/types';
import localImages from '@/content/images.json';
import { WishButton } from './WishButton';
import { CardAddButton } from './CardAddButton';
import { QuickViewButton } from './QuickView';
import { quickViewOf } from '@/lib/quickView';

const images = localImages as Record<string, string>;

/** Four small bars, as many filled as the strength: the card's hover read of longevity and sillage. */
function Meter({ label, level }: { label: string; level: number }) {
    return (
        <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[0.625rem] font-semibold text-[var(--c-ink)]/85 ltr:uppercase ltr:tracking-[0.08em]">{label}</span>
            <span className="inline-flex items-center gap-1" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={4} aria-valuenow={level}>
                {[1, 2, 3, 4].map((i) => (
                    <span
                        key={i}
                        className={`h-1.5 w-3.5 rounded-full ${i <= level ? 'bg-gradient-to-r from-[var(--c-accent)] to-[color-mix(in_srgb,var(--c-accent)_55%,white)]' : 'bg-[var(--c-border)]'}`}
                    />
                ))}
            </span>
        </div>
    );
}

/**
 * A perfume in a grid, built as Oscar's: a framed card on a soft pedestal
 * that lifts on hover, the bottle easing larger, the wishlist heart on the
 * picture, a longevity and sillage read on hover, then the house, the name,
 * what it is inspired by, and the price with a one-tap bag button.
 */
export function ProductCard({ item, locale, priority = false }: { item: StoreProduct; locale: Locale; priority?: boolean }) {
    const d = t(locale);
    const p = item.product;
    const name = pick(item.displayName?.ar ? item.displayName : p.name, locale);
    const href = `/${locale}/products/${p.slug || item._id}`;
    const cover = productImage(item, 'card', images);
    const onSale = typeof item.originalPrice === 'number' && item.currentPrice < item.originalPrice;
    const brand = p.company ? pick(p.company.name, locale) : '';
    const inspired = p.inspiredBy?.name;
    const longevity = meterLevel(p.longevity);
    const sillage = meterLevel(p.sillage);

    return (
        <article className="group relative flex flex-col overflow-hidden rounded-xl border border-[color-mix(in_srgb,var(--c-border)_70%,transparent)] bg-[var(--c-surface)] shadow-xs transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--c-accent)_55%,transparent)] hover:shadow-lg active:translate-y-0 active:shadow-xs sm:rounded-2xl">
            <div className="pedestal relative aspect-square w-full overflow-hidden rounded-t-xl sm:rounded-t-2xl">
                <Link href={href} aria-label={name} className="relative block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--c-accent)]">
                    <Image
                        src={cover}
                        alt={name}
                        fill
                        sizes="(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 50vw"
                        priority={priority}
                        className="object-contain p-2 mix-blend-multiply transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                </Link>
                <span aria-hidden className="pointer-events-none absolute inset-2 z-[2] rounded-xl ring-1 ring-inset ring-black/[0.04] transition-[box-shadow] duration-500 group-hover:ring-[color-mix(in_srgb,var(--c-accent)_35%,transparent)]" />
                <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-1/4 bg-gradient-to-t from-black/[0.06] to-transparent" />
                <div className="absolute start-2 top-2 z-10 flex flex-col gap-1">
                    <WishButton productId={item._id} label={d.nav.wishlist} />
                    <QuickViewButton
                        view={quickViewOf(item, locale, images, { ml: d.product.ml, sillage: d.product.sillage, longevity: d.product.longevity })}
                        labels={{
                            open: d.product.quickView,
                            close: d.nav.close,
                            inspiredBy: d.product.inspiredBy,
                            compare: d.product.compare,
                            addToCart: d.product.addToCart,
                            added: d.product.added,
                            details: d.product.viewDetails,
                            soldOut: d.product.soldOut,
                        }}
                    />
                </div>
                <div className="absolute end-2 top-2 z-10 flex flex-col items-end gap-1 text-[11px] font-medium">
                    {!item.inStock && <span className="rounded-full bg-[var(--c-ink)] px-2 py-0.5 text-[var(--c-bg)]">{d.product.soldOut}</span>}
                    {item.inStock && item.labelKind === 'featured' && <span className="rounded-full bg-[var(--c-accent)] px-2 py-0.5 text-[var(--c-accent-ink)]">{d.product.featured}</span>}
                    {item.inStock && onSale && <span className="rounded-full border border-[var(--c-accent)] bg-[var(--c-surface)] px-2 py-0.5 text-[var(--c-accent)]">{d.product.sale}</span>}
                </div>
                {(longevity > 0 || sillage > 0) && (
                    <div className="pointer-events-none absolute inset-x-2 bottom-2 z-[6] hidden translate-y-1 rounded-lg border border-[var(--c-border)] bg-[var(--c-surface)]/95 px-2 py-1 opacity-0 shadow-sm transition-[opacity,transform] duration-200 ease-out group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 sm:block">
                        <div className="space-y-1">
                            {sillage > 0 && <Meter label={d.product.sillage} level={sillage} />}
                            {longevity > 0 && <Meter label={d.product.longevity} level={longevity} />}
                        </div>
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col p-2.5 sm:p-3">
                {brand && (
                    <p className="mb-0.5 flex items-center gap-1.5">
                        {p.company?.Image && (
                            <span className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full border border-[var(--c-border)] bg-white">
                                <Image src={p.company.Image} alt="" fill sizes="16px" className="object-contain p-px" />
                            </span>
                        )}
                        <span className="truncate text-[0.65rem] font-semibold text-[var(--c-muted)] transition-colors duration-200 group-hover:text-[var(--c-accent)] ltr:uppercase ltr:tracking-[0.18em]">{brand}</span>
                    </p>
                )}
                <h3 className="mb-1 line-clamp-1 font-display text-sm leading-snug transition-colors duration-200 group-hover:text-[var(--c-accent)] sm:text-base" title={name}>
                    <Link href={href} className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-accent)]">
                        {name}
                    </Link>
                </h3>
                {/* Only when known: «إبداع أصلي» would claim what the shop never said. */}
                {inspired && (
                    <p className="mb-1.5 flex">
                        <span
                            title={inspired}
                            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--c-accent)_25%,transparent)] bg-[color-mix(in_srgb,var(--c-accent)_6%,transparent)] px-2.5 py-0.5 text-[0.68rem] text-[var(--c-accent)]"
                        >
                            <span aria-hidden className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--c-accent)]" />
                            <span className="truncate">
                                <span className="opacity-80">{d.product.inspiredBy}</span> <span className="font-semibold">{inspired}</span>
                            </span>
                        </span>
                    </p>
                )}
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-[color-mix(in_srgb,var(--c-border)_60%,transparent)] pt-2">
                    <p className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                        <span className="text-sm font-semibold tabular-nums tracking-tight sm:text-base">{formatPrice(item.currentPrice, locale)}</span>
                        {onSale && <s className="text-xs text-[var(--c-muted)]">{formatPrice(item.originalPrice as number, locale)}</s>}
                    </p>
                    {item.inStock && <CardAddButton line={cartLineOf(item, images)} label={d.product.addToCart} added={d.product.added} />}
                </div>
            </div>
        </article>
    );
}
