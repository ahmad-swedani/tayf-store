'use client';

import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CloseIcon } from '@/components/icons';
import { toggleFilter } from '@/lib/listing';

/**
 * The filter rail, built from the list's facets (only what this list has, with
 * counts). Each choice is a URL change, so a filtered list can be shared and
 * the back button works. On a phone it opens as a sheet.
 */
export interface FilterGroup {
    key: string;
    title: string;
    options: { value: string; label: string; count?: string; color?: string }[];
}

export function Filters({
    groups,
    flags,
    labels,
    mode,
}: {
    /** `rail`: the desktop side column; `sheet`: the phone's button and sheet. */
    mode: 'rail' | 'sheet';
    groups: FilterGroup[];
    flags: { key: string; label: string }[];
    labels: { filters: string; clear: string; apply: string; close: string };
}) {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const [open, setOpen] = useState(false);

    const selected = (key: string, value: string) => (params.get(key) || '').split(',').includes(value);
    const go = (next: URLSearchParams) => router.push(`${pathname}${next.toString() ? `?${next}` : ''}`, { scroll: false });
    const toggle = (key: string, value: string) => go(toggleFilter(new URLSearchParams(params), key, value));
    const clear = () => {
        const next = new URLSearchParams();
        const keep = params.get('search');
        if (keep) next.set('search', keep);
        go(next);
    };
    const anyActive = [...groups.map((g) => g.key), ...flags.map((f) => f.key)].some((k) => params.has(k));

    const body = (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
                {flags.map((f) => (
                    <label key={f.key} className="flex cursor-pointer items-center gap-2 text-sm">
                        <input type="checkbox" checked={params.get(f.key) === 'true'} onChange={() => toggle(f.key, 'true')} className="accent-[var(--c-accent)]" />
                        {f.label}
                    </label>
                ))}
            </div>
            {groups
                .filter((g) => g.options.length)
                .map((g) => (
                    <fieldset key={g.key} className="flex flex-col gap-2">
                        <legend className="mb-2 font-display text-sm">{g.title}</legend>
                        <div className="flex max-h-64 flex-col gap-1.5 overflow-y-auto">
                            {g.options.map((o) => (
                                <label key={o.value} className="flex cursor-pointer items-center gap-2 text-sm text-[var(--c-muted)] hover:text-[var(--c-ink)]">
                                    <input type="checkbox" checked={selected(g.key, o.value)} onChange={() => toggle(g.key, o.value)} className="accent-[var(--c-accent)]" />
                                    {o.color && <span className="h-3 w-3 rounded-full border border-[var(--c-border)]" style={{ background: o.color }} />}
                                    <span className="flex-1">{o.label}</span>
                                    {o.count && <span className="text-xs tabular-nums">{o.count}</span>}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                ))}
            {anyActive && (
                <button type="button" onClick={clear} className="self-start text-sm text-[var(--c-accent)] underline underline-offset-4">
                    {labels.clear}
                </button>
            )}
        </div>
    );

    if (mode === 'rail') return <aside>{body}</aside>;
    return (
        <>
            <button type="button" onClick={() => setOpen(true)} className="rounded-full border border-[var(--c-ink)] px-4 py-2 text-sm lg:hidden">
                {labels.filters}
            </button>
            {open && (
                <div role="dialog" aria-modal aria-label={labels.filters} className="fixed inset-0 z-50 flex flex-col bg-[var(--c-bg)] lg:hidden">
                    <div className="flex items-center justify-between border-b border-[var(--c-border)] p-4">
                        <p className="font-display text-lg">{labels.filters}</p>
                        <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="p-2">
                            <CloseIcon />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">{body}</div>
                    <button type="button" onClick={() => setOpen(false)} className="m-4 rounded-full bg-[var(--c-ink)] py-3 text-[var(--c-bg)]">
                        {labels.apply}
                    </button>
                </div>
            )}
        </>
    );
}

/** The sort select, a URL change like the filters. */
export function SortSelect({ options, label }: { options: { value: string; label: string }[]; label: string }) {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const current = params.get('sort') || 'default';
    return (
        <label className="flex items-center gap-2 text-sm">
            <span className="text-[var(--c-muted)]">{label}</span>
            <select
                value={current}
                onChange={(e) => {
                    const next = new URLSearchParams(params);
                    next.delete('page');
                    if (e.target.value === 'default') next.delete('sort');
                    else next.set('sort', e.target.value);
                    router.push(`${pathname}${next.toString() ? `?${next}` : ''}`, { scroll: false });
                }}
                className="rounded-full border border-[var(--c-border)] bg-transparent px-3 py-1.5"
            >
                {options.map((o) => (
                    <option key={o.value} value={o.value}>
                        {o.label}
                    </option>
                ))}
            </select>
        </label>
    );
}
