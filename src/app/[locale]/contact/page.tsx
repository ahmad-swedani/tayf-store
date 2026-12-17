import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { t } from '@/dictionaries';
import { isLocale } from '@/lib/i18n';
import { getStore } from '@/lib/store';
import { waLink } from '@/lib/whatsapp';
import { WhatsappIcon } from '@/components/icons';

export async function generateMetadata({ params }: PageProps<'/[locale]/contact'>): Promise<Metadata> {
    const { locale } = await params;
    return isLocale(locale) ? { title: t(locale).footer.contactUs } : {};
}

/** WhatsApp first — it is how the shop answers — then the phone, the shop and its hours, all from the store. */
export default async function ContactPage({ params }: PageProps<'/[locale]/contact'>) {
    const { locale } = await params;
    if (!isLocale(locale)) notFound();
    const ar = locale === 'ar';
    const store = await getStore();
    const contact = store.theme?.contact || {};
    const whatsapp = store.whatsapp || contact.whatsapp;
    const wa = waLink(whatsapp, ar ? 'مرحباً طيف، عندي سؤال' : 'Hello Tayf, I have a question');
    const row = 'flex flex-col gap-1 border-t border-[var(--c-border)] py-5';
    const label = 'text-sm text-[var(--c-muted)]';
    return (
        <main className="mx-auto max-w-7xl px-4 py-12 lg:px-8">
            <h1 className="font-display text-5xl font-bold">{t(locale).footer.contactUs}</h1>
            <p className="mt-3 max-w-xl leading-7 text-[var(--c-muted)]">
                {ar ? 'أسرع طريقة للوصول إلينا واتساب: نرد على الأسئلة ونساعدك تختار ونتابع طلبك.' : 'WhatsApp is the fastest way to reach us: we answer questions, help you choose and follow up your order.'}
            </p>
            {wa && (
                <a href={wa} target="_blank" rel="noopener" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[var(--c-ink)] px-8 py-4 text-lg text-[var(--c-bg)]">
                    <WhatsappIcon />
                    {ar ? 'راسلنا على واتساب' : 'Message us on WhatsApp'}
                </a>
            )}
            <dl className="mt-12 max-w-xl">
                {contact.phone && (
                    <div className={row}>
                        <dt className={label}>{ar ? 'الهاتف' : 'Phone'}</dt>
                        <dd>
                            <a href={`tel:${contact.phone}`} dir="ltr" className="text-lg">
                                {contact.phone}
                            </a>
                        </dd>
                    </div>
                )}
                {contact.address && (
                    <div className={row}>
                        <dt className={label}>{ar ? 'المتجر' : 'Our shop'}</dt>
                        <dd className="text-lg">{contact.address}</dd>
                        {contact.mapUrl && (
                            <dd>
                                <a href={contact.mapUrl} target="_blank" rel="noopener" className="text-sm underline underline-offset-4">
                                    {ar ? 'افتح الموقع على الخريطة' : 'Open in maps'}
                                </a>
                            </dd>
                        )}
                    </div>
                )}
                {contact.hours && (
                    <div className={row}>
                        <dt className={label}>{ar ? 'أوقات الدوام' : 'Opening hours'}</dt>
                        <dd className="whitespace-pre-line text-lg">{contact.hours}</dd>
                    </div>
                )}
                {contact.instagram && (
                    <div className={row}>
                        <dt className={label}>Instagram</dt>
                        <dd>
                            <a href={contact.instagram} target="_blank" rel="noopener" className="underline underline-offset-4">
                                {contact.instagram.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
                            </a>
                        </dd>
                    </div>
                )}
            </dl>
        </main>
    );
}
