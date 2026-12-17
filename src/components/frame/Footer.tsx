import Link from 'next/link';
import { t } from '@/dictionaries';
import { pick, type Locale } from '@/lib/i18n';
import { waLink } from '@/lib/whatsapp';
import type { Facets, StoreInfo } from '@/lib/types';
import { serviceLine, tagline, trust } from '@/content/site';
import { ConciergeForm } from './ConciergeForm';

export function Footer({ store, facets, locale }: { store: StoreInfo; facets: Facets | null; locale: Locale }) {
    const d = t(locale);
    const l = (href: string) => `/${locale}${href}`;
    const contact = store.theme?.contact || {};
    const whatsapp = store.whatsapp || contact.whatsapp || '';
    const year = new Date().getFullYear();
    const brands = (facets?.companies || []).filter((c) => c.slug).sort((a, b) => b.count - a.count);
    const col = 'flex flex-col gap-2 text-sm text-[var(--c-muted)]';
    const head = 'mb-2 font-display text-base text-[var(--c-ink)]';
    return (
        <footer className="mt-24 border-t border-[var(--c-border)] bg-[var(--c-surface)] pb-24 lg:pb-0">
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-[2fr_1fr_1fr_1.4fr] lg:px-8">
                <div className="flex flex-col gap-4">
                    <p className="font-display text-3xl font-bold">{pick(store.name, locale)}</p>
                    <p className="max-w-md text-sm leading-7 text-[var(--c-muted)]">{pick(tagline, locale)}</p>
                    <p className="text-xs text-[var(--c-muted)]">{pick(serviceLine, locale)}</p>
                    {contact.instagram && (
                        <a href={contact.instagram} target="_blank" rel="noopener" className="text-sm text-[var(--c-accent)]">
                            Instagram
                        </a>
                    )}
                </div>
                <div className={col}>
                    <p className={head}>{d.footer.shop}</p>
                    <Link href={l('/products')}>{d.footer.allProducts}</Link>
                    <Link href={l('/offers')}>{d.footer.offers}</Link>
                    <Link href={l('/brands')}>{d.footer.brands}</Link>
                    <Link href={l('/categories')}>{d.footer.categories}</Link>
                    <Link href={l('/quiz')}>{d.nav.quiz}</Link>
                    <Link href={l('/journal')}>{d.nav.journal}</Link>
                    <Link href={l('/playlists')}>{d.nav.playlists}</Link>
                </div>
                <div className={col}>
                    <p className={head}>{d.footer.care}</p>
                    <Link href={l('/contact')}>{d.footer.contactUs}</Link>
                    <Link href={l('/faq')}>{d.footer.faq}</Link>
                    <Link href={l('/about')}>{d.footer.about}</Link>
                    <Link href={l('/shipping-returns')}>{d.footer.shipping}</Link>
                    <Link href={l('/privacy')}>{d.footer.privacy}</Link>
                    <Link href={l('/terms')}>{d.footer.terms}</Link>
                </div>
                <div className="flex flex-col gap-4">
                    <div className={col}>
                        <p className={head}>{d.footer.contact}</p>
                        {whatsapp && (
                            <a href={waLink(whatsapp, '') || '#'} target="_blank" rel="noopener" dir="ltr" className="text-start">
                                {d.footer.whatsapp}: {whatsapp}
                            </a>
                        )}
                        {contact.address && <span>{contact.address}</span>}
                        {contact.hours && <span className="whitespace-pre-line">{contact.hours}</span>}
                    </div>
                    {whatsapp && (
                        <div className="flex flex-col gap-2">
                            <p className={head}>{d.footer.concierge}</p>
                            <p className="text-xs text-[var(--c-muted)]">{d.footer.conciergeText}</p>
                            <ConciergeForm
                                shopWhatsapp={whatsapp}
                                labels={{ placeholder: d.footer.conciergePlaceholder, join: d.footer.conciergeJoin }}
                                message={locale === 'ar' ? 'أرغب بالانضمام لنادي طيف، رقمي:' : 'I would like to join the Tayf club, my number:'}
                            />
                        </div>
                    )}
                </div>
            </div>
            {brands.length > 0 && (
                <div className="mx-auto max-w-7xl border-t border-[var(--c-border)] px-4 py-8 lg:px-8">
                    <p className="mb-3 font-display text-base">{d.footer.brandsTitle}</p>
                    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--c-muted)]">
                        {brands.map((b) => (
                            <li key={b._id}>
                                <Link href={l(`/brands/${b.slug}`)} className="hover:text-[var(--c-accent)]">
                                    {pick(b.name, locale)}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <div className="mx-auto grid max-w-7xl gap-6 border-t border-[var(--c-border)] px-4 py-8 text-sm text-[var(--c-muted)] md:grid-cols-2 lg:px-8">
                <div>
                    <p className="mb-2 text-[var(--c-ink)]">{d.footer.trust}</p>
                    <ul className="grid gap-1 sm:grid-cols-2">
                        {trust.map((x) => (
                            <li key={x.ar}>{pick(x, locale)}</li>
                        ))}
                    </ul>
                </div>
                <div>
                    <p className="mb-2 text-[var(--c-ink)]">{d.footer.payments}</p>
                    <p>
                        {[store.payment?.cashEnabled !== false && d.footer.cash, store.payment?.transferEnabled && d.footer.cliq].filter(Boolean).join(' · ')}
                    </p>
                </div>
            </div>
            <p className="border-t border-[var(--c-border)] py-5 text-center text-xs text-[var(--c-muted)]">
                © {year} {pick(store.name, locale)}. {d.footer.rights}
            </p>
        </footer>
    );
}
