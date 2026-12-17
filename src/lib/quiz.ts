import { questions, type QuizQuestion } from '../content/quiz.ts';

/**
 * The quiz's answers, the URL that holds them (`/quiz?a=…`, so a result can
 * be reloaded and shared), and the product-list params they lead to.
 */
export interface QuizAnswers {
    for?: string;
    season?: string;
    occasion?: string;
    families?: string[];
    strength?: string;
    budget?: string;
}

/** How strong the shopper likes it, read as the concentrations that carry that far. */
const STRENGTH: Record<string, string> = {
    soft: 'edt,edc,body-mist',
    moderate: 'edp,edt',
    strong: 'edp,parfum,extrait',
};

const given = (v: string | undefined) => (v && v !== 'any' ? v : undefined);

/**
 * `primary` is everything answered; `fallback` keeps who, the families and the
 * budget — what matters most — for when the primary finds fewer than three;
 * `broad` keeps who and the budget, for a shop whose perfumes are not all
 * given families yet.
 */
export const quizQuery = (a: QuizAnswers): { primary: Record<string, string>; fallback: Record<string, string>; broad: Record<string, string> } => {
    const fallback: Record<string, string> = {};
    if (given(a.for)) fallback.gender = a.for as string;
    if (a.families?.length) fallback.family = a.families.join(',');
    const budget = given(a.budget);
    if (budget) fallback.maxPrice = budget;

    const primary: Record<string, string> = {};
    if (fallback.gender) primary.gender = fallback.gender;
    if (given(a.season)) primary.season = a.season as string;
    if (given(a.occasion)) primary.occasion = a.occasion as string;
    if (fallback.family) primary.family = fallback.family;
    const strength = given(a.strength);
    if (strength && STRENGTH[strength]) primary.concentration = STRENGTH[strength];
    if (budget) primary.maxPrice = budget;
    const { family: _family, ...broad } = fallback;
    return { primary, fallback, broad };
};

/** `for-men_season-winter_families-oud.amber_…` — readable, and only the quiz's own values. */
export const encodeAnswers = (a: QuizAnswers): string =>
    questions
        .map((q) => {
            const v = a[q.key];
            const text = Array.isArray(v) ? v.join('.') : v;
            return text ? `${q.key}-${text}` : '';
        })
        .filter(Boolean)
        .join('_');

const allowed = (q: QuizQuestion, value: string) => q.options.some((o) => o.value === value);

export const decodeAnswers = (raw: string | null | undefined): QuizAnswers => {
    const answers: QuizAnswers = {};
    for (const part of (raw || '').slice(0, 300).split('_')) {
        const dash = part.indexOf('-');
        const q = questions.find((x) => x.key === part.slice(0, dash));
        if (dash < 1 || !q) continue;
        const value = part.slice(dash + 1);
        if (q.multiple) {
            const values = [...new Set(value.split('.'))].filter((v) => allowed(q, v));
            if (values.length) answers.families = values;
        } else if (allowed(q, value)) {
            (answers as Record<string, string>)[q.key] = value;
        }
    }
    return answers;
};

export const isComplete = (a: QuizAnswers): boolean =>
    questions.every((q) => {
        const v = a[q.key];
        return Array.isArray(v) ? v.length > 0 : !!v;
    });

/**
 * The searches the result tries in turn, each in stock: everything answered,
 * then the looser ones, then any perfume in stock — so every answer set
 * finds something. A level the same as the one before is not asked again.
 */
export const quizLevels = (a: QuizAnswers): Record<string, string>[] => {
    const { primary, fallback, broad } = quizQuery(a);
    const levels: Record<string, string>[] = [];
    for (const level of [primary, fallback, broad, {}]) {
        const withStock = { ...level, inStock: 'true' };
        if (!levels.some((l) => JSON.stringify(l) === JSON.stringify(withStock))) levels.push(withStock);
    }
    return levels;
};
