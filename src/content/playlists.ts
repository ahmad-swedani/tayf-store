import type { Localized } from '@/lib/types';

/**
 * Playlists: a mood, told in a few lines, and the perfumes that fit it. The
 * `query` is the product list's own params, so a playlist is a scope of
 * /products and its filters still work inside it.
 */
export interface Playlist {
    slug: string;
    title: Localized;
    story: Localized;
    query: string;
    colors: [string, string];
}

export const playlists: Playlist[] = [
    {
        slug: 'winter-nights',
        title: { ar: 'ليالي الشتاء', en: 'Winter nights' },
        story: {
            ar: 'عود وعنبر وتوابل دافئة للأيام الباردة والسهرات الطويلة. عطور كثيفة تلتصق بالصوف وتبقى معك حتى الصباح.',
            en: 'Oud, amber and warm spice for cold days and long evenings. Dense perfumes that cling to wool and stay with you until morning.',
        },
        query: 'family=oud,amber&season=winter',
        colors: ['#5b3a29', '#c08a3e'],
    },
    {
        slug: 'summer-fresh',
        title: { ar: 'انتعاش الصيف', en: 'Summer fresh' },
        story: {
            ar: 'حمضيات وأجواء بحرية ونسمات خفيفة لحرّ الظهيرة. عطور لا تثقل عليك ولا على من حولك.',
            en: 'Citrus, sea air and light breezes for the midday heat. Perfumes that never weigh on you or anyone near you.',
        },
        query: 'family=fresh,citrus,aquatic&season=summer',
        colors: ['#2f7f8f', '#e5c65a'],
    },
    {
        slug: 'sweet-tooth',
        title: { ar: 'حلاوة وفانيلا', en: 'Sweet tooth' },
        story: {
            ar: 'فانيلا وكراميل وتونكا: عطور تُشبه الحلوى ودفء المطبخ، محبوبة ممن حولك وتلفت الانتباه بهدوء.',
            en: 'Vanilla, caramel and tonka: perfumes that smell of dessert and a warm kitchen, loved by everyone around you.',
        },
        query: 'family=gourmand',
        colors: ['#8a4b2a', '#f0c9a0'],
    },
    {
        slug: 'clean-musk',
        title: { ar: 'مسك ونظافة', en: 'Clean musk' },
        story: {
            ar: 'رائحة القطن المغسول والبشرة النظيفة. مسك هادئ للدوام والأيام العادية، يُشمّ عن قرب فقط.',
            en: 'The smell of washed cotton and clean skin. A quiet musk for the office and ordinary days, noticed only up close.',
        },
        query: 'family=musky',
        colors: ['#5f6b78', '#a89f94'],
    },
];
