import React from 'react';
import { useMilo, ActiveSurface } from '../context/MiloContext.js';
import {
  Compass,
  QrCode,
  BookOpen,
  Tablet,
  ChefHat,
  ShieldCheck,
  Sparkles,
  AlertOctagon,
  Cloud,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    language,
    setLanguage,
    t,
    activeSurface,
    setActiveSurface,
    drop,
    setIsConciergeOpen,
    googleUser,
  } = useMilo();

  const isFa = language === 'fa';

  const surfaces: Array<{ id: ActiveSurface; label: string; icon: React.ReactNode }> = [
    { id: 'guest', label: t.nav_guest, icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'boarding_pass', label: t.nav_boarding_pass, icon: <QrCode className="w-3.5 h-3.5" /> },
    { id: 'passport', label: t.nav_passport, icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'pos', label: t.nav_pos, icon: <Tablet className="w-3.5 h-3.5" /> },
    { id: 'kitchen', label: t.nav_kitchen, icon: <ChefHat className="w-3.5 h-3.5" /> },
    { id: 'operator', label: t.nav_operator, icon: <ShieldCheck className="w-3.5 h-3.5" /> },
    { id: 'drive', label: t.nav_drive, icon: <Cloud className="w-3.5 h-3.5 text-sky-600" /> },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[var(--paper)]/95 backdrop-blur-md border-b border-[var(--line)]">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Brand Wordmark */}
          <div
            className="flex items-center gap-6 cursor-pointer select-none shrink-0"
            onClick={() => setActiveSurface('guest')}
          >
            <span className="wordmark">
              MILO<span>.</span>
            </span>

            {/* Edition Meta Pill */}
            <div className="edition hidden md:flex items-center text-[var(--ink)]/80">
              <span>EDITION 01</span>
              <span>—</span>
              <span>{isFa ? 'طهران' : 'TEHRAN'}</span>
              <span>●</span>
              <span className="text-[var(--rust)] font-semibold">
                {drop?.allocatedAvailable ?? 52} / {drop?.totalCapacity ?? 100} {t.spots_remaining}
              </span>
            </div>
          </div>

          {/* Surface Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-[#ded4b9]/60 p-1 border border-[var(--line)] rounded-lg">
            {surfaces.map((s) => {
              const isActive = activeSurface === s.id;
              return (
                <button
                  key={s.id}
                  id={`nav-${s.id}`}
                  onClick={() => setActiveSurface(s.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono-code uppercase tracking-wider transition-all ${
                    isActive
                      ? 'bg-[var(--ink)] text-[var(--cream)] shadow-sm font-semibold'
                      : 'text-[var(--ink)]/70 hover:text-[var(--ink)] hover:bg-[var(--paper)]'
                  }`}
                >
                  {s.icon}
                  <span>{s.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Bar */}
          <div className="flex items-center gap-3">
            {drop?.isEmergencyStopped && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--rust)] text-[var(--cream)] text-xs font-mono-code">
                <AlertOctagon className="w-3.5 h-3.5 animate-pulse" />
                {t.emergency_stop}
              </span>
            )}

            {/* Google Drive Status Pill */}
            {googleUser && (
              <button
                onClick={() => setActiveSurface('drive')}
                className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-code bg-sky-50 border border-sky-200 text-sky-900 rounded hover:bg-sky-100 transition-colors cursor-pointer"
                title="Google Drive Connected"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="truncate max-w-[100px]">{googleUser.displayName?.split(' ')[0] || 'Drive'}</span>
              </button>
            )}

            {/* AI Concierge Trigger */}
            <button
              id="concierge-toggle-btn"
              onClick={() => setIsConciergeOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono-code uppercase bg-[var(--olive)] text-[var(--cream)] hover:bg-[var(--ink)] border border-[var(--olive)] transition-colors shadow-sm cursor-pointer"
              title="Open MILO Culinary Concierge"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#e9a645]" />
              <span className="hidden sm:inline">{t.nav_concierge}</span>
            </button>

            {/* Round Language Switcher Button */}
            <button
              id="lang-toggle-btn"
              onClick={() => setLanguage(language === 'en' ? 'fa' : 'en')}
              className="language w-9 h-9 rounded-full border border-[var(--ink)] bg-transparent text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--cream)] font-mono-code text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer"
              title="Switch Language / تغییر زبان"
            >
              {language === 'en' ? 'FA' : 'EN'}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Carousel */}
        <div className="lg:hidden flex items-center gap-1 py-2 overflow-x-auto no-scrollbar border-t border-[var(--line)]">
          {surfaces.map((s) => {
            const isActive = activeSurface === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setActiveSurface(s.id)}
                className={`flex items-center gap-1 px-2.5 py-1 text-xs font-mono-code uppercase whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'bg-[var(--ink)] text-[var(--cream)] font-bold'
                    : 'text-[var(--ink)]/70 hover:text-[var(--ink)] bg-[#ded4b9]/50 border border-[var(--line)]'
                }`}
              >
                {s.icon}
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
