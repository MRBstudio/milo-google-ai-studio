import React, { useState } from 'react';
import { useMilo } from '../context/MiloContext.js';
import {
  BookOpen,
  Search,
  Calendar,
  MapPin,
  Stamp,
  RefreshCw,
  Feather,
  Cloud,
} from 'lucide-react';

export const PassportView: React.FC = () => {
  const {
    language,
    t,
    activePassport,
    lookupPassportByPhone,
    activeReservation,
    setActiveSurface,
  } = useMilo();

  const [phoneQuery, setPhoneQuery] = useState(
    activeReservation?.customerPhone || '09354445566' // Soraya's pre-seeded passport
  );
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isFa = language === 'fa';

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneQuery.trim()) return;

    setIsLoading(true);
    setErrorMsg('');

    const res = await lookupPassportByPhone(phoneQuery.trim());
    setIsLoading(false);

    if (!res) {
      setErrorMsg(
        isFa
          ? 'گذرنامه‌ای با این شماره ثبت نشده است. پس از تحویل سفارش در رویداد، گذرنامه شما ایجاد می‌شود.'
          : 'No passport on file for this number. Attend a residency and collect your order to receive your passport.'
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-10 px-4 sm:px-6">
      {/* Header & Lookup Bar */}
      <div className="text-center max-w-xl mx-auto space-y-3">
        <div className="section-meta text-[var(--rust)] font-mono-code text-xs">
          04 / ARCHIVAL TRAVEL JOURNAL
        </div>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[var(--ink)] m-0">
          {t.passport_title}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--ink)]/80 leading-relaxed font-light">
          {t.passport_subtitle}
        </p>

        <form onSubmit={handleLookup} className="flex items-center gap-2 max-w-md mx-auto pt-3 font-mono-code text-xs">
          <input
            type="tel"
            value={phoneQuery}
            onChange={(e) => setPhoneQuery(e.target.value)}
            placeholder="0912... or +989..."
            className="flex-1 px-3.5 py-2.5 bg-[var(--cream)] border border-[var(--line)] text-[var(--ink)] focus:outline-none focus:border-[var(--rust)]"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2.5 bg-[var(--ink)] hover:bg-[var(--olive)] text-[var(--cream)] text-xs font-mono-code uppercase flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>{isFa ? 'یافتن گذرنامه' : 'Find Journal'}</span>
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="max-w-md mx-auto p-3.5 bg-amber-100 border border-amber-400 text-amber-900 text-xs text-center font-mono-code">
          {errorMsg}
        </div>
      )}

      {/* Passport Book Layout */}
      {activePassport ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-[var(--cream)] p-6 sm:p-8 border-2 border-[var(--ink)] shadow-md">
            {/* Left Page: Traveler Identity & Cover */}
            <div className="md:col-span-5 bg-[var(--ink)] text-[var(--cream)] p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Gold Embossed Emblem */}
              <div className="text-center space-y-2 pb-4 border-b border-[var(--cream)]/20">
                <div className="w-14 h-14 bg-[var(--gold)] text-[var(--ink)] font-display font-black flex items-center justify-center text-2xl mx-auto shadow-md">
                  M
                </div>
                <div className="font-display tracking-widest text-xs uppercase text-[var(--gold)] font-semibold">
                  MILO • CUCINA NOMADE
                </div>
                <div className="font-mono-code text-[10px] tracking-widest uppercase text-[var(--cream)]/70">
                  PASSAPORTO GASTRONOMICO
                </div>
              </div>

              {/* Traveler Details */}
              <div className="space-y-3 pt-2 font-mono-code text-xs">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--cream)]/60 block font-semibold">
                    {t.traveler_number}
                  </span>
                  <span className="text-base font-bold text-[var(--gold)]">
                    {activePassport.travelerNumber}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--cream)]/60 block font-semibold">
                    {t.holder}
                  </span>
                  <span className="font-display text-lg font-bold text-[var(--cream)]">
                    {activePassport.fullName}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--cream)]/60 block font-semibold">
                    {isFa ? 'شماره شناسایی تماس' : 'Verified Phone Identity'}
                  </span>
                  <span className="text-xs text-[var(--cream)]/80">
                    {activePassport.phone}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[var(--cream)]/60 block font-semibold">
                    {isFa ? 'تاریخ صدور اولین گذرنامه' : 'First Issued Date'}
                  </span>
                  <span className="text-xs text-[var(--cream)]/80">
                    {new Date(activePassport.issuedAt).toLocaleDateString(
                      isFa ? 'fa-IR' : 'en-US',
                      { year: 'numeric', month: 'long', day: 'numeric' }
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Official Curator Seal */}
            <div className="pt-4 border-t border-[var(--cream)]/20 flex items-center justify-between text-[var(--cream)]/70 font-mono-code">
              <div className="flex items-center gap-2 text-[11px] italic font-display">
                <Feather className="w-3.5 h-3.5 text-[var(--gold)]" />
                <span>Curatore: R. Tehrani</span>
              </div>
              <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-semibold">
                ● VERIFIED GUEST
              </span>
            </div>
          </div>

          {/* Right Page: Visa Stamps Collection */}
          <div className="md:col-span-7 bg-[var(--paper)] text-[var(--ink)] p-6 sm:p-8 border border-[var(--line)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[var(--line)]">
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--ink)]">
                    {isFa ? 'صفحه مهرهای اقامتگاه' : 'Residency Visa Stamps'}
                  </h3>
                  <p className="text-[11px] text-[var(--ink)]/70 font-light">
                    {isFa
                      ? 'مهرهای ثبت شده به ازای تحویل حضوری ساندویچ در هر اقامتگاه'
                      : 'Authentic attendance seals issued upon genuine order collection'}
                  </p>
                </div>
                <span className="font-mono-code text-xs font-bold text-[var(--rust)] bg-[#ded4b9] px-2.5 py-1 border border-[var(--line)]">
                  {activePassport.stamps.length} {isFa ? 'مهر' : 'Stamps'}
                </span>
              </div>

              {/* Stamps Grid */}
              <div className="py-6 space-y-4">
                {activePassport.stamps.length === 0 ? (
                  <div className="text-center py-10 text-[var(--ink)]/60 text-xs font-mono-code space-y-2">
                    <Stamp className="w-8 h-8 text-[var(--rust)] mx-auto" />
                    <p>{t.no_stamps_yet}</p>
                  </div>
                ) : (
                  activePassport.stamps.map((stamp) => (
                    <div
                      key={stamp.id}
                      className="relative p-5 border-2 border-dashed border-[var(--rust)] bg-[var(--cream)] space-y-3 shadow-sm"
                    >
                      {/* Stamp Seal Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 font-mono-code">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-[var(--rust)] text-[var(--cream)]">
                              EDITION {stamp.editionNumber}
                            </span>
                            <span className="text-xs text-[var(--ink)]/70">
                              Ref: {stamp.orderNumber}
                            </span>
                          </div>
                          <h4 className="font-display text-lg font-bold text-[var(--ink)] mt-1">
                            {isFa ? stamp.dropTitle_fa : stamp.dropTitle_en}
                          </h4>
                        </div>

                        {/* Circular Ink Stamp Visual */}
                        <div className="w-14 h-14 rounded-full border-2 border-[var(--rust)] text-[var(--rust)] flex flex-col items-center justify-center text-center p-1 transform rotate-12 opacity-90">
                          <span className="text-[8px] font-bold uppercase tracking-tighter">MILO TEH</span>
                          <span className="text-[10px] font-black">COLLECT</span>
                          <span className="text-[7px]">2026</span>
                        </div>
                      </div>

                      {/* Location & Time */}
                      <div className="flex items-center gap-4 text-xs font-mono-code text-[var(--ink)]/80">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[var(--rust)]" />
                          {isFa ? stamp.location_fa : stamp.location_en}
                        </span>
                        <span className="flex items-center gap-1 text-[11px]">
                          <Calendar className="w-3.5 h-3.5 text-[var(--rust)]" />
                          {new Date(stamp.collectedAt).toLocaleDateString(
                            isFa ? 'fa-IR' : 'en-US'
                          )}
                        </span>
                      </div>

                      {/* Collected Sandwiches list */}
                      <div className="pt-2 border-t border-[var(--line)] text-[11px] text-[var(--ink)]">
                        <span className="font-semibold text-[var(--ink)]">
                          {isFa ? 'ساندویچ‌های چشیده شده:' : 'Craft Selection:'}
                        </span>{' '}
                        {stamp.sandwichNames.join(', ')}
                      </div>

                      <div className="text-right text-[10px] text-[var(--ink)]/70 font-display italic">
                        {stamp.curatorSignature}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Passport Note Footer */}
            <div className="pt-4 border-t border-[var(--line)] text-[10px] font-mono-code text-[var(--ink)]/60 flex justify-between">
              <span>REPUBLIC OF GASTRONOMY • TEHRAN NOMADIC CHAPTER</span>
              <span>NO POINTS • NO EXPIRATION</span>
            </div>
          </div>
        </div>

        {/* Google Drive Archival Box for Passport */}
        <div className="p-5 bg-[var(--cream)] border border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono-code text-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-100 text-sky-800 rounded border border-sky-200">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-display font-semibold text-[var(--ink)]">
                {isFa ? 'بایگانی گذرنامه در گوگل درایو' : 'Archive Tasting Journal to Google Drive'}
              </h4>
              <p className="text-[11px] text-[var(--ink)]/70">
                {isFa
                  ? 'پشتیبان‌گیری دائمی تمام مهرهای اقامتگاه‌های میلو در حساب ابری گوگل شما.'
                  : 'Save all your tasting history and residency visa stamps into Google Drive.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveSurface('drive')}
            className="px-4 py-2 text-xs font-mono-code uppercase bg-sky-900 text-sky-50 hover:bg-[var(--ink)] rounded transition-colors shrink-0 flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{isFa ? 'بایگانی در درایو' : 'Export via Drive Studio'}</span>
          </button>
        </div>
      </div>
      ) : (
        <div className="text-center py-16 bg-[var(--cream)] border border-[var(--line)] p-8 space-y-4 font-mono-code">
          <BookOpen className="w-12 h-12 text-[var(--rust)] mx-auto" />
          <h3 className="text-base font-bold text-[var(--ink)]">
            {isFa ? 'گذرنامه‌ای نمایش داده نشده است' : 'No Passport Loaded'}
          </h3>
          <p className="text-xs text-[var(--ink)]/70 max-w-sm mx-auto">
            {isFa
              ? 'شماره موبایل خود را در کادر بالا جستجو کنید یا پیش‌فرض سوریا تهرانی (۰۹۳۵۴۴۴۵۵۶۶) را بیازمایید.'
              : 'Search your phone number above or inspect the pre-seeded passport for Soraya (+98 935 444 5566).'}
          </p>
        </div>
      )}
    </div>
  );
};
