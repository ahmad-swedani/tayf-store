'use client';

import { useState } from 'react';
import { WhatsappIcon } from '@/components/icons';
import { waLink } from '@/lib/whatsapp';

/** «نادي طيف»: the shopper's number, sent to the shop on WhatsApp to join the alerts list. */
export function ConciergeForm({ shopWhatsapp, labels, message }: { shopWhatsapp: string; labels: { placeholder: string; join: string }; message: string }) {
    const [phone, setPhone] = useState('');
    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const link = waLink(shopWhatsapp, `${message} ${phone}`.trim());
        if (link) window.open(link, '_blank', 'noopener');
    };
    return (
        <form onSubmit={submit} className="flex gap-2">
            <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={labels.placeholder}
                className="min-w-0 flex-1 rounded-full border border-[var(--c-border)] bg-transparent px-4 py-2 text-sm outline-none focus:border-[var(--c-accent)]"
            />
            <button type="submit" className="flex items-center gap-2 rounded-full bg-[var(--c-accent)] px-4 py-2 text-sm text-[var(--c-accent-ink)]">
                <WhatsappIcon className="h-4 w-4" />
                {labels.join}
            </button>
        </form>
    );
}
