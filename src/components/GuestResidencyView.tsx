import React, { useState } from 'react';
import { useMilo } from '../context/MiloContext.js';
import {
  MapPin,
  Calendar,
  Clock,
  Sparkles,
  Info,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export const GuestResidencyView: React.FC = () => {
  const {
    language,
    t,
    drop,
    menu,
    setSelectedItemForProvenance,
    createHold,
    setIsPaymentModalOpen,
    setActiveSurface,
  } = useMilo();

  const isFa = language === 'fa';

  // Selected item in reservation form
  const [selectedItemId, setSelectedItemId] = useState<string>('item-01');
  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('Sara Moradi');
  const [customerPhone, setCustomerPhone] = useState<string>('09121234567');
  const [notes, setNotes] = useState<string>('');
  const [consentAccepted, setConsentAccepted] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [orderError, setOrderError] = useState<string>('');

  // Toast feedback state
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState<boolean>(false);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3600);
  };

  const handleSelectFromCard = (itemId: string) => {
    setSelectedItemId(itemId);
    const elem = document.querySelector('#reservation-section');
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    triggerToast(
      isFa
        ? 'آیتم به فرم رزرو اضافه شد — لطفاً مشخصات خود را تکمیل فرمایید.'
        : 'Item selected — complete your details below to hold your portion.'
    );
  };

  const currentSelectedItem = menu.find((m) => m.id === selectedItemId) || menu[0];
  const totalPriceToman = currentSelectedItem
    ? currentSelectedItem.priceToman * selectedQty
    : 0;

  const handleReservationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError('');

    if (!consentAccepted) {
      setOrderError(
        isFa
          ? 'لطفاً موافقت خود را با شرایط زمان تحویل تایید فرمایید.'
          : 'Please confirm agreement with the collection window.'
      );
      return;
    }

    if (!currentSelectedItem) {
      setOrderError(isFa ? 'لطفاً یک آیتم را انتخاب کنید.' : 'Please select an item.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await createHold({
        items: [{ itemId: currentSelectedItem.id, quantity: selectedQty }],
        customerName,
        customerPhone,
        notes: notes || undefined,
        source: 'WEB',
      });

      if (!res.success) {
        setOrderError(res.error || 'Failed to create reservation');
        setIsSubmitting(false);
        return;
      }

      setIsSubmitting(false);
      triggerToast(
        isFa
          ? 'سهمیه شما به مدت ۱۰ دقیقه قفل شد. در حال انتقال به درگاه پرداخت...'
          : 'Portion held atomically for 10 minutes. Opening secure payment gateway...'
      );
      setIsPaymentModalOpen(true);
    } catch (err: any) {
      setOrderError(err.message || 'An error occurred');
      setIsSubmitting(false);
    }
  };

  const isSoldOut = drop?.status === 'SOLD_OUT' || (drop && drop.allocatedAvailable <= 0);
  const isPaused = drop?.status === 'PAUSED' || drop?.isEmergencyStopped;

  return (
    <div className="w-full relative">
      {/* Toast Notification Container */}
      <div id="toast" className={showToast ? 'show' : ''}>
        {toastMessage}
      </div>

      {/* ─── HERO SECTION (Split: Copy + CSS Geometric Garden Art) ─── */}
      <section className="hero border-b border-[var(--line)] grid grid-cols-1 lg:grid-cols-2 min-h-[580px] lg:min-h-[640px]">
        {/* Left: Hero Copy */}
        <div className="hero-copy p-8 sm:p-14 lg:p-20 flex flex-col justify-center items-start bg-[var(--paper)]">
          <div className="eyebrow text-[var(--rust)] mb-5">
            {isFa ? 'نسخه ۰۱ — اقامتگاه طهران' : 'EDITION 01 — TEHRAN RESIDENCY'}
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-medium tracking-tight text-[var(--ink)] leading-[0.94] m-0">
            {isFa ? (
              <>
                اغذیه‌فروشی سیار ایتالیایی، <br />
                <em className="text-[var(--rust)] italic font-medium">فقط برای دو روز.</em>
              </>
            ) : (
              <>
                A nomadic Italian deli, <br />
                <em className="text-[var(--rust)] italic font-medium">for two days only.</em>
              </>
            )}
          </h1>

          <p className="intro text-base text-[var(--ink)]/80 leading-relaxed max-w-sm my-7">
            {isFa
              ? 'میلو با ۱۰۰ عدد ساندویچ دست‌ساز با نان فوکاچیای داغ، نوشیدنی‌های دست‌افشان و پاسپورت اختصاصی سفر به تهران می‌آید.'
              : 'MILO lands in Tehran with 100 hand-crafted sandwiches, cold-pressed drinks, and an archival passport for every traveler.'}
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
            <a
              href="#reservation-section"
              className="milo-button milo-button-dark"
            >
              <span>{isFa ? 'رزرو سهمیه رویداد' : 'Reserve a portion'}</span>
              <span className="text-lg">&darr;</span>
            </a>

            <button
              onClick={() => setActiveSurface('passport')}
              className="milo-button border border-[var(--line)] bg-transparent text-[var(--ink)] hover:bg-[#ded4b9]"
            >
              <span>{isFa ? 'دفترچه خاطرات سفر' : 'Travel Journal'}</span>
              <span className="text-lg">&rarr;</span>
            </button>
          </div>
        </div>

        {/* Right: Pure CSS Mediterranean / Tehran Garden Art */}
        <div className="hero-art-box relative border-t lg:border-t-0 lg:border-l border-[var(--line)] min-h-[380px] sm:min-h-[460px]">
          <div className="sun" />
          <div className="arch" />
          <div className="leaf leaf-a" />
          <div className="leaf leaf-b" />
          <div className="leaf leaf-c" />
          <div className="table-base" />
          <div className="plate-disc">
            <span />
          </div>
          <div className="tomato tomato-a" />
          <div className="tomato tomato-b" />
          <div className="art-caption">
            {isFa ? 'باغ زمستانی، طهران' : "Il giardino d'inverno, Tehran"}
          </div>
        </div>
      </section>

      {/* ─── MARQUEE TICKER ─── */}
      <div className="marquee-ribbon overflow-hidden border-b border-[var(--line)] select-none">
        <div className="animate-marquee flex items-center">
          <span className="flex items-center gap-6 px-4">
            EDITION 01 <i>●</i> 100 PORTIONS <i>●</i> TEHRAN RESIDENCY <i>●</i> FRIDAY 12:00 <i>●</i> BY RESERVATION ONLY <i>●</i> ZERO-OVERSELL GUARANTEE <i>●</i> FRESH FOCACCIA BAKED HOURLY <i>●</i>
          </span>
          <span className="flex items-center gap-6 px-4">
            EDITION 01 <i>●</i> 100 PORTIONS <i>●</i> TEHRAN RESIDENCY <i>●</i> FRIDAY 12:00 <i>●</i> BY RESERVATION ONLY <i>●</i> ZERO-OVERSELL GUARANTEE <i>●</i> FRESH FOCACCIA BAKED HOURLY <i>●</i>
          </span>
        </div>
      </div>

      {/* ─── SECTION 01: THE RESIDENCY ─── */}
      <section className="section residency py-16 sm:py-24 px-6 sm:px-12 lg:px-20 border-b border-[var(--line)] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <div className="section-meta flex gap-6 text-[var(--rust)] font-mono-code text-xs mb-4">
            <span>01 / RESIDENCY</span>
            <span>TEHRAN 2026</span>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--olive)] text-[var(--cream)] rounded text-xs font-mono-code mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#e9a645]" />
            <span>{drop?.allocatedAvailable ?? 52} {t.spots_remaining}</span>
          </div>
        </div>

        <div className="lg:col-span-8 max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[var(--ink)] leading-[1.05] m-0">
            {isFa ? (
              <>
                یک آشپزخانه موقت، <br />
                <em className="text-[var(--rust)] italic">یک اثر ماندگار.</em>
              </>
            ) : (
              <>
                A temporary kitchen, <br />
                <em className="text-[var(--rust)] italic">a permanent record.</em>
              </>
            )}
          </h2>

          <p className="text-base sm:text-lg text-[var(--ink)]/80 leading-relaxed my-7 font-light">
            {isFa
              ? 'میلو یک رویداد غذایی گذرا است که با همکاری نانوایان سنتی و سرآشپزان مقیم در تهران برگزار می‌شود. هر سهمیه به طور قطعی در سامانه رزرو شده و نان فوکاچیا در همان ساعت تحویل پخته می‌شود.'
              : 'MILO operates as a sequence of brief culinary residencies. For each edition, we bake a strictly capped number of portions, source local terroirs, and record every visitor in our archival travel ledger.'}
          </p>

          <dl className="border-t border-[var(--line)] divide-y divide-[var(--line)] text-sm">
            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
              <dt className="min-w-[130px] font-mono-code text-xs text-[var(--rust)] uppercase">
                {isFa ? 'مکان رویداد' : 'Location'}
              </dt>
              <dd className="m-0 text-[var(--ink)] font-medium">
                {isFa ? drop?.location_fa : drop?.location_en}
              </dd>
            </div>

            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
              <dt className="min-w-[130px] font-mono-code text-xs text-[var(--rust)] uppercase">
                {isFa ? 'تاریخ رویداد' : 'Date'}
              </dt>
              <dd className="m-0 text-[var(--ink)] font-medium">
                {isFa ? drop?.date_fa : drop?.date_en}
              </dd>
            </div>

            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
              <dt className="min-w-[130px] font-mono-code text-xs text-[var(--rust)] uppercase">
                {isFa ? 'بازه تحویل' : 'Pick-up'}
              </dt>
              <dd className="m-0 text-[var(--ink)] font-medium">
                {isFa ? drop?.timeWindow_fa : drop?.timeWindow_en}
              </dd>
            </div>

            <div className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-8">
              <dt className="min-w-[130px] font-mono-code text-xs text-[var(--rust)] uppercase">
                {isFa ? 'ظرفیت کل' : 'Capacity'}
              </dt>
              <dd className="m-0 text-[var(--ink)] font-medium">
                100 Portions Total (Strict No-Oversell Invariant)
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* ─── SECTION 02: THE MENU & THE 6 PANINI STRUCTURE ─── */}
      <section className="section menu bg-[var(--cream)] py-16 sm:py-24 px-6 sm:px-12 lg:px-20 border-b border-[var(--line)]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="section-meta text-[var(--rust)] font-mono-code text-xs mb-3">
              02 / THE LUXURY COLLECTION
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[var(--ink)] m-0">
              {isFa ? (
                <>
                  کلکسیون ۶ ساندویچ میلو، <br />
                  <em className="text-[var(--rust)] italic font-medium">به همراه ۲ نوشیدنی اصیل.</em>
                </>
              ) : (
                <>
                  The 6 Panini Structure, <br />
                  <em className="text-[var(--rust)] italic font-medium">& 2 Botanical Juices.</em>
                </>
              )}
            </h2>
          </div>
          <p className="text-sm text-[var(--ink)]/80 max-w-sm leading-relaxed font-light">
            {isFa
              ? 'معماری بر پایه تکرار هدفمند مواد اولیه دست‌ساز: نان اسکیاچاتا و فوکاچیا، ۵ نوع کالباس سنتی، کرم‌های اختصاصی پسته و استراچاتلا و سبزیجات تازه.'
              : 'Built like a luxury collection with thoughtful repetition of core artisanal ingredients. High repetition creates operational mastery and unmistakable brand identity.'}
          </p>
        </div>

        {/* 6 Panini + 2 Juices Grid (2x4 on Desktop, 1 on Mobile) */}
        <div className="menu-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
          {menu.map((item, idx) => {
            const isRustCard = item.slug === 'la-milo' || item.slug === 'linferno-milo';
            const isOliveCard = item.slug === 'la-toscana' || item.slug === 'la-verde';
            const isInkCard = item.slug === 'il-nero';
            const isPaperCard = item.slug === 'il-porchetta' || item.slug === 'limone-verde' || item.slug === 'arancia-rossa';

            let cardBg = 'bg-[var(--rust)] text-[#fff2d9]';
            let btnBg = 'bg-[#fff2d9] text-[var(--rust)] hover:bg-white';
            let artClass = 'art-la-milo';

            if (item.slug === 'la-milo') {
              cardBg = 'bg-[var(--rust)] text-[#fff2d9]';
              btnBg = 'bg-[#fff2d9] text-[var(--rust)] hover:bg-white';
              artClass = 'art-la-milo';
            } else if (item.slug === 'la-toscana') {
              cardBg = 'bg-[var(--olive)] text-[#fbf5e9]';
              btnBg = 'bg-[#fbf5e9] text-[var(--olive)] hover:bg-white';
              artClass = 'art-la-toscana';
            } else if (item.slug === 'il-porchetta') {
              cardBg = 'bg-[#ded4b9] text-[var(--ink)] border border-[var(--line)]';
              btnBg = 'bg-[var(--ink)] text-[var(--cream)] hover:bg-[var(--olive)]';
              artClass = 'art-il-porchetta';
            } else if (item.slug === 'il-nero') {
              cardBg = 'bg-[var(--ink)] text-[var(--cream)] border border-[var(--line)]';
              btnBg = 'bg-[var(--gold)] text-[var(--ink)] hover:bg-[#caa866]';
              artClass = 'art-il-nero';
            } else if (item.slug === 'la-verde') {
              cardBg = 'bg-[#4e6044] text-[#fbf5e9]';
              btnBg = 'bg-[#fbf5e9] text-[#4e6044] hover:bg-white';
              artClass = 'art-la-verde';
            } else if (item.slug === 'linferno-milo') {
              cardBg = 'bg-[#9f3e27] text-[#fff2d9]';
              btnBg = 'bg-[#ffd88a] text-[#782613] hover:bg-white';
              artClass = 'art-linferno';
            } else if (item.slug === 'limone-verde') {
              cardBg = 'bg-[#e4dec9] text-[var(--ink)] border border-[var(--line)]';
              btnBg = 'bg-[var(--ink)] text-[var(--cream)] hover:bg-[var(--olive)]';
              artClass = 'art-limone';
            } else if (item.slug === 'arancia-rossa') {
              cardBg = 'bg-[#e6cbb4] text-[var(--ink)] border border-[var(--line)]';
              btnBg = 'bg-[var(--ink)] text-[var(--cream)] hover:bg-[var(--olive)]';
              artClass = 'art-arancia';
            }

            return (
              <div
                key={item.id}
                className={`menu-card ${cardBg} p-6 flex flex-col justify-between min-h-[460px] shadow-sm relative`}
              >
                <div>
                  <div className="flex justify-between items-start font-mono-code text-xs mb-2">
                    <span className="count">0{idx + 1}</span>
                    <span className="uppercase text-[10px] tracking-widest bg-black/15 px-2 py-0.5 rounded">
                      {item.badge || (isFa ? 'دست‌ساز' : 'Artisanal')}
                    </span>
                  </div>

                  {/* Pure CSS Painting-Style Illustration */}
                  <div className={`food-art ${artClass}`} />

                  <h3 className="font-display text-2xl font-medium tracking-tight m-0">
                    {isFa ? item.title_fa : item.title_en}
                  </h3>
                  
                  <p className="text-[11px] font-mono-code opacity-75 mt-1 tracking-wide">
                    {isFa ? item.subtitle_fa : item.subtitle_en}
                  </p>

                  <p className="text-xs opacity-90 my-3 leading-relaxed">
                    {isFa ? item.story_fa : item.story_en}
                  </p>
                </div>

                <div className="pt-4 border-t border-current/20 flex items-center justify-between font-mono-code text-xs mt-4">
                  <button
                    onClick={() => setSelectedItemForProvenance(item)}
                    className="text-[11px] underline underline-offset-4 opacity-80 hover:opacity-100 flex items-center gap-1 cursor-pointer"
                  >
                    <Info className="w-3 h-3" />
                    <span>{t.view_provenance}</span>
                  </button>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-sm">
                      {item.priceToman.toLocaleString()} {t.toman}
                    </span>
                    <button
                      onClick={() => handleSelectFromCard(item.id)}
                      className={`${btnBg} px-3 py-1 font-sans font-medium text-xs rounded transition-colors cursor-pointer`}
                    >
                      {isFa ? 'انتخاب' : 'Reserve &rarr;'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ─── THE CORE MILO INGREDIENT LIBRARY EXPLORER ─── */}
        <div className="mt-16 pt-12 border-t border-[var(--line)]">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="font-mono-code text-xs text-[var(--rust)] tracking-widest uppercase block mb-2">
              THE MILO OPERATIONAL PHILOSOPHY
            </span>
            <h3 className="font-display text-2xl sm:text-3xl text-[var(--ink)] m-0">
              {isFa ? 'سیستم معماری مواد اولیه میلو' : 'Core MILO Ingredient Library'}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--ink)]/75 mt-3 leading-relaxed font-light">
              {isFa
                ? 'تکرار اصولی مواد اولیه باکیفیت راز ثبات طعم، سرعت در سرو و تمایز برند میلو است. مشابه برترین ساندویچ‌فروشی‌های فلورانس، ما تنوع را از ترکیب‌های هنرمندانه همین ارکان خلق می‌کنیم.'
                : 'Intelligent repetition of elite ingredients is what makes operations seamless and brand identity iconic. Like Florence’s greatest panini institutions, our variety stems from harmonious recombinations.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono-code">
            {/* 1. Bread Matrix */}
            <div className="p-5 bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between">
              <div>
                <div className="text-[var(--rust)] font-bold mb-2 flex items-center justify-between">
                  <span>01 / BREAD</span>
                  <span className="text-[10px] bg-[var(--rust)]/10 px-1.5 py-0.5 rounded">BAKED HOURLY</span>
                </div>
                <h4 className="font-display text-base text-[var(--ink)] font-semibold mb-2">
                  {isFa ? 'نان‌های روزانه' : 'Daily Breads'}
                </h4>
                <ul className="space-y-1.5 text-[var(--ink)]/80">
                  <li className="flex items-baseline gap-1.5">
                    <span className="text-[var(--rust)]">•</span>
                    <span><strong>Schiacciata:</strong> {isFa ? 'ترد و حبابی، سنگ‌پز' : 'Crisp, bubbly, stone-baked'}</span>
                  </li>
                  <li className="flex items-baseline gap-1.5">
                    <span className="text-[var(--rust)]">•</span>
                    <span><strong>Focaccia:</strong> {isFa ? 'هوادهی شده، روغن زیتون' : 'Open-crumb, olive oil kissed'}</span>
                  </li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--line)] text-[10px] text-[var(--ink)]/60">
                {isFa ? 'تخمیر ۴۸ ساعته خمیرترش طبیعی' : '48-hour natural wild sourdough'}
              </div>
            </div>

            {/* 2. Meat Matrix */}
            <div className="p-5 bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between">
              <div>
                <div className="text-[var(--olive)] font-bold mb-2 flex items-center justify-between">
                  <span>02 / MEATS</span>
                  <span className="text-[10px] bg-[var(--olive)]/10 px-1.5 py-0.5 rounded">5 MAXIMUM</span>
                </div>
                <h4 className="font-display text-base text-[var(--ink)] font-semibold mb-2">
                  {isFa ? 'کالباس و کباب‌های دست‌ساز' : 'Cured & Roasted Meats'}
                </h4>
                <ul className="space-y-1 text-[11px] text-[var(--ink)]/80">
                  <li>• <strong>Mortadella:</strong> {isFa ? 'قهرمان محبوب با پسته' : 'Viral hero with pistachio'}</li>
                  <li>• <strong>Prosciutto Toscano:</strong> {isFa ? 'کلاسیک ایتالیایی' : 'Elegant classic cure'}</li>
                  <li>• <strong>Porchetta:</strong> {isFa ? 'امضای هیزمی آرام‌پز' : 'Wood-roasted herb signature'}</li>
                  <li>• <strong>Salame Toscano:</strong> {isFa ? 'بافت روستایی فلفلی' : 'Rustic peppercorn'}</li>
                  <li>• <strong>Bresaola:</strong> {isFa ? 'گوشت لطیف کم‌چرب' : 'Light premium reserve'}</li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--line)] text-[10px] text-[var(--ink)]/60">
                {isFa ? 'تهیه شده در کارگاه اختصاصی میلو' : 'Cured in cold mountain microclimate'}
              </div>
            </div>

            {/* 3. Creams System */}
            <div className="p-5 bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between">
              <div>
                <div className="text-[var(--gold)] font-bold mb-2 flex items-center justify-between">
                  <span>03 / CREAMS</span>
                  <span className="text-[10px] bg-[var(--gold)]/10 px-1.5 py-0.5 rounded">MILO SIGNATURE</span>
                </div>
                <h4 className="font-display text-base text-[var(--ink)] font-semibold mb-2">
                  {isFa ? 'کرم‌ها و پنیرهای غنی' : 'Cheese & Cream System'}
                </h4>
                <ul className="space-y-1 text-[11px] text-[var(--ink)]/80">
                  <li>• <strong>Stracciatella:</strong> {isFa ? 'خامه دست‌ساز دماوند' : 'Luxury fresh curd cream'}</li>
                  <li>• <strong>Pecorino Cream:</strong> {isFa ? 'کرم پنیر گوسفندی توسکانا' : 'Savory Tuscan sheep cheese'}</li>
                  <li>• <strong>Pistachio Cream:</strong> {isFa ? 'امضای بصری و طعم میلو' : 'Cold-milled Kerman pistachio'}</li>
                  <li>• <strong>Truffle Cream:</strong> {isFa ? 'کرم دنبلان کوهی اعلا' : 'Subtle earth truffle reserve'}</li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--line)] text-[10px] text-[var(--ink)]/60">
                {isFa ? 'مغز پسته خالص کرمان و خامه تازه دماوند' : 'No vegetable oil fillers or additives'}
              </div>
            </div>

            {/* 4. Fresh Elements */}
            <div className="p-5 bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between">
              <div>
                <div className="text-[var(--ink)] font-bold mb-2 flex items-center justify-between">
                  <span>04 / BOTANICALS</span>
                  <span className="text-[10px] bg-[var(--ink)]/10 px-1.5 py-0.5 rounded">FARM FRESH</span>
                </div>
                <h4 className="font-display text-base text-[var(--ink)] font-semibold mb-2">
                  {isFa ? 'سبزیجات و طعم‌های تازه' : 'Fresh Vegetables & Pickles'}
                </h4>
                <ul className="space-y-1 text-[11px] text-[var(--ink)]/80">
                  <li>• <strong>Herbs:</strong> Genovese Basil & Wild Arugula</li>
                  <li>• <strong>Vegetables:</strong> Charred Eggplant & Zucchini</li>
                  <li>• <strong>Preserves:</strong> Artichokes & Sun-Dried Tomatoes</li>
                  <li>• <strong>Pickles:</strong> Pickled Red Chilis & Salsa Verde</li>
                </ul>
              </div>
              <div className="mt-4 pt-3 border-t border-[var(--line)] text-[10px] text-[var(--ink)]/60">
                {isFa ? 'روغن زیتون فرابکر رودبار و سرکه خانگی' : 'Steeped in Roudbar cold-pressed EVOO'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 03: THE RESERVATION (Dark High-Contrast Invariant Surface) ─── */}
      <section
        id="reservation-section"
        className="section reservation bg-[var(--ink)] text-[var(--cream)] py-16 sm:py-24 px-6 sm:px-12 lg:px-20 border-b border-[var(--line)] grid grid-cols-1 lg:grid-cols-12 gap-10"
      >
        <div className="lg:col-span-7 reservation-card max-w-xl">
          <div className="section-meta text-[var(--gold)] font-mono-code text-xs mb-3">
            03 / RESERVATION
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[var(--cream)] m-0">
            {isFa ? (
              <>
                سهمیه خود را <br />
                <em className="text-[var(--rust)] italic font-medium">تضمین کنید.</em>
              </>
            ) : (
              <>
                Hold your portion, <br />
                <em className="text-[var(--rust)] italic font-medium">before the drop closes.</em>
              </>
            )}
          </h2>

          <p className="text-sm text-[var(--cream)]/80 my-5 leading-relaxed font-light">
            {isFa
              ? 'پس از تکمیل فرم، سهمیه شما بلافاصله در سامانه قفل شده و به درگاه پرداخت شاپرک جهت صدور بلیت دیجیتال منتقل می‌شوید.'
              : 'Every order locks an atomic inventory hold for 10 minutes. Upon settlement, your Boarding Pass and Archival Visa Stamp are minted immediately.'}
          </p>

          {orderError && (
            <div className="mb-4 p-3 rounded bg-red-950/80 border border-red-800 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{orderError}</span>
            </div>
          )}

          <form onSubmit={handleReservationSubmit} className="space-y-4 text-xs font-mono-code">
            <div>
              <label className="block text-[var(--cream)]/70 uppercase tracking-wider mb-1">
                {isFa ? 'نام و نام خانوادگی' : 'Full Name'} *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                placeholder="Sara Moradi"
                className="w-full bg-transparent border-0 border-b border-[var(--cream)]/40 text-[var(--cream)] py-2 text-sm focus:outline-none focus:border-[var(--rust)] font-body"
              />
            </div>

            <div>
              <label className="block text-[var(--cream)]/70 uppercase tracking-wider mb-1">
                {isFa ? 'شماره موبایل (جهت پیامک بلیت)' : 'Mobile Phone (for Boarding Pass SMS)'} *
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
                placeholder="09121234567"
                className="w-full bg-transparent border-0 border-b border-[var(--cream)]/40 text-[var(--cream)] py-2 text-sm focus:outline-none focus:border-[var(--rust)] font-mono-code"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[var(--cream)]/70 uppercase tracking-wider mb-1">
                  {isFa ? 'انتخاب آیتم' : 'Selected Item'}
                </label>
                <select
                  id="item"
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full bg-[var(--ink)] border-0 border-b border-[var(--cream)]/40 text-[var(--cream)] py-2 text-xs focus:outline-none focus:border-[var(--rust)] font-body"
                >
                  {menu.map((m) => (
                    <option key={m.id} value={m.id} className="text-black bg-stone-100">
                      {isFa ? m.title_fa : m.title_en} — {m.priceToman.toLocaleString()} {t.toman}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[var(--cream)]/70 uppercase tracking-wider mb-1">
                  {isFa ? 'تعداد' : 'Quantity (Max 4)'}
                </label>
                <select
                  value={selectedQty}
                  onChange={(e) => setSelectedQty(Number(e.target.value))}
                  className="w-full bg-[var(--ink)] border-0 border-b border-[var(--cream)]/40 text-[var(--cream)] py-2 text-xs focus:outline-none focus:border-[var(--rust)] font-mono-code"
                >
                  <option value={1} className="text-black bg-stone-100">1 Portion</option>
                  <option value={2} className="text-black bg-stone-100">2 Portions</option>
                  <option value={3} className="text-black bg-stone-100">3 Portions</option>
                  <option value={4} className="text-black bg-stone-100">4 Portions</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[var(--cream)]/70 uppercase tracking-wider mb-1">
                {isFa ? 'یادداشت‌های اختصاصی تحویل' : 'Dietary / Preparation Notes'}
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={isFa ? 'مثال: بدون فلفل، روغن زیتون بیشتر' : 'e.g. Extra virgin olive oil drizzle'}
                className="w-full bg-transparent border-0 border-b border-[var(--cream)]/40 text-[var(--cream)] py-2 text-xs focus:outline-none focus:border-[var(--rust)] font-body"
              />
            </div>

            {/* Total and Fair Access Notice */}
            <div className="pt-2 flex items-baseline justify-between">
              <span className="text-xs text-[var(--cream)]/70 uppercase tracking-wider">
                {t.total_amount}:
              </span>
              <span className="font-display text-2xl font-bold text-[var(--gold)]">
                {totalPriceToman.toLocaleString()} {t.toman}
              </span>
            </div>

            <div className="consent flex items-start gap-2.5 pt-2">
              <input
                type="checkbox"
                id="consent-check"
                checked={consentAccepted}
                onChange={(e) => setConsentAccepted(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[var(--rust)] cursor-pointer"
              />
              <label htmlFor="consent-check" className="text-[11px] text-[var(--cream)]/70 leading-tight cursor-pointer">
                {isFa
                  ? 'متعهد می‌شوم در بازه زمانی تعیین‌شده جهت دریافت سفارش تازه در محل اقامتگاه حاضر شوم.'
                  : 'I understand portions are freshly baked for the allocated time window and capacity is limited.'}
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isSoldOut || isPaused}
              className="milo-button milo-button-light w-full mt-4 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>
                {isSoldOut
                  ? t.sold_out_btn
                  : isPaused
                  ? t.paused_btn
                  : isSubmitting
                  ? (isFa ? 'در حال رزرو...' : 'Locking Atomic Hold...')
                  : (isFa ? 'رزرو و پرداخت اینترنتی' : 'Reserve & Settle via Gateway')}
              </span>
              <span>&rarr;</span>
            </button>

            <div className="form-note text-[10px] text-[var(--cream)]/50 tracking-wider text-center pt-2">
              ZERO-OVERSELL ATOMIC LOCK • 10-MINUTE RESERVATION WINDOW
            </div>
          </form>
        </div>

        {/* Right: Boarding Pass Teaser */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="pass-tease border border-[var(--cream)]/30 bg-[#162016] p-6 rounded-none flex flex-col justify-between min-h-[380px] font-mono-code text-xs text-[var(--cream)]">
            <div className="flex justify-between items-center text-[10px] tracking-widest text-[var(--gold)]">
              <span>MILO BOARDING PASS</span>
              <span>TEHROON 2026</span>
            </div>

            <div className="passport-mark text-center my-4">
              <span className="font-display text-7xl font-bold text-[var(--gold)]">M</span>
              <div className="font-display italic text-sm text-[var(--cream)]/80 mt-1">
                Edition 01 — Resident Traveler
              </div>
            </div>

            <div className="border-t border-dashed border-[var(--cream)]/20 pt-4 space-y-2 text-[11px]">
              <div className="flex justify-between">
                <span className="text-[var(--cream)]/60">PORTION:</span>
                <span className="font-bold text-[var(--cream)]">{currentSelectedItem?.title_en || 'Mortadella'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--cream)]/60">QUANTITY:</span>
                <span className="font-bold text-[var(--gold)]">{selectedQty} Portions</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--cream)]/60">STATUS:</span>
                <span className="text-emerald-400">PENDING SETTLEMENT</span>
              </div>
            </div>

            <div className="text-[10px] text-center text-[var(--cream)]/50 tracking-widest mt-3">
              QR TOKEN ISSUED DIRECTLY UPON SETTLEMENT
            </div>
          </div>
        </div>
      </section>

      {/* ─── SECTION 04: THE PASSPORT ─── */}
      <section className="section passport py-16 sm:py-24 px-6 sm:px-12 lg:px-20 border-b border-[var(--line)] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <div className="section-meta text-[var(--rust)] font-mono-code text-xs mb-3">
            04 / THE PASSPORT
          </div>
          <div className="font-mono-code text-xs text-[var(--ink)]/70 uppercase tracking-widest">
            PHYSICAL KEEPSAKE
          </div>
        </div>

        <div className="lg:col-span-8 max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[var(--ink)] m-0">
            {isFa ? (
              <>
                هر میهمان، <br />
                <em className="text-[var(--rust)] italic">یک پاسپورت اختصاصی.</em>
              </>
            ) : (
              <>
                Every guest receives <br />
                <em className="text-[var(--rust)] italic">a physical passport.</em>
              </>
            )}
          </h2>

          <p className="text-base sm:text-lg text-[var(--ink)]/80 leading-relaxed my-7 font-light">
            {isFa
              ? 'پاسپورت میلو یک دفترچه نفیس با جلد پارچه‌ای است که در زمان تحویل حضوری ساندویچ، مهر ویزای اقامتگاه طهران بر روی آن درج می‌گردد.'
              : 'A physical linen-bound travel journal stamped at each residency edition. Collect limited visa stamps, log terroir tasting notes, and maintain your permanent place in the MILO culinary archive.'}
          </p>

          <button
            onClick={() => setActiveSurface('passport')}
            className="text-link text-[var(--rust)] border-b border-[var(--rust)] font-mono-code text-xs uppercase tracking-widest pb-1 hover:text-[var(--ink)] hover:border-[var(--ink)] transition-colors cursor-pointer"
          >
            {isFa ? 'مشاهده دفترچه و مهرهای ویزا &larr;' : 'Open Travel Journal & Passport &rarr;'}
          </button>
        </div>
      </section>
    </div>
  );
};
