import type { Locale } from '@/lib/i18n';
import { ar, type Dict } from './ar.ts';
import { en } from './en.ts';

export type { Dict };

/** The fixed strings of `locale`. */
export const t = (locale: Locale): Dict => (locale === 'en' ? en : ar);

/** «توصيل مجاني للطلبات من {amount}» with its placeholders filled. */
export const fill = (template: string, vars: Record<string, string | number>): string =>
    template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
