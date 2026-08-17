import React from 'react';
import { MiloProvider, useMilo } from './context/MiloContext.js';
import { Navbar } from './components/Navbar.js';
import { GuestResidencyView } from './components/GuestResidencyView.js';
import { BoardingPassView } from './components/BoardingPassView.js';
import { PassportView } from './components/PassportView.js';
import { PosView } from './components/PosView.js';
import { KitchenView } from './components/KitchenView.js';
import { OperatorView } from './components/OperatorView.js';
import { DriveStationView } from './components/DriveStationView.js';
import { ProvenanceModal } from './components/ProvenanceModal.js';
import { PaymentModal } from './components/PaymentModal.js';
import { ConciergeDrawer } from './components/ConciergeDrawer.js';

const MainLayout: React.FC = () => {
  const { activeSurface, language } = useMilo();
  const isFa = language === 'fa';

  const renderSurface = () => {
    switch (activeSurface) {
      case 'guest':
        return <GuestResidencyView />;
      case 'boarding_pass':
        return <BoardingPassView />;
      case 'passport':
        return <PassportView />;
      case 'pos':
        return <PosView />;
      case 'kitchen':
        return <KitchenView />;
      case 'operator':
        return <OperatorView />;
      case 'drive':
        return <DriveStationView />;
      default:
        return <GuestResidencyView />;
    }
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)] flex flex-col justify-between selection:bg-[var(--rust)] selection:text-[var(--cream)] relative">
      {/* Noise Grain Film Layer */}
      <div className="grain" />

      {/* Editorial Top Bar */}
      <Navbar />

      {/* Surface Render Area */}
      <main className="flex-1 w-full">
        {renderSurface()}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-[var(--line)] bg-[#ded4b9] py-8 px-6 sm:px-12 text-xs font-mono-code text-[var(--ink)] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-[var(--rust)] text-[var(--cream)] font-display font-black flex items-center justify-center text-sm shadow-sm">
            M
          </div>
          <div>
            <span className="font-display font-bold tracking-tight text-[var(--ink)] text-sm">
              MILO <span>.</span> CUCINA NOMADE
            </span>
            <p className="text-[11px] text-[var(--ink)]/70">
              {isFa
                ? 'طهران، ایران • رویدادهای پاپ‌آپ و اغذیه‌فروشی سیار ایتالیایی-ایرانی'
                : 'Tehran, Iran • Nomadic Italian-Iranian Deli Residencies'}
            </p>
          </div>
        </div>

        <div className="text-center sm:text-right text-[11px] text-[var(--ink)]/80 space-y-1">
          <div className="font-display italic text-[var(--rust)] text-sm">
            {isFa ? 'جان ایتالیایی، ذائقه ایرانی.' : 'Italian Soul, Iranian Taste.'}
          </div>
          <div className="font-mono-code text-[10px] tracking-widest text-[var(--olive)]">
            EDITION 01 / STRICT MATHEMATICAL CAPACITY INVARIANT
          </div>
        </div>
      </footer>

      {/* Universal Overlays */}
      <ProvenanceModal />
      <PaymentModal />
      <ConciergeDrawer />
    </div>
  );
};

export default function App() {
  return (
    <MiloProvider>
      <MainLayout />
    </MiloProvider>
  );
}
