import type { Localized } from '@/lib/types';

/**
 * The scent quiz: six questions, one screen each. `key` is the answer's name
 * in the URL; option values are what the list understands (or `any`).
 * The budget's values are a max price in dinars, labelled with the price
 * format when shown.
 */
export interface QuizOption {
    value: string;
    label: Localized;
}
export interface QuizQuestion {
    key: 'for' | 'season' | 'occasion' | 'families' | 'strength' | 'budget';
    title: Localized;
    hint?: Localized;
    multiple?: boolean;
    options: QuizOption[];
}

const o = (value: string, ar: string, en: string): QuizOption => ({ value, label: { ar, en } });
const any = o('any', 'لا يهم', 'Doesn’t matter');

export const questions: QuizQuestion[] = [
    {
        key: 'for',
        title: { ar: 'لمن العطر؟', en: 'Who is the perfume for?' },
        options: [o('men', 'له', 'Him'), o('women', 'لها', 'Her'), o('unisex', 'للجنسين', 'Anyone'), any],
    },
    {
        key: 'season',
        title: { ar: 'في أي موسم ستلبسه أكثر؟', en: 'Which season will you wear it most?' },
        options: [o('winter', 'الشتاء', 'Winter'), o('summer', 'الصيف', 'Summer'), o('spring', 'الربيع', 'Spring'), o('autumn', 'الخريف', 'Autumn'), any],
    },
    {
        key: 'occasion',
        title: { ar: 'لأي مناسبة؟', en: 'For which occasion?' },
        options: [o('daily', 'كل يوم', 'Every day'), o('office', 'الدوام', 'The office'), o('evening', 'السهرات', 'Evenings out'), o('wedding', 'الأعراس', 'Weddings'), o('gifts', 'هدية', 'A gift'), any],
    },
    {
        key: 'families',
        title: { ar: 'أي الروائح تحب؟', en: 'Which scents do you love?' },
        hint: { ar: 'اختر واحدة أو أكثر.', en: 'Pick one or more.' },
        multiple: true,
        options: [
            o('oud', 'العود', 'Oud'),
            o('amber', 'العنبر', 'Amber'),
            o('oriental', 'الشرقي الدافئ', 'Warm oriental'),
            o('woody', 'الخشبي', 'Woody'),
            o('floral', 'الزهور', 'Flowers'),
            o('fresh', 'المنعش', 'Fresh'),
            o('citrus', 'الحمضيات', 'Citrus'),
            o('gourmand', 'الحلو والفانيلا', 'Sweet and vanilla'),
            o('musky', 'المسك', 'Musk'),
        ],
    },
    {
        key: 'strength',
        title: { ar: 'كم تحب أن يفوح عطرك؟', en: 'How strong do you like it?' },
        options: [o('soft', 'قريب مني فقط', 'Close to me only'), o('moderate', 'متوسط', 'In between'), o('strong', 'يملأ المكان', 'Fills the room'), any],
    },
    {
        key: 'budget',
        title: { ar: 'ما ميزانيتك؟', en: 'What is your budget?' },
        options: [o('15', 'حتى {price}', 'Up to {price}'), o('25', 'حتى {price}', 'Up to {price}'), o('40', 'حتى {price}', 'Up to {price}'), any],
    },
];
