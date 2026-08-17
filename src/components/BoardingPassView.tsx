import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useMilo } from '../context/MiloContext.js';
import {
  QrCode,
  MapPin,
  Clock,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Search,
  BookOpen,
  RefreshCw,
  ChefHat,
  Cloud,
  Upload,
} from 'lucide-react';

export const BoardingPassView: React.FC = () => {
  const {
    language,
    t,
    activeReservation,
    activeBoardingPassSlug,
    loadBoardingPass,
    setActiveSurface,
    drop,
    googleUser,
    googleToken,
    signInWithGoogle,
  } = useMilo();

  const [searchQuery, setSearchQuery] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [ticketStatus, setTicketStatus] = useState<string>('WAITING');
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [driveSuccess, setDriveSuccess] = useState('');

  const isFa = language === 'fa';

  // Load slug on mount or change
  useEffect(() => {
    if (activeBoardingPassSlug) {
      loadBoardingPass(activeBoardingPassSlug).then((res) => {
        if (res.ticket) {
          setTicketStatus(res.ticket.status);
        }
      });
    } else {
      // Load seed demo pass if none active
      loadBoardingPass('milo-teh-01-pass-alpha').then((res) => {
        if (res.ticket) {
          setTicketStatus(res.ticket.status);
        }
      });
    }
  }, [activeBoardingPassSlug]);

  // Generate QR Code image
  useEffect(() => {
    if (activeReservation) {
      const payload = JSON.stringify({
        orderNumber: activeReservation.orderNumber,
        slug: activeReservation.boardingPassSlug,
        customerName: activeReservation.customerName,
        dropId: activeReservation.dropId,
      });

      QRCode.toDataURL(payload, {
        width: 260,
        margin: 2,
        color: {
          dark: '#1d281d',
          light: '#f8f3e9',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('QR code generation failed:', err));
    }
  }, [activeReservation]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setSearchError('');

    const res = await loadBoardingPass(searchQuery.trim());
    setIsLoading(false);

    if (!res.success) {
      setSearchError(isFa ? 'کارت ورود با این مشخصات یافت نشد.' : 'No boarding pass found matching your query.');
    } else if (res.ticket) {
      setTicketStatus(res.ticket.status);
    }
  };

  const getKitchenStatusBadge = (status: string) => {
    switch (status) {
      case 'PREPARING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono-code bg-[#d6c58a] text-[var(--ink)] border border-[var(--ink)]">
            <ChefHat className="w-3.5 h-3.5 animate-bounce" />
            {t.status_preparing}
          </span>
        );
      case 'READY':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono-code bg-[var(--olive)] text-[var(--cream)] border border-[var(--ink)] animate-pulse">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#e9a645]" />
            {t.status_ready}
          </span>
        );
      case 'COLLECTED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono-code bg-[#ded4b9] text-[var(--ink)] border border-[var(--ink)]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--rust)]" />
            {t.status_collected}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono-code bg-[var(--cream)] text-[var(--ink)] border border-[var(--line)]">
            <Clock className="w-3.5 h-3.5 text-[var(--rust)]" />
            {t.status_waiting}
          </span>
        );
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-10 px-4 sm:px-6">
      {/* Lookup Bar */}
      <div className="bg-[var(--cream)] border border-[var(--line)] p-4 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono-code">
        <div className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-[var(--rust)]" />
          <span className="text-xs font-semibold text-[var(--ink)]">
            {isFa ? 'بازیابی بلیت ورود با شماره سفارش یا اسلاگ' : 'Lookup Existing Boarding Pass'}
          </span>
        </div>

        <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="e.g. MILO-001 or slug"
            className="px-3 py-1.5 bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--ink)] font-mono-code focus:outline-none focus:border-[var(--rust)] w-full sm:w-52"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-3 py-1.5 bg-[var(--ink)] hover:bg-[var(--olive)] text-[var(--cream)] text-xs font-mono-code flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
          >
            {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>{isFa ? 'جستجو' : 'Lookup'}</span>
          </button>
        </form>
      </div>

      {searchError && (
        <div className="p-3 bg-red-100 border border-red-400 text-red-800 text-xs flex items-center gap-2 font-mono-code">
          <AlertCircle className="w-4 h-4 text-red-600" />
          <span>{searchError}</span>
        </div>
      )}

      {activeReservation ? (
        <div className="space-y-6">
          {/* Main Boarding Pass Physical Card */}
          <div className="relative bg-[var(--cream)] text-[var(--ink)] border-2 border-[var(--ink)] shadow-md overflow-hidden">
            {/* Top Pass Brand Header */}
            <div className="bg-[var(--ink)] text-[var(--cream)] px-6 sm:px-8 py-5 flex items-center justify-between border-b border-[var(--rust)]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[var(--rust)] text-[var(--cream)] font-display font-black flex items-center justify-center text-lg">
                  M
                </div>
                <div>
                  <h2 className="font-display tracking-tight text-lg font-bold">
                    MILO NOMADIC DELI
                  </h2>
                  <p className="text-[10px] uppercase font-mono-code tracking-widest text-[var(--cream)]/70">
                    {t.boarding_pass_title}
                  </p>
                </div>
              </div>

              <div className="text-right font-mono-code">
                <span className="text-[10px] uppercase tracking-wider text-[var(--cream)]/60 block">
                  {t.order_ref}
                </span>
                <span className="text-base font-bold text-[var(--gold)]">
                  {activeReservation.orderNumber}
                </span>
              </div>
            </div>

            {/* Perforated Divider Simulation */}
            <div className="relative border-b-2 border-dashed border-[var(--line)] my-0">
              <div className="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-[var(--paper)] border-r border-[var(--line)]" />
              <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[var(--paper)] border-l border-[var(--line)]" />
            </div>

            {/* Body Content */}
            <div className="p-6 sm:p-8 space-y-6">
              {/* Guest & Status Header */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-[var(--line)]">
                <div>
                  <span className="text-[11px] uppercase font-mono-code tracking-wider text-[var(--rust)] block font-semibold">
                    {t.holder}
                  </span>
                  <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
                    {activeReservation.customerName}
                  </h3>
                  <p className="text-xs text-[var(--ink)]/70 font-mono-code mt-0.5">
                    {activeReservation.customerPhone}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-1.5">
                  <span className="text-[11px] uppercase font-mono-code tracking-wider text-[var(--ink)]/60 block">
                    {t.collection_status}
                  </span>
                  <div>{getKitchenStatusBadge(ticketStatus)}</div>
                </div>
              </div>

              {/* QR Code & Collection Instructions */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* QR Display */}
                <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-[var(--paper)] border border-[var(--line)] text-center">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt="Boarding Pass QR"
                      className="w-44 h-44 border border-[var(--line)]"
                    />
                  ) : (
                    <div className="w-44 h-44 bg-[#ded4b9] animate-pulse flex items-center justify-center text-xs font-mono-code">
                      Generating QR...
                    </div>
                  )}
                  <span className="text-[11px] font-mono-code font-semibold text-[var(--ink)] mt-2">
                    {activeReservation.boardingPassSlug}
                  </span>
                </div>

                {/* Event Details */}
                <div className="md:col-span-7 space-y-4">
                  <div className="space-y-3 font-mono-code text-xs">
                    <div className="flex items-start gap-2.5 text-[var(--ink)]">
                      <MapPin className="w-4 h-4 text-[var(--rust)] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block">
                          {isFa ? drop?.location_fa : drop?.location_en}
                        </span>
                        <span className="text-[11px] text-[var(--ink)]/70 font-light block">
                          {isFa ? drop?.address_fa : drop?.address_en}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-[var(--ink)]">
                      <Calendar className="w-4 h-4 text-[var(--rust)] shrink-0" />
                      <span className="font-semibold">
                        {isFa ? drop?.date_fa : drop?.date_en}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 text-[var(--ink)]">
                      <Clock className="w-4 h-4 text-[var(--rust)] shrink-0" />
                      <span className="font-semibold">
                        {isFa ? drop?.timeWindow_fa : drop?.timeWindow_en}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-[#ded4b9]/50 border border-[var(--line)] text-xs text-[var(--ink)] leading-relaxed font-light">
                    <p className="font-mono-code font-bold uppercase text-[10px] text-[var(--rust)] mb-1">
                      {isFa ? 'دستورالعمل تحویل حضوری:' : 'Collection Instructions:'}
                    </p>
                    {t.scan_instructions}
                  </div>
                </div>
              </div>

              {/* Items Summary Table */}
              <div className="pt-4 border-t border-[var(--line)]">
                <span className="text-[11px] font-mono-code uppercase tracking-wider text-[var(--rust)] font-semibold block mb-2">
                  {isFa ? 'سفارش ثبت شده' : 'Reserved Selection'}
                </span>
                <div className="space-y-1.5 font-mono-code text-xs">
                  {activeReservation.items.map((i, idx) => (
                    <div key={idx} className="flex justify-between text-[var(--ink)]">
                      <span>
                        {isFa ? i.title_fa : i.title_en}{' '}
                        <strong className="text-[var(--rust)]">x{i.quantity}</strong>
                      </span>
                      <span className="font-semibold">
                        {i.totalPriceToman.toLocaleString()} {t.toman}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-baseline pt-3 mt-3 border-t border-[var(--line)] text-sm font-bold text-[var(--ink)]">
                  <span className="font-mono-code uppercase">{t.total_amount}</span>
                  <span className="font-display text-lg text-[var(--rust)]">
                    {activeReservation.totalAmountToman.toLocaleString()} {t.toman}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Pass Footer */}
            <div className="bg-[var(--ink)] text-[var(--cream)] px-6 py-3 text-[10px] font-mono-code flex items-center justify-between border-t border-[var(--rust)]">
              <span className="tracking-wider">
                MILO-SECURITY-TOKEN: ONE-TIME-SCAN-VERIFIED
              </span>
              <span className="font-display italic text-[var(--gold)]">
                Italian Soul • Iranian Taste
              </span>
            </div>
          </div>

          {/* Google Drive Archival Banner */}
          <div className="p-5 bg-[var(--cream)] border border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono-code text-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-sky-100 text-sky-800 rounded border border-sky-200">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-display font-semibold text-[var(--ink)]">
                  {isFa ? 'بایگانی ابری گوگل درایو' : 'Google Drive Archival'}
                </h4>
                <p className="text-[11px] text-[var(--ink)]/70">
                  {isFa
                    ? 'پشتیبان‌گیری بلیت و بارکد اختصاصی در پوشه MILO روی گوگل درایو شما.'
                    : 'Sync and backup this boarding pass directly into your Google Drive.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveSurface('drive')}
              className="px-4 py-2 text-xs font-mono-code uppercase bg-sky-900 text-sky-50 hover:bg-[var(--ink)] rounded transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>{isFa ? 'مدیریت درایو' : 'Open in Drive'}</span>
            </button>
          </div>

          {/* Direct Link to Passport */}
          <div className="p-5 bg-[var(--cream)] border border-[var(--line)] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[var(--olive)] text-[var(--cream)]">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-display font-semibold text-[var(--ink)]">
                  {isFa ? 'گذرنامه تاریخی میلو (Passport)' : 'MILO Archival Passport'}
                </h4>
                <p className="text-xs text-[var(--ink)]/70">
                  {isFa
                    ? 'پس از تحویل ساندویچ، مهر اقامتگاه طهران در گذرنامه شما ثبت می‌شود.'
                    : 'Your official residency stamp is inscribed into your passport upon collection.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveSurface('passport')}
              className="px-4 py-2 text-xs font-mono-code uppercase bg-[var(--ink)] hover:bg-[var(--olive)] text-[var(--cream)] transition-colors shrink-0 cursor-pointer"
            >
              {isFa ? 'مشاهده گذرنامه' : 'View Passport'}
            </button>
          </div>
        </div>
      ) : (
        <div className="p-12 text-center bg-[var(--cream)] border border-[var(--line)] space-y-3 font-mono-code">
          <QrCode className="w-12 h-12 text-[var(--rust)] mx-auto" />
          <h3 className="text-base font-bold text-[var(--ink)]">
            {isFa ? 'هیچ کارت ورودی انتخاب نشده است' : 'No Active Boarding Pass'}
          </h3>
          <p className="text-xs text-[var(--ink)]/70 max-w-sm mx-auto">
            {isFa
              ? 'ابتدا در صفحه اقامتگاه سهمیه خود را رزرو و پرداخت فرمایید، یا از کادر بالا شناسه سفارش خود را وارد کنید.'
              : 'Reserve your portion from the residency menu or enter your order number above.'}
          </p>
        </div>
      )}
    </div>
  );
};
