'use client';

import { useEffect, useState } from 'react';
import type { Dict } from '@/dictionaries';
import { emptyOrderForm, validateOrderForm, type OrderForm } from '@/lib/orderForm';
import type { Locale } from '@/lib/i18n';
import { CloseIcon, WhatsappIcon } from '@/components/icons';
import { OrderFields } from './OrderFields';
import { recallCustomer } from './customer';
import { usePlaceOrder } from './usePlaceOrder';

/** «اطلب عبر واتساب» on a product or a bundle: its perfumes, the same form, saved like any order. */
export function QuickOrderSheet({
    items,
    title,
    locale,
    d,
    cliq,
    onClose,
}: {
    items: { productId: string; quantity: number }[];
    title: string;
    locale: Locale;
    d: Dict['order'];
    cliq: boolean;
    onClose: () => void;
}) {
    const [form, setForm] = useState<OrderForm>(emptyOrderForm);
    const { place, sending, error, setError } = usePlaceOrder(locale);
    useEffect(() => setForm(recallCustomer()), []);
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const problem = validateOrderForm(form);
        if (problem) return setError(problem);
        place(form, items);
    };
    return (
        <div role="dialog" aria-modal aria-label={d.quickTitle} className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--c-ink)]/50 sm:items-center" onClick={onClose}>
            <form onSubmit={submit} noValidate onClick={(e) => e.stopPropagation()} className="scroll-pane max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-xl bg-[var(--c-bg)] p-6 sm:rounded-xl">
                <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                        <p className="font-display text-xl font-bold">{d.quickTitle}</p>
                        <p className="text-sm text-[var(--c-muted)]">{title}</p>
                    </div>
                    <button type="button" onClick={onClose} className="p-1" aria-label="×">
                        <CloseIcon />
                    </button>
                </div>
                <OrderFields value={form} onChange={setForm} error={error} cliq={cliq} locale={locale} d={d} />
                <button type="submit" disabled={sending} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--c-ink)] py-4 text-[var(--c-bg)] disabled:opacity-50">
                    <WhatsappIcon />
                    {sending ? d.sending : d.submit}
                </button>
                <p className="mt-2 text-center text-xs text-[var(--c-muted)]">{d.saved}</p>
            </form>
        </div>
    );
}
