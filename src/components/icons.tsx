/** The few line icons the site uses, inline so there is no icon package. */
type P = { className?: string };
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, viewBox: '0 0 24 24', 'aria-hidden': true };

export const SearchIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const BagIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
export const HeartIcon = ({ className = 'h-5 w-5', filled = false }: P & { filled?: boolean }) => (
    <svg {...base} fill={filled ? 'currentColor' : 'none'} className={className}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
);
export const HomeIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><path d="M4 11 12 4l8 7v9H4v-9Z" /><path d="M10 20v-5h4v5" /></svg>
);
export const GridIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></svg>
);
export const SparkIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>
);
export const MenuIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
export const CloseIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><path d="m6 6 12 12M18 6 6 18" /></svg>
);
export const WhatsappIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.5-.3Z" /></svg>
);
export const CheckIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);
export const ArrowUpIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><path d="M12 19V5" /><path d="m6 11 6-6 6 6" /></svg>
);
export const EyeIcon = ({ className = 'h-5 w-5' }: P) => (
    <svg {...base} className={className}><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="3" /></svg>
);
