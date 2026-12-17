'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { quoteAction } from '@/app/actions';
import { fill, type Dict } from '@/dictionaries';
import { formatPrice } from '@/lib/format';
import { pick, type Locale } from '@/lib/i18n';
import { toOrderItems } from '@/lib/cart';
import { emptyOrderForm, validateOrderForm, type OrderForm } from '@/lib/orderForm';
import type { CartQuote } from '@/lib/types';
import { cleanError, pricedLines, unavailableId } from '@/lib/cartView';
import { useCart } from './CartProvider';
import { OrderFields } from './OrderFields';
import { recallCustomer } from './customer';
import { usePlaceOrder } from './usePlaceOrder';
import { WhatsappIcon } from '@/components/icons';

/**
 * The bag: its lines, the server's total (bundles and delivery from POST
 * /cart/quote, refreshed as quantities change), how far from free delivery,
 * and the order form that saves the order and opens WhatsApp.
 */
export function CartView({ locale, d, freeOver, cliq }: { locale: Locale; d: Pick<Dict, 'cart' | 'order' | 'common'>; freeOver: number | null; cliq: boolean }) {
    const { lines, setQuantity, remove, clear, ready } = useCart();
    const [quote, setQuote] = useState<CartQuote | null>(null);
    const [quoteError, setQuoteError] = useState('');
    const [quoting, setQuoting] = useState(false);
    const [form, setForm] = useState<OrderForm>(emptyOrderForm);
    const { place, sending, error, setError } = usePlaceOrder(locale, clear);
    const itemsKey = JSON.stringify(toOrderItems(lines));
    // The bag the last quote was asked for: a late answer to an older bag is
    // dropped, never shown as the current total.
    const latest = useRef(itemsKey);
    latest.current = itemsKey;

    useEffect(() => setForm(recallCustomer()), []);

    useEffect(() => {
        if (!ready) return;
        const items = JSON.parse(itemsKey);
        if (!items.length) {
            setQuote(null);
            return;
        }
        setQuoting(true);
        const timer = setTimeout(async () => {
            const askedFor = itemsKey;
            let result: Awaited<ReturnType<typeof quoteAction>>;
            try {
                result = await quoteAction(items);
            } catch {
                result = { error: d.common.error };
            }
            if (askedFor !== latest.current) return;
            setQuoting(false);
            if ('error' in result) {
                setQuote(null);
                setQuoteError(result.error);
            } else {
                setQuote(result);
                setQuoteError('');
            }
        }, 350);
        return () => clearTimeout(timer);
    }, [itemsKey, ready]);

    if (ready && lines.length === 0)
        return (
            <div className="flex flex-col items-center gap-4 py-24 text-center">
                <h1 className="font-display text-3xl font-bold">{d.cart.empty}</h1>
                <p className="text-[var(--c-muted)]">{d.cart.emptyText}</p>
                <Link href={`/${locale}/products`} className="rounded-full bg-[var(--c-ink)] px-7 py-3 text-[var(--c-bg)]">
                    {d.cart.continue}
                </Link>
            </div>
        );

    const toFree = freeOver != null && quote ? Math.max(0, freeOver - quote.total) : null;
    // The server's prices per line once quoted; the line it refuses is marked.
    const shown = pricedLines(lines, quote);
    const refused = quoteError ? unavailableId(quoteError, lines.map((l) => l.productId)) : null;
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const problem = validateOrderForm(form);
        if (problem) return setError(problem);
        place(form, toOrderItems(lines));
    };

    return (
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
            <section>
                <h1 className="mb-6 font-display text-4xl font-bold">{d.cart.title}</h1>
                <ul className="divide-y divide-[var(--c-border)] border-y border-[var(--c-border)]">
                    {shown.map((line) => (
                        <li key={line.productId} className={`flex gap-4 py-4 ${refused === line.productId ? 'rounded-md bg-red-50 px-3' : ''}`}>
                            <Link href={`/${locale}/products/${line.slug}`} className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md bg-[var(--c-surface)]">
                                <Image src={line.image} alt="" fill sizes="80px" className="object-contain p-1" />
                            </Link>
                            <div className="flex flex-1 flex-col gap-2">
                                <Link href={`/${locale}/products/${line.slug}`} className="font-display hover:text-[var(--c-accent)]">
                                    {pick(line.name, locale)}
                                </Link>
                                <span className="text-sm text-[var(--c-muted)]">{formatPrice(line.unitPrice, locale)}</span>
                                {refused === line.productId && <span className="text-sm text-red-700">{d.cart.unavailable}</span>}
                                <div className="mt-auto flex items-center gap-3">
                                    <div className="flex items-center rounded-full border border-[var(--c-border)] text-sm">
                                        <button type="button" onClick={() => setQuantity(line.productId, line.quantity - 1)} className="px-3 py-1" aria-label={d.cart.less}>
                                            −
                                        </button>
                                        <span className="min-w-6 text-center tabular-nums">{line.quantity}</span>
                                        <button type="button" onClick={() => setQuantity(line.productId, line.quantity + 1)} className="px-3 py-1" aria-label={d.cart.more}>
                                            +
                                        </button>
                                    </div>
                                    <button type="button" onClick={() => remove(line.productId)} className="text-sm text-[var(--c-muted)] underline underline-offset-4">
                                        {d.cart.remove}
                                    </button>
                                </div>
                            </div>
                            <span className="font-bold">{formatPrice(line.lineTotal, locale)}</span>
                        </li>
                    ))}
                </ul>
            </section>

            <aside className="flex flex-col gap-6">
                <div className="rounded-md border border-[var(--c-border)] bg-[var(--c-surface)] p-5">
                    {quoteError ? (
                        <p role="alert" className="text-sm text-red-700">
                            {refused ? d.cart.removeUnavailable : cleanError(quoteError)}
                        </p>
                    ) : (
                        <dl className={`flex flex-col gap-2 text-sm ${quoting ? 'opacity-60' : ''}`} aria-busy={quoting}>
                            <div className="flex justify-between">
                                <dt>{d.cart.subtotal}</dt>
                                <dd>{quote ? formatPrice(quote.subtotal, locale) : '…'}</dd>
                            </div>
                            {quote && quote.bundleDiscount > 0 && (
                                <div className="flex justify-between text-[var(--c-accent)]">
                                    <dt>
                                        {d.cart.bundleDiscount}
                                        <span className="block text-xs text-[var(--c-muted)]">{quote.applied.map((a) => pick(a.name, locale)).join('، ')}</span>
                                    </dt>
                                    <dd>− {formatPrice(quote.bundleDiscount, locale)}</dd>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <dt>{d.cart.delivery}</dt>
                                <dd>{quote ? (quote.deliveryFee > 0 ? formatPrice(quote.deliveryFee, locale) : d.cart.free) : '…'}</dd>
                            </div>
                            <div className="mt-2 flex justify-between border-t border-[var(--c-border)] pt-3 font-display text-lg font-bold">
                                <dt>{d.cart.total}</dt>
                                <dd>{quote ? formatPrice(quote.grandTotal, locale) : '…'}</dd>
                            </div>
                        </dl>
                    )}
                    {toFree != null && freeOver != null && (
                        <div className="mt-4">
                            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--c-border)]">
                                <div className="h-full bg-[var(--c-accent)]" style={{ width: `${Math.min(100, ((freeOver - toFree) / freeOver) * 100)}%` }} />
                            </div>
                            <p className="mt-2 text-xs text-[var(--c-muted)]">
                                {toFree > 0 && quote && quote.deliveryFee > 0 ? fill(d.cart.toFree, { amount: formatPrice(toFree, locale) }) : d.cart.freeReached}
                            </p>
                        </div>
                    )}
                </div>

                <form onSubmit={submit} noValidate className="flex flex-col gap-4 rounded-md border border-[var(--c-border)] p-5">
                    <h2 className="font-display text-xl font-bold">{d.order.details}</h2>
                    <OrderFields value={form} onChange={setForm} error={error} cliq={cliq} locale={locale} d={d.order} />
                    <button type="submit" disabled={sending || !!quoteError} className="flex items-center justify-center gap-2 rounded-full bg-[var(--c-ink)] py-4 text-[var(--c-bg)] disabled:opacity-50">
                        <WhatsappIcon />
                        {sending ? d.order.sending : d.order.submit}
                    </button>
                    <p className="text-center text-xs text-[var(--c-muted)]">{d.order.saved}</p>
                </form>
            </aside>
        </div>
    );
}
