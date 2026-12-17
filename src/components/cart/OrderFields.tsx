'use client';

import { GOVERNORATES, type OrderForm } from '@/lib/orderForm';
import type { Locale } from '@/lib/i18n';
import type { Dict } from '@/dictionaries';

/** The order form's fields; the field the server or the check refused is marked. */
export function OrderFields({
    value,
    onChange,
    error,
    cliq,
    locale,
    d,
}: {
    value: OrderForm;
    onChange: (next: OrderForm) => void;
    error?: { field?: string; message: string } | null;
    cliq: boolean;
    locale: Locale;
    d: Dict['order'];
}) {
    const set = <K extends keyof OrderForm>(k: K, v: OrderForm[K]) => onChange({ ...value, [k]: v });
    const box = (field: string) =>
        `w-full rounded-md border bg-[var(--c-surface)] px-3 py-2.5 outline-none focus:border-[var(--c-accent)] ${error?.field === field ? 'border-red-600' : 'border-[var(--c-border)]'}`;
    const lab = 'flex flex-col gap-1 text-sm';
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            <label className={lab}>
                {d.name}
                <input autoComplete="name" value={value.name} onChange={(e) => set('name', e.target.value)} className={box('name')} />
            </label>
            <label className={lab}>
                {d.phone}
                <input type="tel" inputMode="tel" autoComplete="tel" placeholder="07XXXXXXXX" value={value.phone} onChange={(e) => set('phone', e.target.value)} className={box('phone')} />
            </label>
            <label className={lab}>
                {d.governorate}
                <select value={value.city} onChange={(e) => set('city', e.target.value)} className={box('city')}>
                    <option value="" />
                    {GOVERNORATES.map((g) => (
                        <option key={g.value} value={g.value}>
                            {g[locale]}
                        </option>
                    ))}
                </select>
            </label>
            <label className={lab}>
                {d.area}
                <input value={value.area} onChange={(e) => set('area', e.target.value)} className={box('area')} />
            </label>
            <label className={`${lab} sm:col-span-2`}>
                {d.street}
                <input autoComplete="street-address" value={value.street} onChange={(e) => set('street', e.target.value)} className={box('street')} />
            </label>
            <label className={`${lab} sm:col-span-2`}>
                {d.notes}
                <textarea rows={2} value={value.notes} onChange={(e) => set('notes', e.target.value)} className={box('notes')} />
            </label>
            <fieldset className="flex flex-wrap gap-4 text-sm sm:col-span-2">
                <legend className="mb-1">{d.payment}</legend>
                <label className="flex items-center gap-2">
                    <input type="radio" name="payment" checked={value.payment === 'cash'} onChange={() => set('payment', 'cash')} className="accent-[var(--c-accent)]" />
                    {d.cash}
                </label>
                {cliq && (
                    <label className="flex items-center gap-2">
                        <input type="radio" name="payment" checked={value.payment === 'cliq'} onChange={() => set('payment', 'cliq')} className="accent-[var(--c-accent)]" />
                        {d.cliq}
                    </label>
                )}
            </fieldset>
            {error && (
                <p role="alert" className="text-sm text-red-700 sm:col-span-2">
                    {error.message}
                </p>
            )}
        </div>
    );
}
