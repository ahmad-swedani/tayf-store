import type { Localized } from '@/lib/types';

/**
 * The shop's standing pages, in both languages. Facts come from the store
 * through placeholders — {deliveryFee}, {freeOver}, {whatsapp}, {address},
 * {hours} — so a change in the POS settings changes these pages too; a
 * sentence whose fact is not set is left out.
 */
export interface PageSection {
    heading: Localized;
    paragraphs: Localized[];
}
export interface StaticPage {
    title: Localized;
    intro: Localized;
    sections: PageSection[];
}
export interface FaqSection {
    title: Localized;
    items: { q: Localized; a: Localized }[];
}

const l = (ar: string, en: string): Localized => ({ ar, en });
const qa = (qAr: string, qEn: string, aAr: string, aEn: string) => ({ q: l(qAr, qEn), a: l(aAr, aEn) });

export const faq: FaqSection[] = [
    {
        title: l('الطلب', 'Ordering'),
        items: [
            qa(
                'كيف أطلب؟',
                'How do I order?',
                'أضف العطور إلى السلة واكتب اسمك ورقمك وعنوانك، ثم اضغط «اطلب عبر واتساب». يُحفظ طلبك عندنا وتفتح محادثة واتساب فيها تفاصيله لنؤكده معك.',
                'Add perfumes to your bag, enter your name, number and address, then tap «Order on WhatsApp». Your order is saved with us and a WhatsApp chat opens with its details so we can confirm it with you.',
            ),
            qa(
                'هل أحتاج إلى حساب؟',
                'Do I need an account?',
                'لا. تطلب برقم هاتفك فقط، ونتذكر بياناتك على جهازك للطلب القادم.',
                'No. You order with your phone number only, and we remember your details on your device for next time.',
            ),
            qa(
                'هل يمكنني تعديل طلبي بعد إرساله؟',
                'Can I change my order after sending it?',
                'نعم، راسلنا على واتساب {whatsapp} قبل خروج الطلب للتوصيل ونعدّله لك.',
                'Yes, message us on WhatsApp at {whatsapp} before the order leaves for delivery and we will change it.',
            ),
        ],
    },
    {
        title: l('التوصيل والدفع', 'Delivery and payment'),
        items: [
            qa(
                'كم رسوم التوصيل؟',
                'How much is delivery?',
                'التوصيل {deliveryFee} لكل المحافظات. التوصيل مجاني للطلبات من {freeOver}.',
                'Delivery is {deliveryFee} to every governorate. Delivery is free on orders from {freeOver}.',
            ),
            qa(
                'متى يصل طلبي؟',
                'When will my order arrive?',
                'داخل إربد غالباً في نفس اليوم أو اليوم التالي، وباقي المحافظات خلال ١ إلى ٣ أيام عمل.',
                'Within Irbid usually the same or next day, and other governorates within one to three working days.',
            ),
            qa(
                'كيف أدفع؟',
                'How do I pay?',
                'نقداً عند الاستلام، أو بتحويل CliQ إن كان متاحاً عند إتمام الطلب.',
                'Cash on delivery, or a CliQ transfer when it is offered at checkout.',
            ),
        ],
    },
    {
        title: l('العطور', 'Our perfumes'),
        items: [
            qa(
                'هل عطوركم أصلية؟',
                'Are your perfumes authentic?',
                'نعم، كل عطر مختوم من المصنع ومن موزع معتمد. وإن ثبت غير ذلك نستبدله أو نعيد ثمنه.',
                'Yes, every bottle is factory-sealed from an authorised distributor. If it ever proves otherwise we replace it or refund it.',
            ),
            qa(
                'ما معنى «مستوحى من»؟',
                'What does «inspired by» mean?',
                'بعض عطورنا بدائل من دور عربية لعطور عالمية معروفة. نكتب العطر الأصلي الذي استوحيت منه لتعرف طابعها قبل الشراء.',
                'Some of our perfumes are alternatives by Arabian houses to well-known designer perfumes. We name the original so you know their character before buying.',
            ),
            qa(
                'لا أعرف ماذا أختار، هل تساعدونني؟',
                'I don’t know what to choose — can you help?',
                'جرّب اختبار العطر في الموقع، أو راسلنا على واتساب وأخبرنا بعطر أحببته من قبل ونقترح عليك.',
                'Try the scent quiz on the site, or message us on WhatsApp with a perfume you have loved and we will suggest some.',
            ),
        ],
    },
];

export const staticPages: Record<'about' | 'shipping-returns' | 'privacy' | 'terms', StaticPage> = {
    about: {
        title: l('من نحن', 'About Tayf'),
        intro: l(
            'طيف متجر عطور في إربد. بدأنا من حب بسيط للعطر ومن سؤال كنا نسمعه كل يوم: «شو بتنصحني؟».',
            'Tayf is a perfume shop in Irbid. We began with a simple love of perfume and a question we heard every day: «What do you recommend?».',
        ),
        sections: [
            {
                heading: l('ما نؤمن به', 'What we believe'),
                paragraphs: [
                    l(
                        'العطر الجيد لا يجب أن يكون بعيد المنال. نختار من الدور العربية والعالمية ما جرّبناه بأنفسنا، ونكتب عن كل عطر ما يهمك فعلاً: نوتاته وثباته ولمن يناسب.',
                        'A good perfume should not be out of reach. We choose from Arabian and international houses what we have tried ourselves, and write what actually matters about each one: its notes, its lasting power and who it suits.',
                    ),
                    l(
                        'اسمنا «طيف» لأن كل عطر لون من ألوان الطيف: لكل شخص لونه، ونحن نساعدك تجده.',
                        'Our name means «spectrum», because every perfume is one of its colours: everyone has their own, and we help you find yours.',
                    ),
                ],
            },
            {
                heading: l('زورونا', 'Visit us'),
                paragraphs: [l('متجرنا في {address}.', 'Our shop is at {address}.'), l('أوقات الدوام: {hours}', 'Opening hours: {hours}')],
            },
        ],
    },
    'shipping-returns': {
        title: l('الشحن والإرجاع', 'Shipping and returns'),
        intro: l('نوصل لكل محافظات الأردن من متجرنا في إربد.', 'We deliver to every governorate in Jordan from our shop in Irbid.'),
        sections: [
            {
                heading: l('التوصيل', 'Delivery'),
                paragraphs: [
                    l('رسوم التوصيل {deliveryFee}. التوصيل مجاني للطلبات من {freeOver}.', 'Delivery costs {deliveryFee}. Delivery is free on orders from {freeOver}.'),
                    l(
                        'داخل إربد يصل الطلب غالباً في نفس اليوم أو اليوم التالي، وباقي المحافظات خلال ١ إلى ٣ أيام عمل. نتصل بك أو نراسلك قبل الوصول.',
                        'Within Irbid orders usually arrive the same or next day, and other governorates within one to three working days. We call or message you before arriving.',
                    ),
                ],
            },
            {
                heading: l('الإرجاع والاستبدال', 'Returns and exchanges'),
                paragraphs: [
                    l(
                        'يمكنك إرجاع العطر أو استبداله خلال ٣ أيام من الاستلام إذا كان مغلقاً بغلافه الأصلي ولم يُستخدم.',
                        'You can return or exchange a perfume within three days of delivery if it is sealed in its original wrapping and unused.',
                    ),
                    l(
                        'إذا وصلك العطر مكسوراً أو مختلفاً عما طلبت، صوّره وراسلنا على واتساب {whatsapp} ونستبدله على حسابنا.',
                        'If a perfume arrives broken or different from what you ordered, photograph it and message us on WhatsApp at {whatsapp} and we replace it at our cost.',
                    ),
                    l('العطور المفتوحة والعينات لا تُرجع حفاظاً على سلامة الجميع.', 'Opened perfumes and samples cannot be returned, for everyone’s safety.'),
                ],
            },
        ],
    },
    privacy: {
        title: l('سياسة الخصوصية', 'Privacy policy'),
        intro: l('نجمع أقل ما نحتاجه لنوصل طلبك، ولا نبيعه لأحد.', 'We collect the least we need to deliver your order, and we sell it to no one.'),
        sections: [
            {
                heading: l('ما نجمعه', 'What we collect'),
                paragraphs: [
                    l(
                        'عند الطلب: اسمك ورقم هاتفك وعنوان التوصيل وما طلبته. نحفظها لنوصل الطلب ونتواصل معك بشأنه.',
                        'When you order: your name, phone number, delivery address and what you ordered. We keep them to deliver the order and contact you about it.',
                    ),
                    l(
                        'على جهازك نحفظ سلتك ومفضلتك وبياناتك لتسهيل الطلب القادم، ويمكنك مسحها من إعدادات المتصفح.',
                        'On your device we keep your bag, your wishlist and your details to make the next order easier; you can clear them in your browser settings.',
                    ),
                ],
            },
            {
                heading: l('ما لا نفعله', 'What we don’t do'),
                paragraphs: [
                    l(
                        'لا نبيع بياناتك ولا نشاركها إلا مع من يوصل طلبك. ولا نرسل لك عروضاً على واتساب إلا إذا اشتركت في نادي طيف.',
                        'We never sell your data or share it beyond whoever delivers your order. And we send no WhatsApp offers unless you join the Tayf club.',
                    ),
                ],
            },
            {
                heading: l('حقوقك', 'Your rights'),
                paragraphs: [l('لطلب حذف بياناتك راسلنا على واتساب {whatsapp}.', 'To have your data deleted, message us on WhatsApp at {whatsapp}.')],
            },
        ],
    },
    terms: {
        title: l('الشروط والأحكام', 'Terms and conditions'),
        intro: l('باستخدامك الموقع والطلب منه فإنك توافق على هذه الشروط.', 'By using the site and ordering from it you agree to these terms.'),
        sections: [
            {
                heading: l('الأسعار والطلبات', 'Prices and orders'),
                paragraphs: [
                    l(
                        'الأسعار بالدينار الأردني وتشمل الضريبة. يُثبت السعر عند إرسال الطلب، ونؤكد التوفر معك على واتساب قبل التوصيل.',
                        'Prices are in Jordanian dinars and include tax. The price is fixed when you send the order, and we confirm availability with you on WhatsApp before delivery.',
                    ),
                    l(
                        'قد نلغي طلباً إذا نفدت الكمية أو كان في السعر خطأ واضح، ونبلغك بذلك فوراً.',
                        'We may cancel an order if stock runs out or a price is clearly wrong, and we tell you straight away.',
                    ),
                ],
            },
            {
                heading: l('العروض والباقات', 'Offers and bundles'),
                paragraphs: [
                    l(
                        'تُطبّق الباقات تلقائياً في السلة على العطور المشمولة بها، ولا تُجمع باقتان على نفس العطر.',
                        'Bundles apply automatically in the bag to the perfumes they include, and two bundles never apply to the same perfume.',
                    ),
                ],
            },
            {
                heading: l('الإرجاع', 'Returns'),
                paragraphs: [l('يخضع الإرجاع والاستبدال لسياسة الشحن والإرجاع المنشورة في الموقع.', 'Returns and exchanges follow the shipping and returns policy published on the site.')],
            },
        ],
    },
};
