import Image from 'next/image';
import Link from 'next/link';
import { t } from '@/dictionaries';
import { pick, type Locale } from '@/lib/i18n';
import type { StoreInfo } from '@/lib/types';
import { HeaderActions } from './HeaderActions';
import { LocaleSwitch } from './LocaleSwitch';
import { SearchOverlay } from './SearchOverlay';
import { navItems } from './nav';

export function Header({ store, locale }: { store: StoreInfo; locale: Locale }) {
    const d = t(locale);
    const logo = store.theme?.logo?.dark || store.logo;
    const name = pick(store.name, locale);
    return (
        <header className="sticky top-0 z-40 border-b border-[var(--c-border)] bg-[var(--c-bg)]/95 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3 lg:px-8">
                <Link href={`/${locale}`} className="flex shrink-0 items-center gap-3" aria-label={name}>
                    {logo ? (
                        <Image src={logo} alt={name} width={44} height={44} className="h-11 w-11 object-contain" priority />
                    ) : null}
                    <span className="font-display text-2xl font-bold tracking-tight">{name}</span>
                </Link>
                <nav aria-label={d.nav.menu} className="hidden flex-1 items-center justify-center gap-6 text-sm lg:flex">
                    {navItems(d).map((item) => (
                        <Link key={item.href} href={`/${locale}${item.href}`} className="py-2 hover:text-[var(--c-accent)]">
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="ms-auto flex items-center gap-1 lg:ms-0">
                    <SearchOverlay
                        locale={locale}
                        labels={{ open: d.nav.openSearch, placeholder: d.search.placeholder, submit: d.search.submit, close: d.nav.close }}
                    />
                    <HeaderActions locale={locale} labels={{ wishlist: d.nav.wishlist, bag: d.nav.bag }} />
                    <span className="ms-2 hidden sm:inline">
                        <LocaleSwitch locale={locale} label={d.nav.language} />
                    </span>
                </div>
            </div>
            <span aria-hidden className="scroll-progress" />
        </header>
    );
}
