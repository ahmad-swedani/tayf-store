import type { Dict } from '@/dictionaries';

/** The main menu, in Oscar's order. Stage-4b pages are linked already. */
export const navItems = (d: Dict) => [
    { href: '', label: d.nav.home },
    { href: '/products', label: d.nav.products },
    { href: '/offers', label: d.nav.offers },
    { href: '/brands', label: d.nav.brands },
    { href: '/categories', label: d.nav.categories },
    { href: '/journal', label: d.nav.journal },
    { href: '/quiz', label: d.nav.quiz },
];
