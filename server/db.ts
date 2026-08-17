import {
  AuditLog,
  Drop,
  KitchenStatus,
  KitchenTicket,
  MenuItem,
  Passport,
  PassportStamp,
  PaymentRecord,
  Reservation,
  SystemStats,
} from '../src/types/index.js';

// Seed Initial Data
const SEED_DROP_ID = 'drop-tehroon-01';

let currentDrop: Drop = {
  id: SEED_DROP_ID,
  slug: 'tehroon',
  editionNumber: 1,
  title_en: 'TEHROON Residency',
  title_fa: 'اقامتگاه طهران',
  subtitle_en: 'Edition 01 • Nomadic Deli at Velenjak Courtyard',
  subtitle_fa: 'نسخه ۰۱ • دلیکاتسن سیار در حیاط آرت‌هاوس ولنجک',
  location_en: 'Velenjak Art Courtyard, Tehran',
  location_fa: 'حیاط هنر و معماری ولنجک، تهران',
  address_en: 'No. 14, Yasaman Alley, Velenjak Ave, Tehran, Iran',
  address_fa: 'تهران، خیابان ولنجک، کوچه یاسمن، پلاک ۱۴',
  date_en: 'Friday, August 28, 2026',
  date_fa: 'جمعه ۶ شهریور ۱۴۰۵',
  timeWindow_en: '13:00 – 19:00 (Fixed Collection Slots)',
  timeWindow_fa: '۱۳:۰۰ الی ۱۹:۰۰ (زمان‌بندی اختصاصی تحویل)',
  status: 'LIVE',
  totalCapacity: 60,
  allocatedAvailable: 52,
  allocatedReserved: 3,
  allocatedSold: 5,
  maxPerOrder: 4,
  isEmergencyStopped: false,
  story_en:
    'MILO lands in Tehran for a one-day culinary residency. Merging century-old Bolognese charcuterie techniques with Iranian botanical herbs, Damavand dairy, and Kerman wild nuts, baked inside 48-hour fermented Barbari-Focaccia.',
  story_fa:
    'میلو برای یک روز اقامت در تهران می‌نشیند. پیوند سنت‌های کهن سالامه‌سازی بولونیا با گیاهان دارویی البرز، لبنیات دست‌ساز دماوند و پسته وحشی کرمان، درون نان فوکاچیا-بربری تخمیر ۴۸ ساعته.',
  chefNotes_en:
    'Every portion is weighed and finished to order with cold-pressed Roudbar extra-virgin olive oil. Please collect during your confirmed window.',
  chefNotes_fa:
    'تمام ساندویچ‌ها به سفارش شما و با روغن زیتون بکر رودبار آماده می‌شوند. لطفاً در بازه انتخابی مراجعه فرمایید.',
  menuItemIds: [
    'item-01',
    'item-02',
    'item-03',
    'item-04',
    'item-05',
    'item-06',
    'item-07',
    'item-08',
  ],
};

const menuCatalog: MenuItem[] = [
  {
    id: 'item-01',
    slug: 'la-milo',
    title_en: '01 — La Milo (Hero)',
    title_fa: '۰۱ — لا میلو (ساندویچ امضا)',
    subtitle_en: 'Schiacciata • Mortadella • Stracciatella • Pistachio Cream & Crunch • Basil Oil',
    subtitle_fa: 'نان اسکیاچاتا • مورتادلا • استراچاتلا • کرم پسته و کرانچ • روغن ریحان',
    story_en:
      'The viral hero of MILO. Warm stone-baked Schiacciata piled high with delicate artisanal mortadella, hand-pulled Damavand stracciatella, velvety pistachio cream, crunchy toasted Kerman pistachios, and infused basil oil.',
    story_fa:
      'ساندویچ اسطوره‌ای و پرچمدار میلو. نان اسکیاچاتای داغ، لایه‌های حریری مورتادلا، استراچاتلای کش‌دار دست‌ساز، کرم غلیظ پسته کرمان، کرانچ پسته‌های برشته و قطره‌های معطر روغن ریحان.',
    priceToman: 490000,
    allergens: ['Gluten', 'Dairy', 'Tree Nuts (Pistachio)'],
    dietary: ['Halal', 'Craft Hero', 'Signature', 'Instagram Classic'],
    badge: '01 HERO / ساندویچ امضا',
    isAvailable: true,
    imageUrl:
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80',
    provenance: [
      {
        ingredient_en: 'Pistachio Cream & Crunch',
        ingredient_fa: 'کرم و کرانچ پسته کرمان',
        origin_en: 'Rafsanjan & Kerman Orchards',
        origin_fa: 'باغات رفسنجان و کرمان',
        notes_en: 'Single-estate early autumn green pistachio, cold stone-ground into silk cream',
        notes_fa: 'پسته سبز دست‌چین شده باغات اختصاصی، آسیاب شده بدون افزودنی روغن نباتی',
      },
      {
        ingredient_en: 'Fresh Stracciatella',
        ingredient_fa: 'استراچاتلا تازه پرچرب',
        origin_en: 'Damavand Pastoral Dairy',
        origin_fa: 'کارگاه لبنی سنتی دماوند',
        notes_en: 'Fresh jersey milk curds steeped in heavy cream and sea salt',
        notes_fa: 'تهیه شده از شیر تازه پرچرب و نمک طبیعی دریای ارومیه',
      },
      {
        ingredient_en: 'Artisanal Mortadella',
        ingredient_fa: 'مورتادلا دست‌ساز با ادویه طبیعی',
        origin_en: 'MILO Charcuterie Lab',
        origin_fa: 'کارگاه سالامه‌سازی میلو',
        notes_en: 'Whole-spiced steamed beef charcuterie with green peppercorns',
        notes_fa: 'پخت بخار آرام با دانه‌های فلفل سبز و گشنیز برشته',
      },
      {
        ingredient_en: 'Infused Basil Oil',
        ingredient_fa: 'روغن ریحان فرابکر',
        origin_en: 'Roudbar Groves',
        origin_fa: 'باغات رودبار',
        notes_en: 'Cold-pressed extra virgin olive oil steeped with fresh garden basil',
        notes_fa: 'پرس اول سرد ترکیب شده با برگ‌های تازه ریحان معطر',
      },
    ],
  },
  {
    id: 'item-02',
    slug: 'la-toscana',
    title_en: '02 — La Toscana',
    title_fa: '۰۲ — لا توسکانا',
    subtitle_en: 'Schiacciata • Prosciutto Toscano • Pecorino Cream • Artichoke • Wild Arugula',
    subtitle_fa: 'نان اسکیاچاتا • پروشوتو توسکانا • کرم پکورینو • کنگرفرنگی (آرتیشو) • روکولا',
    story_en:
      'Authentic Italian countryside soul. Delicate dry-cured Prosciutto Toscano paired with sharp savory Pecorino Romano cream, marinated roman artichoke hearts, and peppery wild arugula on crisp Schiacciata.',
    story_fa:
      'روح اصیل دشت‌های توسکانی. برش‌های ظریف پروشوتو با کرم لطیف پنیر پکورینو، مغز آرتیشوی خوابانده در روغن گیاهی و برگ‌های تازه روکولا بر روی اسکیاچاتای برشته.',
    priceToman: 520000,
    allergens: ['Gluten', 'Dairy'],
    dietary: ['Halal', 'Tuscan Classic', 'Dry-Cured'],
    badge: '02 TUSCAN / کلاسیک توسکانا',
    isAvailable: true,
    imageUrl:
      'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=800&q=80',
    provenance: [
      {
        ingredient_en: 'Prosciutto Toscano Cured Meat',
        ingredient_fa: 'پروشوتو نمک‌سود سنتی',
        origin_en: 'Alborz Mountain Curehouse',
        origin_fa: 'خشک‌خانه کوهستانی البرز',
        notes_en: 'Aged 12 months in cold mountain draft with sea salt & crushed pepper',
        notes_fa: '۱۲ ماه خوابانده شده در هوای خشک کوهستان و نمک دریا',
      },
      {
        ingredient_en: 'Pecorino Romano Cream',
        ingredient_fa: 'کرم پنیر پکورینو',
        origin_en: 'Tuscan Tradition Recipe',
        origin_fa: 'رسپی سنتی توسکانی',
        notes_en: 'Aged sheep milk cheese velveted with light cream',
        notes_fa: 'پنیر گوسفندی کهنه ذوب شده در خامه طبیعی',
      },
      {
        ingredient_en: 'Marinated Roman Artichokes',
        ingredient_fa: 'مغز آرتیشو طعم‌دار',
        origin_en: 'Mediterranean Preserve',
        origin_fa: 'فرآوری با سرکه و روغن زیتون',
        notes_en: 'Tender hearts steeped in extra-virgin olive oil and wild marjoram',
        notes_fa: 'مغز ترد کنگرفرنگی با مرزه و روغن زیتون',
      },
    ],
  },
  {
    id: 'item-03',
    slug: 'il-porchetta',
    title_en: '03 — Il Porchetta',
    title_fa: '۰۳ — ایل پورکتا',
    subtitle_en: 'Focaccia • Porchetta • Stracciatella • Rosemary • Roasted Eggplant • Salsa Verde',
    subtitle_fa: 'نان فوکاچیا • پورکتا آرام‌پز • استراچاتلا • رزماری • بادمجان کبابی • سالسا ورده',
    story_en:
      'Our powerful masculine signature. Wood-roasted herb-crusted porchetta infused with wild mountain rosemary, charred smoked eggplant, lush stracciatella, and bright parsley salsa verde inside open-crumb Focaccia.',
    story_fa:
      'ساندویچ قدرتمند و دست‌ساز میلو. گوشت آرام‌پز تنوری طعم‌دار شده با رزماری کوهی، بادمجان دودی تنوری، پنیر استراچاتلا و سس سبز سالسا ورده با سبزیجات تازه درون فوکاچیای داغ.',
    priceToman: 540000,
    allergens: ['Gluten', 'Dairy'],
    dietary: ['Halal', 'Wood-Roasted', 'House Signature'],
    badge: '03 SIGNATURE / امضای برشته',
    isAvailable: true,
    imageUrl:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
    provenance: [
      {
        ingredient_en: 'Slow-Roast Porchetta',
        ingredient_fa: 'رول پورکتا آرام‌پز',
        origin_en: 'Beechwood Fire Roaster',
        origin_fa: 'تنور هیزمی چوب راش',
        notes_en: 'Slow-roasted for 14 hours with wild mountain garlic and crushed rosemary',
        notes_fa: 'پخت ۱۴ ساعته روی حرارت ملایم با سیر وحشی و رزماری کوهی',
      },
      {
        ingredient_en: 'Charred Smoked Eggplant',
        ingredient_fa: 'بادمجان کبابی دودی',
        origin_en: 'Mazandaran Farms',
        origin_fa: 'مزارع مازندران',
        notes_en: 'Direct charcoal blistering for silky sweetness',
        notes_fa: 'کباب شده روی زغال طبیعی با بافت کرمی و شیرین',
      },
      {
        ingredient_en: 'Herb Salsa Verde',
        ingredient_fa: 'سس سبز سالسا ورده',
        origin_en: 'Botanical Herb Garden',
        origin_fa: 'باغ سبزیجات معطر',
        notes_en: 'Hand-chopped flat leaf parsley, capers, garlic, and Roudbar olive oil',
        notes_fa: 'جعفری تازه، کاپاریس، سیر کوهی و روغن زیتون فرابکر',
      },
    ],
  },
  {
    id: 'item-04',
    slug: 'il-nero',
    title_en: '04 — Il Nero',
    title_fa: '۰۴ — ایل نرو',
    subtitle_en: 'Focaccia • Salame Toscano • Pecorino Cream • Olive Tapenade • Sun-Dried Tomato',
    subtitle_fa: 'نان فوکاچیا • سالامی توسکانا • کرم پکورینو • تپناد زیتون سیاه • گوجه خشک',
    story_en:
      'Dark, rustic, and intense wine-bar feeling. Coarse-ground Salame Toscano with peppercorns, rich pecorino cream, deeply savory black olive tapenade, and sweet sun-dried tomatoes nestled in warm Focaccia.',
    story_fa:
      'حس عمیق و مجلل بارِ غذاهای کهن ایتالیا. سالامی توسکانی با فلفل سیاه دانه‌درشت، کرم نرم پکورینو، تپناد زیتون سیاه و گوجه‌های شیرین خشک‌شده در آفتاب درون فوکاچیا.',
    priceToman: 480000,
    allergens: ['Gluten', 'Dairy'],
    dietary: ['Halal', 'Rustic', 'Wine-Bar Style'],
    badge: '04 RUSTIC / روستایی و عمیق',
    isAvailable: true,
    imageUrl:
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80',
    provenance: [
      {
        ingredient_en: 'Salame Toscano Peppercorn',
        ingredient_fa: 'سالامی توسکانا فلفلی',
        origin_en: 'Aged Charcuterie Cellar',
        origin_fa: 'سردابه سالامه‌سازی سنتی',
        notes_en: 'Coarse texture studded with whole Tellicherry black peppercorns',
        notes_fa: 'بافت دست‌ساز با دانه‌های کامل فلفل سیاه تلیچری',
      },
      {
        ingredient_en: 'Black Olive Tapenade',
        ingredient_fa: 'تپناد زیتون سیاه ماری',
        origin_en: 'Tarom & Roudbar',
        origin_fa: 'طارم و رودبار',
        notes_en: 'Crushed ripe black olives, caper berries, and wild mountain thyme',
        notes_fa: 'زیتون سیاه رسیده کوبیده شده با آویشن کوهی و روغن زیتون',
      },
      {
        ingredient_en: 'Sun-Dried Sweet Plum Tomatoes',
        ingredient_fa: 'گوجه خشک آفتابی',
        origin_en: 'Varamin Summer Harvest',
        origin_fa: 'برداشت تابستان ورامین',
        notes_en: 'Naturally sun-cured with sea salt and preserved in garlic-herb oil',
        notes_fa: 'خشک شده در آفتاب طبیعی و خوابانده در روغن سبزیجات',
      },
    ],
  },
  {
    id: 'item-05',
    slug: 'la-verde',
    title_en: '05 — La Verde',
    title_fa: '۰۵ — لا ورده (وجترین)',
    subtitle_en: 'Focaccia • Grilled Zucchini • Charred Eggplant • Stracciatella • Pistachio • Basil',
    subtitle_fa: 'نان فوکاچیا • کدو گریل • بادمجان کبابی • استراچاتلا • پسته کرمان • ریحان تازه',
    story_en:
      'Vegetarian luxury where guests never feel punished. Marinated charred zucchini ribbons and smoky eggplant slices folded over creamy Damavand stracciatella, roasted pistachio crumble, and torn fresh basil on Focaccia.',
    story_fa:
      'شاهکار سبزیجات که هیچ محدودیتی در اوج طعم ندارد. کدوهای گریل شده معطر، بادمجان دودی لطیف، پنیر استراچاتلای پرخامه، خرده‌های پسته بو داده و برگ‌های ریحان تازه در فوکاچیا.',
    priceToman: 440000,
    allergens: ['Gluten', 'Dairy', 'Tree Nuts (Pistachio)'],
    dietary: ['Vegetarian', 'Garden Fresh', 'Luxury Craft'],
    badge: '05 VEGGIE / وجترین لوکس',
    isAvailable: true,
    imageUrl:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80',
    provenance: [
      {
        ingredient_en: 'Flame-Grilled Zucchini Ribbons',
        ingredient_fa: 'کدو حلوایی و سبز گریل',
        origin_en: 'Organic Hydroponic Greens',
        origin_fa: 'گلخانه‌های هیدروپونیک دماوند',
        notes_en: 'Charred over cast iron with garlic oil and sea salt',
        notes_fa: 'گریل شده روی چدن داغ با روغن سیر و نمک بلوری',
      },
      {
        ingredient_en: 'Fresh Damavand Stracciatella',
        ingredient_fa: 'استراچاتلا خامه تازه',
        origin_en: 'Damavand Pastoral Dairy',
        origin_fa: 'کارگاه لبنی سنتی دماوند',
        notes_en: 'Hand-pulled rich mozzarella strands bathed in fresh cream',
        notes_fa: 'رشته‌های پنیر موزارلا در خامه تازه پرچرب',
      },
      {
        ingredient_en: 'Toasted Kerman Pistachios',
        ingredient_fa: 'پسته برشته کرمان',
        origin_en: 'Rafsanjan Single-Estate',
        origin_fa: 'باغات رفسنجان',
        notes_en: 'Wood-fired light toast to preserve natural green hue and oils',
        notes_fa: 'تفت ملایم با عطر چوب بدون نمک افزوده صنعتی',
      },
    ],
  },
  {
    id: 'item-06',
    slug: 'linferno-milo',
    title_en: '06 — L’Inferno Milo',
    title_fa: '۰۶ — لینفرنو میلو (تند)',
    subtitle_en: 'Schiacciata • Porchetta & Salame • Spicy Nduja Crema • Roasted Peppers • Pickled Chili',
    subtitle_fa: 'نان اسکیاچاتا • پورکتا و سالامی • کرم تند ندویا • فلفل شیرین کبابی • فلفل ترشی',
    story_en:
      'Memorable fiery personality. Schiacciata layered with savory porchetta and salame, drenched in fiery Calabrian-style Nduja spicy cream, charred sweet bell peppers, and tangy pickled red chilis for an intense kick.',
    story_fa:
      'شخصیت آتشین و فراموش‌نشدنی میلو. ترکیب پورکتا و سالامی با کرم تند ادویه‌ای الهام‌گرفته از ندویا، فلفل‌های شیرین کبابی و ترشی فلفل قرمز تند روی اسکیاچاتای ترد.',
    priceToman: 530000,
    allergens: ['Gluten', 'Dairy'],
    dietary: ['Halal', 'Spicy', 'Calabrian Heat', 'Bold'],
    badge: '06 FIERY / تند و آتشین',
    isAvailable: true,
    imageUrl:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
    provenance: [
      {
        ingredient_en: 'Spicy Nduja-Style Crema',
        ingredient_fa: 'کرم تند ندویا با فلفل دودی',
        origin_en: 'Calabrian Hearth Recipe',
        origin_fa: 'دستور سنتی کالابریا',
        notes_en: 'Fermented smoked red chili cream with roasted garlic and aged pecorino',
        notes_fa: 'کرم فلفل قرمز دودی تخمیر شده با سیر و پنیر کهنه',
      },
      {
        ingredient_en: 'Charred Sweet Bell Peppers',
        ingredient_fa: 'فلفل شیرین کبابی',
        origin_en: 'Alborz Sunny Slopes',
        origin_fa: 'دامنه‌های آفتاب‌گیر البرز',
        notes_en: 'Flame-roasted sweet capsicum marinated in oregano oil',
        notes_fa: 'فلفل دلمه‌ای کباب شده روی آتش با روغن پونه کوهی',
      },
      {
        ingredient_en: 'Pickled Red Chilis',
        ingredient_fa: 'ترشی فلفل قرمز تند',
        origin_en: 'Artisanal Vinegar Cask',
        origin_fa: 'رسیده در سرکه انگور کهنه',
        notes_en: 'High-acidity quick pickle for crisp punchy heat',
        notes_fa: 'ترشی با اسیدیته بالا و تردی دندان‌گیر',
      },
    ],
  },
  {
    id: 'item-07',
    slug: 'limone-verde',
    title_en: 'Limone Verde',
    title_fa: 'لیمونه ورده (آبمیوه گیاهی)',
    subtitle_en: 'Cold-Pressed Lemon • Fresh Basil • Crisp Cucumber • Green Apple',
    subtitle_fa: 'آب لیموی سیسیلی • ریحان تازه • خیار بوته‌ای • سیب سبز ترش',
    story_en:
      'Pure Italian garden feeling. Ultra-fresh cold-pressed green apple, crisp hydrating garden cucumber, hand-crushed Genovese basil, and zesty fresh lemon juice without artificial sweeteners.',
    story_fa:
      'حس شاداب باغ‌های مدیترانه. ترکیب عصاره سرد سیب سبز ترش، خیار تازه بوته‌ای، برگ‌های له شده ریحان معطر و لیموترش سیسیلی بدون هیچ‌گونه شکر مصنوعی.',
    priceToman: 190000,
    allergens: [],
    dietary: ['Cold-Pressed', '100% Botanical', 'Non-Alcoholic', 'Vegan'],
    badge: 'BEVANDA / آبمیوه دست‌چین',
    isAvailable: true,
    imageUrl:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
    provenance: [
      {
        ingredient_en: 'Cold-Pressed Citrus & Herbs',
        ingredient_fa: 'عصاره سرد مرکبات و ریحان',
        origin_en: 'Daily Morning Press',
        origin_fa: 'پرس روزانه صبحگاهی',
        notes_en: 'Hydraulic cold pressed at 4°C to preserve live enzymes and aromatics',
        notes_fa: 'آبگیری هیدرولیک سرد برای حفظ کامل عطر ریحان و آنزیم‌های زنده',
      },
    ],
  },
  {
    id: 'item-08',
    slug: 'arancia-rossa',
    title_en: 'Arancia Rossa',
    title_fa: 'آرانچا روسا (پرتقال خونی و زنجبیل)',
    subtitle_en: 'Sicilian Blood Orange • Sweet Orange • Fresh Ginger Warmth',
    subtitle_fa: 'پرتقال خونی سیسیلی • پرتقال شیرین محلی • ریشه زنجبیل تازه',
    story_en:
      'The warmth of an Italian summer. Vibrant ruby blood orange blended with fragrant sweet oranges and a subtle, warming kick of cold-pressed raw ginger root.',
    story_fa:
      'تابستان درخشان ایتالیا. پرتقال خونی سرخ یاقوتی همراه با پرتقال شیرین تازه و تندی ملایم و مطبوع عصاره ریشه زنجبیل تازه.',
    priceToman: 195000,
    allergens: [],
    dietary: ['Cold-Pressed', 'Rich in Vitamin C', 'Non-Alcoholic', 'Vegan'],
    badge: 'BEVANDA / عصاره آفتاب',
    isAvailable: true,
    imageUrl:
      'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=800&q=80',
    provenance: [
      {
        ingredient_en: 'Ruby Blood Orange & Ginger',
        ingredient_fa: 'پرتقال خونی یاقوتی و زنجبیل',
        origin_en: 'Citrus Groves & Fresh Root',
        origin_fa: 'باغات مرکبات و ریشه زنجبیل',
        notes_en: 'Fresh squeezed daily with a cold infusion of spicy raw ginger',
        notes_fa: 'آبگیری روزانه با عصاره ملایم و گرمابخش ریشه زنجبیل',
      },
    ],
  },
];

// In-Memory Collections with Strict Indexing & Invariants
const reservations: Map<string, Reservation> = new Map();
const payments: Map<string, PaymentRecord> = new Map();
const kitchenTickets: Map<string, KitchenTicket> = new Map();
const passports: Map<string, Passport> = new Map();
const auditLogs: AuditLog[] = [];
const idempotencyStore: Set<string> = new Set();
let travelerCounter = 100;

// Seed initial historical records to demonstrate realistic live residency
const seedInitialState = () => {
  // Pre-seed 3 paid orders & 1 ready ticket
  const seedOrderId = 'ord-seed-01';
  const seedPassSlug = 'milo-teh-01-pass-alpha';
  const seedPhone = '+989121112233';

  const seedRes: Reservation = {
    id: 'res-seed-01',
    dropId: SEED_DROP_ID,
    orderNumber: 'MILO-001',
    customerName: 'Kamyar Rad',
    customerPhone: seedPhone,
    customerEmail: 'kamyar@example.ir',
    items: [
      {
        itemId: 'item-01',
        title_en: '01 — La Milo (Hero)',
        title_fa: '۰۱ — لا میلو (ساندویچ امضا)',
        quantity: 2,
        unitPriceToman: 490000,
        totalPriceToman: 980000,
      },
      {
        itemId: 'item-07',
        title_en: 'Limone Verde',
        title_fa: 'لیمونه ورده (آبمیوه گیاهی)',
        quantity: 2,
        unitPriceToman: 190000,
        totalPriceToman: 380000,
      },
    ],
    totalAmountToman: 1360000,
    status: 'PAID',
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    expiresAt: new Date(Date.now() + 3600000).toISOString(),
    idempotencyKey: 'seed-idemp-01',
    source: 'WEB',
    boardingPassSlug: seedPassSlug,
    notes: 'No ice in drinks if possible',
  };
  reservations.set(seedRes.id, seedRes);

  const seedPay: PaymentRecord = {
    id: 'pay-seed-01',
    reservationId: seedRes.id,
    dropId: SEED_DROP_ID,
    amountToman: 1340000,
    gateway: 'ZARINPAL',
    gatewayRefId: 'ZARIN-109847291',
    status: 'PAID',
    cardPanMasked: '6037-99**-****-4412',
    createdAt: new Date(Date.now() - 3500000).toISOString(),
    verifiedAt: new Date(Date.now() - 3490000).toISOString(),
    idempotencyKey: 'seed-pay-idemp-01',
  };
  payments.set(seedPay.id, seedPay);

  const seedTicket: KitchenTicket = {
    id: 'kt-seed-01',
    orderId: seedRes.id,
    orderNumber: 'MILO-001',
    dropId: SEED_DROP_ID,
    customerName: 'Kamyar Rad',
    items: seedRes.items,
    status: 'READY',
    createdAt: new Date(Date.now() - 3400000).toISOString(),
    startedAt: new Date(Date.now() - 2400000).toISOString(),
    readyAt: new Date(Date.now() - 600000).toISOString(),
    notes: 'Boarding pass ready for collection window',
  };
  kitchenTickets.set(seedTicket.id, seedTicket);

  // Seed a collected order with passport stamp
  const collectedRes: Reservation = {
    id: 'res-seed-collected',
    dropId: SEED_DROP_ID,
    orderNumber: 'MILO-002',
    customerName: 'Soraya Tehrani',
    customerPhone: '+989354445566',
    items: [
      {
        itemId: 'item-02',
        title_en: '02 — La Toscana',
        title_fa: '۰۲ — لا توسکانا',
        quantity: 3,
        unitPriceToman: 520000,
        totalPriceToman: 1560000,
      },
    ],
    totalAmountToman: 1560000,
    status: 'PAID',
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    expiresAt: new Date(Date.now() - 3600000).toISOString(),
    idempotencyKey: 'seed-idemp-02',
    source: 'WEB',
    boardingPassSlug: 'milo-teh-01-pass-soraya',
  };
  reservations.set(collectedRes.id, collectedRes);

  const collectedTicket: KitchenTicket = {
    id: 'kt-seed-collected',
    orderId: collectedRes.id,
    orderNumber: 'MILO-002',
    dropId: SEED_DROP_ID,
    customerName: 'Soraya Tehrani',
    items: collectedRes.items,
    status: 'COLLECTED',
    createdAt: new Date(Date.now() - 7100000).toISOString(),
    startedAt: new Date(Date.now() - 6500000).toISOString(),
    readyAt: new Date(Date.now() - 5000000).toISOString(),
    collectedAt: new Date(Date.now() - 4200000).toISOString(),
  };
  kitchenTickets.set(collectedTicket.id, collectedTicket);

  // Seed passport for Soraya
  const sorayaPassport: Passport = {
    id: 'pass-soraya',
    travelerNumber: 'MILO-TRV-0089',
    phone: '+989354445566',
    fullName: 'Soraya Tehrani',
    issuedAt: new Date(Date.now() - 4200000).toISOString(),
    stamps: [
      {
        id: 'stamp-01',
        passportId: 'pass-soraya',
        dropId: SEED_DROP_ID,
        orderId: collectedRes.id,
        orderNumber: 'MILO-002',
        dropTitle_en: 'TEHROON Residency',
        dropTitle_fa: 'اقامتگاه طهران',
        location_en: 'Velenjak Art Courtyard, Tehran',
        location_fa: 'حیاط هنر و معماری ولنجک، تهران',
        editionNumber: 1,
        collectedAt: new Date(Date.now() - 4200000).toISOString(),
        sandwichNames: ['Porchetta del Caspio (x3)'],
        curatorSignature: 'MILO Cucina Nomade • Chef R. Tehrani',
      },
    ],
  };
  passports.set(sorayaPassport.phone, sorayaPassport);

  // Log system initialization
  addAuditLog(
    'SYSTEM',
    'SYSTEM',
    'INIT_RESIDENCY',
    'DROP',
    SEED_DROP_ID,
    'TEHROON Residency initialized with strict invariant: capacity 60 = 52 available + 3 reserved + 5 sold.'
  );
};

// Helper: Normalize Iranian Phone Numbers to E.164 (+989...)
export const normalizeIranianPhone = (raw: string): string => {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('989') && digits.length === 12) {
    return `+${digits}`;
  }
  if (digits.startsWith('09') && digits.length === 11) {
    return `+98${digits.slice(1)}`;
  }
  if (digits.startsWith('9') && digits.length === 10) {
    return `+98${digits}`;
  }
  return raw.trim();
};

export const addAuditLog = (
  actor: string,
  role: string,
  action: string,
  resource: string,
  resourceId: string | undefined,
  details: string,
  ipAddress?: string
) => {
  const log: AuditLog = {
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    actor,
    role,
    action,
    resource,
    resourceId,
    details,
    ipAddress,
  };
  auditLogs.unshift(log);
  if (auditLogs.length > 200) auditLogs.pop();
};

// Periodic Cron: Release Expired Reservation Holds
export const checkAndExpireHolds = () => {
  const now = Date.now();
  let releasedCount = 0;

  for (const res of reservations.values()) {
    if (res.status === 'RESERVED' || res.status === 'PENDING_PAYMENT') {
      const expiry = new Date(res.expiresAt).getTime();
      if (now > expiry) {
        // Count sandwich quantity in this reservation
        const sandwichCount = res.items
          .filter((i) => i.itemId.startsWith('item-01') || i.itemId.startsWith('item-02') || i.itemId.startsWith('item-03'))
          .reduce((sum, i) => sum + i.quantity, 0) || res.items.reduce((s, i) => s + i.quantity, 0);

        res.status = 'EXPIRED';
        currentDrop.allocatedReserved = Math.max(0, currentDrop.allocatedReserved - sandwichCount);
        currentDrop.allocatedAvailable = Math.min(
          currentDrop.totalCapacity - currentDrop.allocatedSold,
          currentDrop.allocatedAvailable + sandwichCount
        );

        addAuditLog(
          'WORKER_HOLD_EXPIRER',
          'SYSTEM',
          'EXPIRE_HOLD',
          'RESERVATION',
          res.id,
          `Hold expired for ${res.customerName} (${res.orderNumber}). Released ${sandwichCount} sandwiches back to available.`
        );
        releasedCount += sandwichCount;
      }
    }
  }

  // Verify invariant
  enforceInvariant();
  return releasedCount;
};

// Invariant Enforcement Guard: capacity === available + reserved + sold
export const enforceInvariant = (): boolean => {
  const total = currentDrop.totalCapacity;
  const currentSum =
    currentDrop.allocatedAvailable + currentDrop.allocatedReserved + currentDrop.allocatedSold;

  if (currentSum !== total) {
    console.error(
      `[CRITICAL INVARIANT BREACH] Total ${total} != Available ${currentDrop.allocatedAvailable} + Reserved ${currentDrop.allocatedReserved} + Sold ${currentDrop.allocatedSold}`
    );
    // Auto-reconcile toward available
    currentDrop.allocatedAvailable = Math.max(
      0,
      total - (currentDrop.allocatedReserved + currentDrop.allocatedSold)
    );
    return false;
  }
  return true;
};

// Seed on startup
seedInitialState();

// Start internal worker ticker (runs every 10 seconds)
setInterval(() => {
  try {
    checkAndExpireHolds();
  } catch (err) {
    console.error('Error running checkAndExpireHolds:', err);
  }
}, 10000);

export const db = {
  getDrop: (): Drop => {
    enforceInvariant();
    return { ...currentDrop };
  },

  updateDropStatus: (status: Drop['status'], actor: string): Drop => {
    const prev = currentDrop.status;
    currentDrop.status = status;
    addAuditLog(
      actor,
      'OWNER',
      'UPDATE_DROP_STATUS',
      'DROP',
      currentDrop.id,
      `State transition from ${prev} to ${status}`
    );
    return { ...currentDrop };
  },

  toggleEmergencyStop: (isStopped: boolean, actor: string): Drop => {
    currentDrop.isEmergencyStopped = isStopped;
    if (isStopped) {
      currentDrop.status = 'PAUSED';
    } else if (currentDrop.status === 'PAUSED') {
      currentDrop.status = 'LIVE';
    }
    addAuditLog(
      actor,
      'OWNER',
      'EMERGENCY_STOP_TOGGLE',
      'DROP',
      currentDrop.id,
      `Emergency stop set to ${isStopped}`
    );
    return { ...currentDrop };
  },

  getMenu: (): MenuItem[] => {
    return [...menuCatalog];
  },

  getMenuItem: (id: string): MenuItem | undefined => {
    return menuCatalog.find((m) => m.id === id || m.slug === id);
  },

  // Atomic Hold Creation
  createReservationHold: (params: {
    items: Array<{ itemId: string; quantity: number }>;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    notes?: string;
    source?: 'WEB' | 'POS';
    idempotencyKey?: string;
  }): { success: boolean; reservation?: Reservation; error?: string; code?: number } => {
    const { items, customerName, customerPhone, customerEmail, notes, source = 'WEB', idempotencyKey } = params;

    // Check emergency stop and drop state
    if (currentDrop.isEmergencyStopped || currentDrop.status === 'PAUSED') {
      return { success: false, error: 'Reservations are currently paused by the operator.', code: 403 };
    }
    if (currentDrop.status === 'SOLD_OUT' || currentDrop.status === 'CLOSED') {
      return { success: false, error: 'This residency is completely sold out.', code: 410 };
    }
    if (currentDrop.status !== 'LIVE') {
      return { success: false, error: 'Drop is not currently accepting holds.', code: 400 };
    }

    // Check idempotency
    const idempKey = idempotencyKey || `idemp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    if (idempotencyStore.has(idempKey)) {
      // Find existing
      const existing = Array.from(reservations.values()).find((r) => r.idempotencyKey === idempKey);
      if (existing) return { success: true, reservation: existing };
    }

    // Validate phone
    const normalizedPhone = normalizeIranianPhone(customerPhone);
    if (!normalizedPhone || normalizedPhone.length < 10) {
      return { success: false, error: 'Valid Iranian mobile number required (+98 9...)', code: 422 };
    }

    // Calculate total requested quantity and price
    const orderItems: Reservation['items'] = [];
    let requestedSandwichCount = 0;
    let totalAmountToman = 0;

    for (const reqItem of items) {
      const catalogItem = menuCatalog.find((m) => m.id === reqItem.itemId || m.slug === reqItem.itemId);
      if (!catalogItem) {
        return { success: false, error: `Invalid item ID: ${reqItem.itemId}`, code: 400 };
      }
      if (reqItem.quantity <= 0) continue;

      const lineTotal = catalogItem.priceToman * reqItem.quantity;
      totalAmountToman += lineTotal;

      if (catalogItem.id.startsWith('item-01') || catalogItem.id.startsWith('item-02') || catalogItem.id.startsWith('item-03')) {
        requestedSandwichCount += reqItem.quantity;
      }

      orderItems.push({
        itemId: catalogItem.id,
        title_en: catalogItem.title_en,
        title_fa: catalogItem.title_fa,
        quantity: reqItem.quantity,
        unitPriceToman: catalogItem.priceToman,
        totalPriceToman: lineTotal,
      });
    }

    if (orderItems.length === 0) {
      return { success: false, error: 'No valid items selected.', code: 400 };
    }

    // Check max per order constraint
    if (requestedSandwichCount > currentDrop.maxPerOrder) {
      return {
        success: false,
        error: `Maximum ${currentDrop.maxPerOrder} sandwiches per reservation to preserve fair access.`,
        code: 422,
      };
    }

    // ATOMIC INVENTORY CHECK
    const countToReserve = requestedSandwichCount > 0 ? requestedSandwichCount : 1;
    if (currentDrop.allocatedAvailable < countToReserve) {
      return {
        success: false,
        error: `Only ${currentDrop.allocatedAvailable} places remaining in this residency.`,
        code: 409,
      };
    }

    // Shift stock atomically: available -> reserved
    currentDrop.allocatedAvailable -= countToReserve;
    currentDrop.allocatedReserved += countToReserve;
    enforceInvariant();

    // Check if drop reached sold out
    if (currentDrop.allocatedAvailable === 0) {
      currentDrop.status = 'SOLD_OUT';
    }

    const orderNumber = `MILO-${String(reservations.size + 101).padStart(3, '0')}`;
    const reservationId = `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const passSlug = `milo-teh01-${Math.random().toString(36).substring(2, 10)}`;
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minute hold

    const newReservation: Reservation = {
      id: reservationId,
      dropId: currentDrop.id,
      orderNumber,
      customerName: customerName.trim(),
      customerPhone: normalizedPhone,
      customerEmail: customerEmail?.trim(),
      items: orderItems,
      totalAmountToman,
      status: 'RESERVED',
      createdAt: new Date().toISOString(),
      expiresAt,
      idempotencyKey: idempKey,
      source,
      boardingPassSlug: passSlug,
      notes,
    };

    reservations.set(newReservation.id, newReservation);
    idempotencyStore.add(idempKey);

    addAuditLog(
      normalizedPhone,
      source === 'POS' ? 'STAFF' : 'GUEST',
      'CREATE_HOLD',
      'RESERVATION',
      newReservation.id,
      `Hold created for ${customerName} (${orderNumber}) with ${countToReserve} units reserved. Expires at ${expiresAt}`
    );

    return { success: true, reservation: newReservation };
  },

  // Settle Payment & Transition to Confirmed Order + Kitchen Ticket
  settlePayment: (params: {
    reservationId: string;
    gateway: 'ZARINPAL' | 'IDPAY' | 'POS_TERMINAL' | 'CASH';
    gatewayRefId?: string;
    cardPanMasked?: string;
    actor?: string;
    idempotencyKey?: string;
  }): { success: boolean; reservation?: Reservation; ticket?: KitchenTicket; error?: string } => {
    const { reservationId, gateway, gatewayRefId, cardPanMasked, actor = 'GATEWAY_CALLBACK', idempotencyKey } = params;

    const res = reservations.get(reservationId);
    if (!res) {
      return { success: false, error: 'Reservation not found' };
    }

    // Idempotent duplicate check: if already paid, return existing
    if (res.status === 'PAID') {
      const existingTicket = Array.from(kitchenTickets.values()).find((t) => t.orderId === res.id);
      return { success: true, reservation: res, ticket: existingTicket };
    }

    if (res.status === 'EXPIRED' || res.status === 'CANCELLED') {
      return { success: false, error: `Cannot pay for ${res.status.toLowerCase()} reservation.` };
    }

    // Shift stock atomically: reserved -> sold
    const sandwichCount = res.items
      .filter((i) => i.itemId.startsWith('item-01') || i.itemId.startsWith('item-02') || i.itemId.startsWith('item-03'))
      .reduce((sum, i) => sum + i.quantity, 0) || 1;

    currentDrop.allocatedReserved = Math.max(0, currentDrop.allocatedReserved - sandwichCount);
    currentDrop.allocatedSold += sandwichCount;
    enforceInvariant();

    res.status = 'PAID';

    // Record Payment
    const paymentRecord: PaymentRecord = {
      id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      reservationId: res.id,
      dropId: res.dropId,
      amountToman: res.totalAmountToman,
      gateway,
      gatewayRefId: gatewayRefId || `REF-${Math.floor(100000000 + Math.random() * 900000000)}`,
      status: 'PAID',
      cardPanMasked: cardPanMasked || '6037-****-****-9821',
      createdAt: new Date().toISOString(),
      verifiedAt: new Date().toISOString(),
      idempotencyKey: idempotencyKey || `pay-idemp-${Date.now()}`,
    };
    payments.set(paymentRecord.id, paymentRecord);

    // Create Kitchen Ticket (WAITING)
    const ticketId = `kt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const ticket: KitchenTicket = {
      id: ticketId,
      orderId: res.id,
      orderNumber: res.orderNumber,
      dropId: res.dropId,
      customerName: res.customerName,
      items: res.items,
      status: 'WAITING',
      createdAt: new Date().toISOString(),
      notes: res.notes,
    };
    kitchenTickets.set(ticket.id, ticket);

    addAuditLog(
      actor,
      gateway === 'POS_TERMINAL' || gateway === 'CASH' ? 'STAFF' : 'PAYMENT_GATEWAY',
      'SETTLE_PAYMENT',
      'ORDER',
      res.id,
      `Payment settled ${res.totalAmountToman.toLocaleString()} Toman via ${gateway}. Kitchen ticket ${ticket.orderNumber} placed in WAITING queue.`
    );

    return { success: true, reservation: res, ticket };
  },

  // Server-Authoritative 1-Time QR Collection & Passport Stamp Issuance
  scanAndCollectOrder: (slugOrOrderId: string, staffName: string): {
    success: boolean;
    alreadyCollected: boolean;
    reservation?: Reservation;
    ticket?: KitchenTicket;
    stamp?: PassportStamp;
    passport?: Passport;
    error?: string;
  } => {
    // Find reservation by boardingPassSlug or id or orderNumber
    const res = Array.from(reservations.values()).find(
      (r) =>
        r.boardingPassSlug === slugOrOrderId ||
        r.id === slugOrOrderId ||
        r.orderNumber.toUpperCase() === slugOrOrderId.toUpperCase()
    );

    if (!res) {
      return { success: false, alreadyCollected: false, error: 'Invalid or unknown boarding pass identifier.' };
    }

    if (res.status !== 'PAID') {
      return {
        success: false,
        alreadyCollected: false,
        error: `Reservation status is ${res.status}. Only paid orders can be collected.`,
      };
    }

    // Find Kitchen Ticket
    let ticket = Array.from(kitchenTickets.values()).find((t) => t.orderId === res.id);
    if (!ticket) {
      // Fallback create ticket
      ticket = {
        id: `kt-${Date.now()}`,
        orderId: res.id,
        orderNumber: res.orderNumber,
        dropId: res.dropId,
        customerName: res.customerName,
        items: res.items,
        status: 'READY',
        createdAt: res.createdAt,
      };
      kitchenTickets.set(ticket.id, ticket);
    }

    // Check if already collected
    if (ticket.status === 'COLLECTED') {
      const existingPassport = passports.get(res.customerPhone);
      const existingStamp = existingPassport?.stamps.find((s) => s.orderId === res.id);
      return {
        success: true,
        alreadyCollected: true,
        reservation: res,
        ticket,
        stamp: existingStamp,
        passport: existingPassport,
      };
    }

    // Update ticket to COLLECTED
    const nowIso = new Date().toISOString();
    ticket.status = 'COLLECTED';
    ticket.collectedAt = nowIso;

    // Outbox: Create / Update Passport Stamp for genuine collection
    let userPassport = passports.get(res.customerPhone);
    if (!userPassport) {
      travelerCounter++;
      userPassport = {
        id: `pass-${Date.now()}`,
        travelerNumber: `MILO-TRV-${String(travelerCounter).padStart(4, '0')}`,
        phone: res.customerPhone,
        fullName: res.customerName,
        issuedAt: nowIso,
        stamps: [],
      };
      passports.set(res.customerPhone, userPassport);
    }

    const sandwichNames = res.items.map((i) => `${i.title_en} (x${i.quantity})`);
    const newStamp: PassportStamp = {
      id: `stamp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      passportId: userPassport.id,
      dropId: currentDrop.id,
      orderId: res.id,
      orderNumber: res.orderNumber,
      dropTitle_en: currentDrop.title_en,
      dropTitle_fa: currentDrop.title_fa,
      location_en: currentDrop.location_en,
      location_fa: currentDrop.location_fa,
      editionNumber: currentDrop.editionNumber,
      collectedAt: nowIso,
      sandwichNames,
      curatorSignature: `MILO Staff Verifier • ${staffName}`,
    };

    userPassport.stamps.push(newStamp);

    addAuditLog(
      staffName,
      'STAFF',
      'COLLECT_ORDER',
      'TICKET',
      ticket.id,
      `Order ${res.orderNumber} scanned & collected by ${staffName}. Passport stamp issued to ${userPassport.travelerNumber}.`
    );

    return {
      success: true,
      alreadyCollected: false,
      reservation: res,
      ticket,
      stamp: newStamp,
      passport: userPassport,
    };
  },

  // Kitchen Status Bump (WAITING -> PREPARING -> READY -> COLLECTED)
  updateKitchenTicketStatus: (
    ticketId: string,
    status: KitchenStatus,
    staffName: string
  ): { success: boolean; ticket?: KitchenTicket; error?: string } => {
    const ticket = kitchenTickets.get(ticketId);
    if (!ticket) return { success: false, error: 'Kitchen ticket not found' };

    const prev = ticket.status;
    ticket.status = status;
    const nowIso = new Date().toISOString();

    if (status === 'PREPARING' && !ticket.startedAt) ticket.startedAt = nowIso;
    if (status === 'READY' && !ticket.readyAt) ticket.readyAt = nowIso;
    if (status === 'COLLECTED' && !ticket.collectedAt) ticket.collectedAt = nowIso;

    addAuditLog(
      staffName,
      'STAFF',
      'UPDATE_KITCHEN_STATUS',
      'KITCHEN_TICKET',
      ticket.id,
      `Ticket ${ticket.orderNumber} transitioned from ${prev} to ${status}`
    );

    return { success: true, ticket };
  },

  getKitchenTickets: (): KitchenTicket[] => {
    return Array.from(kitchenTickets.values()).sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  },

  getReservations: (): Reservation[] => {
    return Array.from(reservations.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  getReservationBySlug: (slug: string): Reservation | undefined => {
    return Array.from(reservations.values()).find(
      (r) => r.boardingPassSlug === slug || r.id === slug || r.orderNumber.toUpperCase() === slug.toUpperCase()
    );
  },

  getPassportByPhone: (phone: string): Passport | undefined => {
    const normalized = normalizeIranianPhone(phone);
    return passports.get(normalized) || passports.get(phone);
  },

  getAuditLogs: (): AuditLog[] => {
    return [...auditLogs];
  },

  getStats: (): SystemStats => {
    const invariantValid = enforceInvariant();
    const paidOrders = Array.from(reservations.values()).filter((r) => r.status === 'PAID');
    const totalRevenueToman = paidOrders.reduce((sum, r) => sum + r.totalAmountToman, 0);

    const tickets = Array.from(kitchenTickets.values());
    const waitingKitchen = tickets.filter((t) => t.status === 'WAITING').length;
    const preparingKitchen = tickets.filter((t) => t.status === 'PREPARING').length;
    const readyKitchen = tickets.filter((t) => t.status === 'READY').length;
    const collectedKitchen = tickets.filter((t) => t.status === 'COLLECTED').length;

    const stampsIssued = Array.from(passports.values()).reduce((sum, p) => sum + p.stamps.length, 0);

    return {
      dropStatus: currentDrop.status,
      totalCapacity: currentDrop.totalCapacity,
      available: currentDrop.allocatedAvailable,
      reserved: currentDrop.allocatedReserved,
      sold: currentDrop.allocatedSold,
      invariantValid,
      totalRevenueToman,
      waitingKitchen,
      preparingKitchen,
      readyKitchen,
      collectedKitchen,
      stampsIssued,
    };
  },

  // Reset or Run Simulation Stress Test
  runConcurrencyDrill: (attempts: number = 300): {
    totalAttempts: number;
    successfulHolds: number;
    rejectedDueToCapacity: number;
    finalCapacity: number;
    finalAvailable: number;
    finalReserved: number;
    finalSold: number;
    invariantHolds: boolean;
  } => {
    let successful = 0;
    let rejected = 0;

    for (let i = 0; i < attempts; i++) {
      const phone = `+98912${String(1000000 + i).slice(0, 7)}`;
      const res = db.createReservationHold({
        items: [{ itemId: 'item-01', quantity: 1 }],
        customerName: `Test Rehearsal User ${i + 1}`,
        customerPhone: phone,
        source: 'WEB',
      });

      if (res.success) {
        successful++;
      } else {
        rejected++;
      }
    }

    const invariantHolds = enforceInvariant();

    addAuditLog(
      'DRILL_RUNNER',
      'OWNER',
      'RUN_CONCURRENCY_DRILL',
      'SYSTEM',
      'DRILL',
      `Drill finished: ${attempts} concurrent attempts -> ${successful} successful holds, ${rejected} safely rejected. Invariant valid: ${invariantHolds}`
    );

    return {
      totalAttempts: attempts,
      successfulHolds: successful,
      rejectedDueToCapacity: rejected,
      finalCapacity: currentDrop.totalCapacity,
      finalAvailable: currentDrop.allocatedAvailable,
      finalReserved: currentDrop.allocatedReserved,
      finalSold: currentDrop.allocatedSold,
      invariantHolds,
    };
  },
};
