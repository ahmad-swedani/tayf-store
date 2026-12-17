'use client';

import { useEffect } from 'react';

/**
 * When the site's frame itself fails — the store not answering while the
 * layout reads it, with nothing cached yet — this replaces the whole page.
 * It renders its own document with no site styles, so it is plain and says
 * it in both languages.
 */
export default function GlobalError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
    useEffect(() => console.error(error), [error]);
    const button: React.CSSProperties = { padding: '10px 24px', borderRadius: 999, border: '1px solid #1c1917', font: 'inherit', cursor: 'pointer' };
    return (
        <html lang="ar" dir="rtl">
            <body style={{ margin: 0, minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5f0', color: '#1c1917', fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
                <title>طيف · Tayf</title>
                <main style={{ maxWidth: 480, padding: 24, display: 'grid', gap: 16 }}>
                    <h1 style={{ margin: 0, fontSize: 28 }}>تعذّر تحميل المتجر</h1>
                    <p style={{ margin: 0, color: '#6b6259' }}>قد يكون الاتصال ضعيفاً أو المتجر مشغولاً. حاول مرة أخرى بعد لحظات.</p>
                    <p lang="en" dir="ltr" style={{ margin: 0, color: '#6b6259' }}>
                        The shop could not load. The connection may be weak or the shop busy — try again in a moment.
                    </p>
                    <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                        <button type="button" onClick={() => unstable_retry()} style={{ ...button, background: '#1c1917', color: '#f8f5f0' }}>
                            حاول مرة أخرى · Try again
                        </button>
                        {/* A full reload on purpose: the frame that failed is what a soft navigation would reuse. */}
                        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                        <a href="/ar" style={{ ...button, color: 'inherit', textDecoration: 'none' }}>
                            الرئيسية · Home
                        </a>
                    </div>
                </main>
            </body>
        </html>
    );
}
