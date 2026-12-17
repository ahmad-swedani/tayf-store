import type { Localized } from '@/lib/types';

/** The occasion hubs under /shop, each with a line and a short guide. */
export const occasions: { value: string; title: Localized; line: Localized; guide: Localized }[] = [
    {
        value: 'evening',
        title: { ar: 'عطور السهرة', en: 'Evening perfumes' },
        line: { ar: 'حضور دافئ يبقى بعد مغادرتك.', en: 'A warm presence that stays after you leave.' },
        guide: {
            ar: 'للسهرات نختار العطور الأكثف: عنبر وعود وفانيلا وتوابل، بفوحان أقوى وثبات طويل. رشتان على الرقبة والملابس تكفيان.',
            en: 'For evenings we choose richer perfumes — amber, oud, vanilla and spice — with more sillage and lasting power. Two sprays on the neck and clothes are enough.',
        },
    },
    {
        value: 'office',
        title: { ar: 'عطور الدوام', en: 'Office perfumes' },
        line: { ar: 'نظيفة وهادئة لا تزعج من حولك.', en: 'Clean and calm, never in the way.' },
        guide: {
            ar: 'في المكتب الأفضل عطر منعش أو مسكي بفوحان متوسط، يُشم عن قرب ولا يملأ الغرفة.',
            en: 'At the office a fresh or musky perfume with moderate sillage works best — noticed up close, never filling the room.',
        },
    },
    {
        value: 'wedding',
        title: { ar: 'عطور الأعراس', en: 'Wedding perfumes' },
        line: { ar: 'عطور لافتة للمناسبات الكبيرة.', en: 'Statement perfumes for the big occasions.' },
        guide: {
            ar: 'للأعراس اختر عطراً له بصمة: زهري فاخر أو شرقي غني، يدوم الليلة كلها.',
            en: 'For weddings pick a perfume with a signature — a lush floral or a rich oriental that lasts the whole night.',
        },
    },
    {
        value: 'daily',
        title: { ar: 'عطور يومية', en: 'Everyday perfumes' },
        line: { ar: 'سهلة ومريحة، تناسب كل وقت.', en: 'Easy and comfortable, right any time.' },
        guide: {
            ar: 'العطر اليومي خفيف ومتعدد الاستخدام، يناسب الجامعة والعمل والمشاوير.',
            en: 'An everyday perfume is light and versatile — for university, work and errands.',
        },
    },
    {
        value: 'gifts',
        title: { ar: 'هدايا العطور', en: 'Perfume gifts' },
        line: { ar: 'مختارات تصلح هدية، والتغليف علينا.', en: 'Picks that make a gift — the wrapping is on us.' },
        guide: {
            ar: 'عند الإهداء اختر عطراً محبوباً على نطاق واسع، واكتب في ملاحظات الطلب أنه هدية لنغلفه مجاناً.',
            en: 'When gifting, choose a widely loved perfume, and note in your order that it is a gift — we wrap it free.',
        },
    },
];
