import type { Localized } from '@/lib/types';

/**
 * Tayf's own words for the site frame and the home page — written for this
 * shop, in both languages. Facts (delivery fee, threshold, WhatsApp number,
 * address) come from the store API, never from here.
 */
export const tagline: Localized = {
    ar: 'متجر عطور أصلية في إربد، نوصل لكل الأردن. نختار من الدور العربية والعالمية ما نثق بأصالته، ونرتّبه لك حسب العائلة والموسم والمناسبة.',
    en: 'An authentic perfume house in Irbid, delivering across Jordan. We choose from Arabian and international houses we trust, and arrange them by family, season and occasion.',
};

export const serviceLine: Localized = {
    ar: 'متجرنا في إربد · توصيل خلال ١–٣ أيام لكل المحافظات',
    en: 'Our shop is in Irbid · delivery in 1–3 days to every governorate',
};

export const trust: Localized[] = [
    { ar: 'أصلي ١٠٠٪، من موزعين معتمدين', en: '100% authentic, from authorised distributors' },
    { ar: 'الدفع عند الاستلام', en: 'Pay on delivery' },
    { ar: 'توصيل لكل الأردن', en: 'Delivery across Jordan' },
    { ar: 'نرد على واتساب طوال اليوم', en: 'We answer on WhatsApp all day' },
];

export const whyUs: { title: Localized; text: Localized }[] = [
    {
        title: { ar: 'أصالة مضمونة', en: 'Guaranteed authentic' },
        text: { ar: 'كل عطر مختوم من المصنع ومن مصدر معتمد، ونستبدله إن لم يكن كذلك.', en: 'Every bottle is factory-sealed from an authorised source — or we replace it.' },
    },
    {
        title: { ar: 'نعرف عطورنا', en: 'We know our perfumes' },
        text: { ar: 'نوتاتها وأكورداتها وثباتها مكتوبة على كل منتج، وبنساعدك تختار على واتساب.', en: 'Notes, accords and longevity on every product, and help choosing on WhatsApp.' },
    },
    {
        title: { ar: 'توصيل سريع', en: 'Fast delivery' },
        text: { ar: 'من إربد لكل المحافظات خلال ١–٣ أيام.', en: 'From Irbid to every governorate in 1–3 days.' },
    },
    {
        title: { ar: 'مختارات لا مخزون', en: 'A selection, not a warehouse' },
        text: { ar: 'نختار ما نجربه بأنفسنا، من لطافة إلى الدور النادرة.', en: 'We stock what we have tried ourselves, from Lattafa to rarer houses.' },
    },
    {
        title: { ar: 'باقات توفّر عليك', en: 'Bundles that save' },
        text: { ar: 'اجمع عطورك المفضلة في باقة بسعر أقل، يُحسب الخصم تلقائياً.', en: 'Put favourites in a bundle for less; the saving applies by itself.' },
    },
    {
        title: { ar: 'خدمة قبل وبعد', en: 'Service before and after' },
        text: { ar: 'سؤالك قبل الطلب أو بعده يصلنا على واتساب ونرد عليه.', en: 'Questions before or after your order reach us on WhatsApp, and we answer.' },
    },
];

export const homeFaq: { q: Localized; a: Localized }[] = [
    {
        q: { ar: 'هل العطور أصلية؟', en: 'Are the perfumes authentic?' },
        a: { ar: 'نعم، كل عطر أصلي ومختوم من المصنع ومن موزع معتمد.', en: 'Yes — every perfume is authentic, factory-sealed and from an authorised distributor.' },
    },
    {
        q: { ar: 'كيف أطلب؟', en: 'How do I order?' },
        a: { ar: 'أضف العطور للسلة واملأ بياناتك، يُحفظ طلبك ونفتح لك واتساب برسالة الطلب لنؤكده ونرتب التوصيل.', en: 'Add perfumes to your bag and fill in your details; your order is saved and WhatsApp opens with it so we can confirm and arrange delivery.' },
    },
    {
        q: { ar: 'كم يستغرق التوصيل؟', en: 'How long does delivery take?' },
        a: { ar: 'من ١ إلى ٣ أيام لكل محافظات الأردن، والدفع عند الاستلام.', en: '1 to 3 days to every governorate in Jordan, paid on delivery.' },
    },
];
