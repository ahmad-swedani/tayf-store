import type { Localized } from '@/lib/types';
import type { Testimonial } from '@/lib/home';

/** The home page's own words, for Tayf, in both languages. */
export const hero = {
    eyebrow: { ar: 'عطور أصلية · إربد والأردن', en: 'Authentic perfumes · Irbid and all of Jordan' } as Localized,
    title: { ar: 'كل عطر طيفٌ من النوتات. اعثر على طيفك.', en: 'Every perfume is a spectrum of notes. Find yours.' } as Localized,
    sub: {
        ar: 'عطور أصلية من الدور العربية والعالمية، مرتبة حسب العائلة والموسم والمناسبة. الطلب عبر واتساب والدفع عند الاستلام.',
        en: 'Authentic perfumes from Arabian and international houses, arranged by family, season and occasion. Order on WhatsApp, pay on delivery.',
    } as Localized,
    shop: { ar: 'تسوق الآن', en: 'Shop now' } as Localized,
    quiz: { ar: 'اختبار دقيقة', en: 'One-minute quiz' } as Localized,
    chips: [
        { ar: 'أصلي ١٠٠٪', en: '100% authentic' },
        { ar: 'الدفع عند الاستلام', en: 'Pay on delivery' },
        { ar: 'توصيل لكل الأردن', en: 'Delivery across Jordan' },
    ] as Localized[],
};

export const noteSearch = {
    title: { ar: 'ابحث عن عطرك بنوتة أو دار', en: 'Find your scent by a note or a house' } as Localized,
    chips: [
        { ar: 'عود', en: 'Oud' },
        { ar: 'فانيلا', en: 'Vanilla' },
        { ar: 'عنبر', en: 'Amber' },
        { ar: 'مسك', en: 'Musk' },
        { ar: 'لطافة', en: 'Lattafa' },
        { ar: 'ابراق', en: 'Ibraq' },
    ] as Localized[],
};

/** The six families the home shows first, each with its one line. */
export const familyTiles: { value: string; line: Localized }[] = [
    { value: 'woody', line: { ar: 'أخشاب دافئة، صندل وأرز ونجيل.', en: 'Warm woods — sandalwood, cedar, vetiver.' } },
    { value: 'oriental', line: { ar: 'بخور وعنبر وتوابل، فخامة الشرق.', en: 'Incense, amber and spice — the grandeur of the East.' } },
    { value: 'floral', line: { ar: 'ورد وياسمين وزهر برتقال.', en: 'Rose, jasmine and orange blossom.' } },
    { value: 'fresh', line: { ar: 'نقاء الحمضيات والهواء البحري.', en: 'The clarity of citrus and sea air.' } },
    { value: 'gourmand', line: { ar: 'فانيلا وكراميل وقهوة.', en: 'Vanilla, caramel and coffee.' } },
    { value: 'oud', line: { ar: 'العود بكل طبقاته، من الدخاني إلى الوردي.', en: 'Oud in every shade, smoky to rosy.' } },
];

/** «تسوق حسب الغرض»: links into the list by season and occasion. */
export const intents: { label: Localized; query: string }[] = [
    { label: { ar: 'عطور الشتاء', en: 'Winter perfumes' }, query: 'season=winter' },
    { label: { ar: 'عطور الصيف', en: 'Summer perfumes' }, query: 'season=summer' },
    { label: { ar: 'للسهرات', en: 'For evenings' }, query: 'occasion=evening' },
    { label: { ar: 'للدوام', en: 'For the office' }, query: 'occasion=office' },
    { label: { ar: 'للأعراس', en: 'For weddings' }, query: 'occasion=wedding' },
    { label: { ar: 'هدايا', en: 'Gifts' }, query: 'occasion=gifts' },
    { label: { ar: 'العروض', en: 'On offer' }, query: 'onSale=true' },
];

/** Shown only with DEMO_CONTENT=1 — never on the real site (spec section 8). */
export const demoTestimonials: Testimonial[] = [
    { name: 'سارة — إربد', rating: 5, text: { ar: 'وصل الطلب ثاني يوم ومختوم، والعطر نفسه اللي جربته بالمحل.', en: 'Arrived the next day, sealed, the very perfume I tried in the shop.' } },
    { name: 'محمد — عمّان', rating: 5, text: { ar: 'سألتهم على واتساب عن بديل لعطري المفضل واقترحوا اشي أحلى منه.', en: 'I asked on WhatsApp for an alternative to my favourite and they suggested something better.' } },
    { name: 'رنا — الزرقاء', rating: 5, text: { ar: 'الباقة وفرت علي، والتغليف كان هدية بحد ذاته.', en: 'The bundle saved me money, and the wrapping was a gift in itself.' } },
];
