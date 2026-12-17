'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { fill } from '@/dictionaries';
import { formatNumber, formatPrice } from '@/lib/format';
import { pick, type Locale } from '@/lib/i18n';
import { encodeAnswers, type QuizAnswers } from '@/lib/quiz';
import { questions, type QuizOption } from '@/content/quiz';

/**
 * The quiz, one question a screen. A single-choice answer moves on by
 * itself; the families take one or more and a «التالي». The last answer
 * opens the result at `/quiz?a=…`.
 */
export function Quiz({ locale, start = {} }: { locale: Locale; start?: QuizAnswers }) {
    const router = useRouter();
    const ar = locale === 'ar';
    const [answers, setAnswers] = useState<QuizAnswers>(start);
    const [step, setStep] = useState(0);
    const q = questions[step];
    const picked = answers[q.key];
    const families = answers.families || [];

    const next = (updated: QuizAnswers) => {
        setAnswers(updated);
        if (step < questions.length - 1) setStep(step + 1);
        else router.push(`/${locale}/quiz?a=${encodeAnswers(updated)}`);
    };
    const label = (o: QuizOption) => {
        const text = pick(o.label, locale);
        return q.key === 'budget' && o.value !== 'any' ? fill(text, { price: formatPrice(Number(o.value), locale) }) : text;
    };
    const toggleFamily = (value: string) =>
        setAnswers({ ...answers, families: families.includes(value) ? families.filter((v) => v !== value) : [...families, value] });

    return (
        <section aria-live="polite" className="mx-auto flex max-w-2xl flex-col gap-8">
            <div className="flex items-center gap-4">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--c-border)]">
                    <div className="h-full bg-[var(--c-accent)] transition-[width]" style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
                </div>
                <span className="text-sm tabular-nums text-[var(--c-muted)]">
                    {ar ? `${formatNumber(step + 1, locale)} من ${formatNumber(questions.length, locale)}` : `${step + 1} of ${questions.length}`}
                </span>
            </div>

            <div>
                <h2 className="font-display text-4xl font-bold">{pick(q.title, locale)}</h2>
                {q.hint && <p className="mt-2 text-[var(--c-muted)]">{pick(q.hint, locale)}</p>}
            </div>

            <ul className="flex flex-wrap gap-3">
                {q.options.map((o) => {
                    const on = q.multiple ? families.includes(o.value) : picked === o.value;
                    return (
                        <li key={o.value}>
                            <button
                                type="button"
                                aria-pressed={on}
                                onClick={() => (q.multiple ? toggleFamily(o.value) : next({ ...answers, [q.key]: o.value }))}
                                className={`rounded-full border px-6 py-3 text-lg ${on ? 'border-[var(--c-ink)] bg-[var(--c-ink)] text-[var(--c-bg)]' : 'border-[var(--c-border)] hover:border-[var(--c-ink)]'}`}
                            >
                                {label(o)}
                            </button>
                        </li>
                    );
                })}
            </ul>

            <div className="flex items-center justify-between">
                <button type="button" onClick={() => setStep(step - 1)} disabled={step === 0} className="text-sm underline underline-offset-4 disabled:invisible">
                    {ar ? 'السؤال السابق' : 'Previous question'}
                </button>
                {q.multiple && (
                    <button type="button" onClick={() => next(answers)} disabled={!families.length} className="rounded-full bg-[var(--c-ink)] px-8 py-3 text-[var(--c-bg)] disabled:opacity-40">
                        {ar ? 'التالي' : 'Next'}
                    </button>
                )}
            </div>
        </section>
    );
}
