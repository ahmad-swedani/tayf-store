import type { Localized } from '@/lib/types';

/**
 * Tayf's journal: short guides that answer what shoppers ask at the counter.
 * Prices never appear in the text — the product strip under each article
 * comes from the store with today's prices.
 */
export type Block = { kind: 'heading'; text: Localized } | { kind: 'paragraph'; text: Localized } | { kind: 'list'; items: Localized[] };

export interface Article {
    slug: string;
    title: Localized;
    excerpt: Localized;
    minutes: number;
    body: Block[];
    /** The product list's params for the strip under the article. */
    products?: string;
}

const h = (ar: string, en: string): Block => ({ kind: 'heading', text: { ar, en } });
const p = (ar: string, en: string): Block => ({ kind: 'paragraph', text: { ar, en } });
const ul = (...items: [string, string][]): Block => ({ kind: 'list', items: items.map(([ar, en]) => ({ ar, en })) });

export const articles: Article[] = [
    {
        slug: 'choosing-a-concentration',
        title: { ar: 'بارفان أم تواليت؟ كيف تختار التركيز المناسب', en: 'Parfum or toilette? Choosing the right concentration' },
        excerpt: {
            ar: 'الفرق بين EDP وEDT والإكستريه ليس في الاسم فقط: هو كم يدوم العطر وكم يفوح ومتى تلبسه.',
            en: 'EDP, EDT and extrait differ in more than name: how long the perfume lasts, how far it carries and when to wear it.',
        },
        minutes: 4,
        products: 'concentration=edp,extrait,parfum&inStock=true',
        body: [
            p(
                'التركيز هو نسبة الزيوت العطرية في الزجاجة. كلما ارتفعت النسبة دام العطر أطول على البشرة، وغالباً صار أعمق وأهدأ في افتتاحيته.',
                'Concentration is the share of perfume oil in the bottle. The higher it is, the longer the scent lasts on skin, and usually the deeper and calmer its opening.',
            ),
            h('التركيزات من الأخف إلى الأقوى', 'From lightest to strongest'),
            ul(
                ['أو دو كولونيا (EDC): خفيفة ومنعشة، تدوم ساعتين تقريباً.', 'Eau de Cologne (EDC): light and fresh, around two hours.'],
                ['أو دو تواليت (EDT): مناسبة للنهار والدوام، تدوم ٣ إلى ٥ ساعات.', 'Eau de Toilette (EDT): made for daytime and the office, three to five hours.'],
                ['أو دو بارفان (EDP): الخيار الأكثر توازناً، تدوم ٦ إلى ٨ ساعات.', 'Eau de Parfum (EDP): the most balanced choice, six to eight hours.'],
                ['بارفان وإكستريه: الأغنى والأثبت، تكفي منها رشة أو رشتان.', 'Parfum and extrait: the richest and longest-lasting — one or two sprays are enough.'],
            ),
            h('أيهما يناسبك؟', 'Which one suits you?'),
            p(
                'إذا كنت تعمل في مكان مغلق أو تحب أن يبقى عطرك قريباً منك فاختر التواليت. للسهرات والمناسبات والشتاء البارد، البارفان والإكستريه يعطيانك حضوراً أطول بعدد رشات أقل.',
                'If you work indoors or like your scent to stay close, choose a toilette. For evenings, occasions and cold winters, parfum and extrait give a longer presence with fewer sprays.',
            ),
            p(
                'تذكّر أن نفس العطر قد يختلف بين تركيزين: نسخة البارفان ليست مجرد نسخة أقوى، بل أحياناً تركيبة معدّلة بنوتات أدفأ.',
                'Remember that the same perfume can differ between two concentrations: the parfum is not just a stronger version, sometimes it is a reworked formula with warmer notes.',
            ),
        ],
    },
    {
        slug: 'scent-families',
        title: { ar: 'دليل العائلات العطرية', en: 'A guide to the scent families' },
        excerpt: {
            ar: 'شرقي، خشبي، زهري، منعش… اعرف عائلتك المفضلة وستجد عطرك التالي بسهولة.',
            en: 'Oriental, woody, floral, fresh… know the family you love and your next perfume gets easy to find.',
        },
        minutes: 5,
        products: 'family=oriental,woody,floral,fresh&inStock=true',
        body: [
            p(
                'العائلة العطرية هي الطابع العام للعطر. معظم من يحب عطراً من عائلة ما سيحب غيره من نفس العائلة، لذلك هي أسرع طريق للاختيار.',
                'A scent family is a perfume’s overall character. Most people who love one perfume from a family will love others from it, which makes it the quickest way to choose.',
            ),
            h('العائلات الأساسية', 'The main families'),
            ul(
                ['الشرقي والعنبري: دافئ وغني، فيه فانيلا وراتنجات وتوابل.', 'Oriental and amber: warm and rich, with vanilla, resins and spice.'],
                ['الخشبي: صندل وأرز وفيتيفر، هادئ وأنيق.', 'Woody: sandalwood, cedar and vetiver — calm and elegant.'],
                ['الزهري: ورد وياسمين وزنبق، من الناعم إلى الفاخر.', 'Floral: rose, jasmine and lily, from soft to opulent.'],
                ['المنعش والحمضي والمائي: برغموت وليمون ونسمات بحرية، للنهار والصيف.', 'Fresh, citrus and aquatic: bergamot, lemon and sea air, for daytime and summer.'],
                ['العود: العائلة الأقرب لذوقنا في المنطقة، عميق ودخاني وثابت.', 'Oud: the family closest to our region’s taste — deep, smoky and long-lasting.'],
                ['الحلو (جورماند): فانيلا وكراميل وقهوة.', 'Gourmand: vanilla, caramel and coffee.'],
            ),
            h('كيف تعرف عائلتك؟', 'How to find your family'),
            p(
                'فكّر في عطرين أحببتهما من قبل وابحث عنهما في المتجر: ستجد العائلة مكتوبة في صفحة كل عطر. صفِّ المنتجات بها ثم جرّب ما يقاربها.',
                'Think of two perfumes you have loved and look them up in the shop: each product page names its family. Filter by it, then try what sits nearby.',
            ),
        ],
    },
    {
        slug: 'layering',
        title: { ar: 'فن دمج العطور', en: 'The art of layering perfumes' },
        excerpt: {
            ar: 'عطران معاً قد يصنعان رائحة لا يملكها أحد غيرك. هذه قواعد بسيطة لتبدأ.',
            en: 'Two perfumes together can make a scent nobody else wears. A few simple rules to start.',
        },
        minutes: 4,
        products: 'family=musky,amber,oud&inStock=true',
        body: [
            p(
                'الدمج عادة قديمة في منطقتنا: دهن عود تحت عطر فرنسي، أو مسك أبيض فوق عنبر. الفكرة أن يكمل كل عطر الآخر لا أن يغطيه.',
                'Layering is an old habit in our region: oud oil under a French perfume, or white musk over amber. The idea is for each scent to complete the other, not cover it.',
            ),
            h('قواعد سهلة', 'Easy rules'),
            ul(
                ['ابدأ بالأثقل ثم الأخف: العود أو العنبر أولاً، ثم الزهري أو المنعش.', 'Start heavy, finish light: oud or amber first, then a floral or fresh scent.'],
                ['اختر عطراً بسيطاً كقاعدة، مثل المسك أو الفانيلا.', 'Pick a simple base, such as musk or vanilla.'],
                ['لا تدمج عطرين قويين جداً معاً، سيتصارعان.', 'Do not layer two very strong perfumes; they will fight.'],
                ['جرّب على المعصم أولاً وانتظر ربع ساعة قبل الحكم.', 'Test on the wrist first and wait fifteen minutes before judging.'],
            ),
            h('تركيبات نحبها', 'Combinations we love'),
            p(
                'مسك أبيض مع ورد يعطيك نظافة ناعمة. عود مع فانيلا يهدّئ دخانية العود. وعنبر مع حمضيات يجعل العطر الشتوي صالحاً لنهار مشمس.',
                'White musk with rose gives a soft cleanliness. Oud with vanilla calms the oud’s smoke. And amber with citrus makes a winter scent work on a sunny day.',
            ),
        ],
    },
    {
        slug: 'winter-vs-summer',
        title: { ar: 'عطر الشتاء وعطر الصيف', en: 'Perfume for winter, perfume for summer' },
        excerpt: {
            ar: 'الحرارة تغيّر طريقة فوحان العطر. لماذا يختنق العود في آب ويختفي الليمون في كانون؟',
            en: 'Heat changes how a perfume carries. Why oud chokes in August and lemon vanishes in January.',
        },
        minutes: 3,
        products: 'season=winter,summer&inStock=true',
        body: [
            p(
                'الحرارة ترفع العطر عن البشرة بسرعة. لذلك العطور الثقيلة تصبح خانقة في الصيف، والعطور الخفيفة تتبخر قبل أن تلاحظها في الشتاء.',
                'Heat lifts a perfume off the skin fast. That is why heavy perfumes turn suffocating in summer, and light ones evaporate before you notice them in winter.',
            ),
            h('في الصيف', 'In summer'),
            ul(
                ['حمضيات ونسمات بحرية وأعشاب خضراء.', 'Citrus, sea air and green herbs.'],
                ['تواليت بدل بارفان، ورشات أقل.', 'A toilette rather than a parfum, and fewer sprays.'],
                ['رشة على الملابس تدوم أكثر من البشرة المتعرقة.', 'A spray on clothing outlasts sweating skin.'],
            ),
            h('في الشتاء', 'In winter'),
            ul(
                ['عود وعنبر وفانيلا وتوابل دافئة.', 'Oud, amber, vanilla and warm spice.'],
                ['البارفان والإكستريه يظهران أجمل ما فيهما في البرد.', 'Parfum and extrait show their best in the cold.'],
                ['رشة على الوشاح تعطيك رائحة طوال اليوم.', 'A spray on your scarf scents the whole day.'],
            ),
            p(
                'الربيع والخريف وقت الزهري والخشبي: ما بين الخفة والدفء، ويناسبان معظم المناسبات.',
                'Spring and autumn belong to florals and woods: between light and warm, and right for most occasions.',
            ),
        ],
    },
    {
        slug: 'make-it-last',
        title: { ar: 'كيف تجعل عطرك يدوم أطول', en: 'How to make your perfume last longer' },
        excerpt: {
            ar: 'قبل أن تقول إن العطر "ما بيثبت": جرّب هذه العادات الصغيرة.',
            en: 'Before you decide a perfume "doesn’t last", try these small habits.',
        },
        minutes: 3,
        products: 'family=oud,amber,woody&inStock=true',
        body: [
            p(
                'ثبات العطر يتأثر بالبشرة والطقس وطريقة الرش بقدر ما يتأثر بالعطر نفسه. بعض العادات البسيطة تضاعف عمره.',
                'How long a perfume lasts depends on skin, weather and how you apply it as much as on the perfume itself. A few simple habits double its life.',
            ),
            h('عادات تصنع الفرق', 'Habits that make the difference'),
            ul(
                ['رشّه بعد الاستحمام على بشرة مرطبة: البشرة الجافة تمتص العطر بسرعة.', 'Apply after a shower on moisturised skin: dry skin drinks perfume fast.'],
                ['استهدف نقاط النبض: الرقبة وخلف الأذنين وداخل المعصم.', 'Aim for pulse points: the neck, behind the ears and the inner wrist.'],
                ['لا تفرك معصميك ببعضهما، الفرك يكسر النوتات العليا.', 'Do not rub your wrists together; rubbing breaks the top notes.'],
                ['رشة على الملابس أو الشعر تدوم أطول من البشرة.', 'A spray on clothes or hair lasts longer than on skin.'],
                ['احفظ الزجاجة بعيداً عن الشمس والحمام: الحرارة والرطوبة تفسدانه.', 'Keep the bottle away from sunlight and the bathroom: heat and damp spoil it.'],
            ),
            p(
                'وإذا اعتدت عطرك وصرت لا تشمه، فهذا لا يعني أنه اختفى: أنفك تعوّد عليه، ومن حولك ما زالوا يشمونه.',
                'And if you stop smelling your perfume, it has not gone: your nose has grown used to it, and the people around you still notice it.',
            ),
        ],
    },
    {
        slug: 'reading-a-notes-pyramid',
        title: { ar: 'كيف تقرأ هرم النوتات', en: 'How to read a notes pyramid' },
        excerpt: {
            ar: 'العليا والقلب والقاعدة: لماذا يتغير عطرك خلال اليوم، وما الذي يبقى منه في المساء.',
            en: 'Top, heart and base: why your perfume changes through the day, and what is left of it by evening.',
        },
        minutes: 4,
        products: 'inStock=true&sort=newest',
        body: [
            p(
                'في صفحة كل عطر عندنا تجد نوتاته مقسمة إلى ثلاث طبقات. هذه الطبقات لا تظهر معاً، بل واحدة تلو الأخرى مع تبخر العطر.',
                'Every product page in our shop splits a perfume’s notes into three layers. They do not appear together but one after another as the perfume evaporates.',
            ),
            h('الطبقات الثلاث', 'The three layers'),
            ul(
                ['النوتات العليا: أول ما تشمه، تدوم ربع ساعة تقريباً — غالباً حمضيات وتوابل خفيفة.', 'Top notes: the first thing you smell, about fifteen minutes — often citrus and light spice.'],
                ['نوتات القلب: شخصية العطر الحقيقية لساعات — زهور وفواكه وتوابل.', 'Heart notes: the perfume’s real character for hours — flowers, fruit and spice.'],
                ['نوتات القاعدة: ما يبقى في المساء وعلى الملابس — عود وعنبر ومسك وأخشاب.', 'Base notes: what stays by evening and on your clothes — oud, amber, musk and woods.'],
            ),
            h('ماذا يعني لك هذا؟', 'What it means for you'),
            p(
                'لا تحكم على عطر من أول رشة. جرّبه على بشرتك وانتظر نصف ساعة: القلب والقاعدة هما ما ستعيش معه طوال اليوم. وإذا أحببت نوتة معينة، ابحث عنها في المتجر لتجد كل العطور التي تحملها.',
                'Never judge a perfume by its first spray. Try it on skin and wait half an hour: the heart and base are what you will live with all day. And if you love a note, search the shop for it to find every perfume that carries it.',
            ),
        ],
    },
];
