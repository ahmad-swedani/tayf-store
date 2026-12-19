'use client';

import { useId, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { CloseIcon, SearchIcon } from '@/components/icons';
import { SEARCH_FROM, matchOptions, toggleFilter } from '@/lib/listing';

/**
 * The filter rail, built from the list's facets (only what this list has, with
 * counts). Each choice is a URL change, so a filtered list can be shared and
 * the back button works. On a phone it opens as a sheet. A long list (the
 * brands, the accords) has a search box above it that narrows the list as
 * the shopper types; it changes nothing in the URL.
 */
export interface FilterGroup {
    key: string;
    title: string;
    /** `keywords`: other names an option is found by, as its name in the other language. */
    options: { value: string; label: string; keywords?: string[]; count?: string; color?: string }[];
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
    /** `search` «ابحث في {group}», `noMatch` «… «{query}»», `matches` «{count} نتيجة», `clearSearch` the box's ×. */
    labels: { filters: string; clear: string; apply: string; close: string; search: string; noMatch: string; matches: string; clearSearch: string };
}) {
    const router = useRouter();
    const pathname = usePathname();
    const params = useSearchParams();
    const [open, setOpen] = useState(false);
    const [queries, setQueries] = useState<Record<string, string>>({});
    const ids = useId();
    const listId = (key: string) => `${ids}-${key}`;
    // A search counts only while its box is shown: a list that shrank below the mark (a brand ticked) is whole again.
    const queryOf = (g: FilterGroup) => (g.options.length >= SEARCH_FROM ? queries[g.key] || '' : '');
    const setQuery = (key: string, query: string) => {
        setQueries((q) => ({ ...q, [key]: query }));
        // A new search reads from the top of the list.
        document.getElementById(listId(key))?.scrollTo({ top: 0 });
    };

    const selected = (key: string, value: string) => (params.get(key) || '').split(',').includes(value);
    const go = (next: URLSearchParams) => router.push(`${pathname}${next.toString() ? `?${next}` : ''}`, { scroll: false });
    const toggle = (key: string, value: string) => go(toggleFilter(new URLSearchParams(params), key, value));
    const clear = () => {
        const next = new URLSearchParams();
        const keep = params.get('search');
        if (keep) next.set('search', keep);
        setQueries({});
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
                        {g.options.length >= SEARCH_FROM && (
                            <GroupSearch
                                label={labels.search.replace('{group}', g.title)}
                                clearLabel={labels.clearSearch}
                                listId={listId(g.key)}
                                value={queryOf(g)}
                                onChange={(q) => setQuery(g.key, q)}
                                onEnter={() => {
                                    // One row left: Enter ticks it, as a click would.
                                    const left = matchOptions(g.options, queryOf(g), (v) => selected(g.key, v));
                                    if (left.length === 1) toggle(g.key, left[0].value);
                                }}
                            />
                        )}
                        <GroupOptions
                            group={g}
                            query={queryOf(g)}
                            id={listId(g.key)}
                            rail={mode === 'rail'}
                            selected={(v) => selected(g.key, v)}
                            toggle={(v) => toggle(g.key, v)}
                            labels={labels}
                        />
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
                    <div className="scroll-pane flex-1 overflow-y-auto overscroll-contain p-4">{body}</div>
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

/** The search box above a long filter list. Escape, or its ×, empties it. */
function GroupSearch({
    label,
    clearLabel,
    listId,
    value,
    onChange,
    onEnter,
}: {
    label: string;
    clearLabel: string;
    listId: string;
    value: string;
    onChange: (q: string) => void;
    onEnter: () => void;
}) {
    return (
        <div className="relative">
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--c-muted)]" />
            <input
                type="search"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === 'Escape' && value) {
                        e.preventDefault();
                        e.stopPropagation();
                        onChange('');
                    } else if (e.key === 'Enter') {
                        e.preventDefault();
                        onEnter();
                    }
                }}
                placeholder={label}
                aria-label={label}
                aria-controls={listId}
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
                // 16px on a phone, so the page does not zoom in on focus; the browser's own blue × gives way to the shop's.
                className="w-full rounded-full border border-[var(--c-border)] bg-[var(--c-surface)] py-2 ps-9 pe-9 text-base [&::-webkit-search-cancel-button]:appearance-none text-[var(--c-ink)] transition-colors placeholder:text-[var(--c-muted)] hover:border-[color-mix(in_srgb,var(--c-ink)_30%,var(--c-border))] focus:border-[var(--c-accent)] focus:ring-2 focus:ring-[color-mix(in_srgb,var(--c-accent)_20%,transparent)] focus:outline-none sm:text-sm"
            />
            {value && (
                <button
                    type="button"
                    onClick={(e) => {
                        onChange('');
                        // Back to the box, ready for the next search.
                        (e.currentTarget.previousElementSibling as HTMLInputElement | null)?.focus();
                    }}
                    aria-label={clearLabel}
                    className="absolute end-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-[var(--c-muted)] transition-colors hover:bg-[color-mix(in_srgb,var(--c-ink)_8%,transparent)] hover:text-[var(--c-ink)] focus-visible:ring-2 focus-visible:ring-[var(--c-accent)] focus-visible:outline-none"
                >
                    <CloseIcon className="h-3.5 w-3.5" />
                </button>
            )}
        </div>
    );
}

/** A group's ticks, narrowed by its search; ticked ones are always kept. */
function GroupOptions({
    group,
    query,
    id,
    rail,
    selected,
    toggle,
    labels,
}: {
    group: FilterGroup;
    query: string;
    id: string;
    rail: boolean;
    selected: (value: string) => boolean;
    toggle: (value: string) => void;
    labels: { noMatch: string; matches: string };
}) {
    const shown = matchOptions(group.options, query, selected);
    const searching = query.trim() !== '';
    return (
        <>
            {/* On the desktop rail the list keeps the wheel to itself at its ends; in the phone's sheet the swipe carries on into the sheet. */}
            <div id={id} className={`scroll-pane scroll-fade flex max-h-64 flex-col gap-1.5 overflow-y-auto pe-3 [scrollbar-gutter:stable] ${rail ? 'overscroll-contain' : ''}`}>
                {shown.map((o) => (
                    <label key={o.value} className="flex cursor-pointer items-center gap-2 text-sm text-[var(--c-muted)] hover:text-[var(--c-ink)]">
                        <input type="checkbox" checked={selected(o.value)} onChange={() => toggle(o.value)} className="accent-[var(--c-accent)]" />
                        {o.color && <span className="h-3 w-3 rounded-full border border-[var(--c-border)]" style={{ background: o.color }} />}
                        <span className="flex-1">{o.label}</span>
                        {o.count && <span className="text-xs tabular-nums">{o.count}</span>}
                    </label>
                ))}
                {searching && shown.length === 0 && <p className="py-2 text-sm text-[var(--c-muted)]">{labels.noMatch.replace('{query}', query.trim())}</p>}
            </div>
            {/* Read out to a screen reader as the list narrows. */}
            <p role="status" className="sr-only">
                {searching ? labels.matches.replace('{count}', String(shown.length)) : ''}
            </p>
        </>
    );
}
