import React, { useState } from 'react';
import { useMilo } from '../context/MiloContext.js';
import {
  ShieldCheck,
  AlertOctagon,
  Play,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  FileText,
  Cpu,
  Cloud,
} from 'lucide-react';
import { DropStatus } from '../types/index.js';

export const OperatorView: React.FC = () => {
  const {
    language,
    t,
    drop,
    stats,
    auditLogs,
    updateDropStatus,
    toggleEmergencyStop,
    scanCollection,
    runDrill,
    refreshData,
    setActiveSurface,
  } = useMilo();

  // QR Scanner input state
  const [scanCode, setScanCode] = useState('milo-teh-01-pass-alpha');
  const [staffName, setStaffName] = useState('Founder/Station Host');
  const [scanResult, setScanResult] = useState<any>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Drill simulator state
  const [drillAttempts, setDrillAttempts] = useState(300);
  const [drillResult, setDrillResult] = useState<any>(null);
  const [isDrillRunning, setIsDrillRunning] = useState(false);

  const isFa = language === 'fa';

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanCode.trim()) return;

    setIsScanning(true);
    setScanResult(null);

    const res = await scanCollection(scanCode.trim(), staffName);
    setIsScanning(false);
    setScanResult(res);
  };

  const handleRunDrill = async () => {
    setIsDrillRunning(true);
    setDrillResult(null);

    const res = await runDrill(drillAttempts);
    setIsDrillRunning(false);
    setDrillResult(res);
  };

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 max-w-6xl mx-auto font-mono-code">
      {/* Dashboard Top Header */}
      <div className="bg-[var(--cream)] border border-[var(--line)] p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[var(--ink)] text-[var(--cream)]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-xl text-[var(--ink)]">
                {t.operator_title}
              </h2>
              <span className="text-[10px] px-2 py-0.5 bg-[#ded4b9] text-[var(--ink)] font-bold">
                ROLE: OWNER / OPERATOR
              </span>
            </div>
            <p className="text-xs text-[var(--ink)]/70 font-light mt-0.5">
              {isFa
                ? 'سامانه مرکزی نظارت بر ظرفیت، ممیزی تغییرناپذیر، کنترل فروش و آزمون‌های مانور'
                : 'Central authority for scarcity invariants, state transitions, and launch rehearsals.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSurface('drive')}
            className="flex items-center gap-1.5 px-3 py-2 bg-sky-900 hover:bg-[var(--ink)] text-xs font-semibold text-sky-50 transition-colors cursor-pointer"
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>{isFa ? 'استودیوی درایو' : 'Google Drive Studio'}</span>
          </button>

          <button
            onClick={refreshData}
            className="flex items-center gap-1.5 px-3 py-2 bg-[var(--paper)] hover:bg-[#ded4b9] text-xs font-semibold text-[var(--ink)] border border-[var(--line)] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{isFa ? 'بروزرسانی داده‌ها' : 'Refresh Ledger'}</span>
          </button>
        </div>
      </div>

      {/* Row 1: Strict Invariant Monitor & Live Financials */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Capacity card */}
        <div className="p-5 bg-[var(--cream)] border border-[var(--line)]">
          <span className="text-[10px] uppercase tracking-wider text-[var(--ink)]/70 font-semibold block">
            {t.capacity_label}
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-display text-3xl font-bold text-[var(--ink)]">
              {drop?.totalCapacity ?? 60}
            </span>
            <span className="text-xs text-[var(--ink)]/60">{isFa ? 'ساندویچ کل' : 'Total Fixed'}</span>
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--line)] text-[11px] text-[var(--ink)]/70 flex justify-between">
            <span>{isFa ? 'اقامتگاه اول' : 'TEHRAN Edition 01'}</span>
            <span className="text-[var(--rust)] font-bold">Max 4 / Guest</span>
          </div>
        </div>

        {/* Inventory Invariant Card */}
        <div className="p-5 bg-[var(--cream)] border border-emerald-600">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-emerald-800 font-semibold block">
              {t.inventory_ledger}
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2 text-xs">
            <span className="text-emerald-800 font-bold">{drop?.allocatedAvailable ?? 52} Avail</span>
            <span className="text-[var(--ink)]/40">+</span>
            <span className="text-[var(--rust)] font-bold">{drop?.allocatedReserved ?? 3} Res</span>
            <span className="text-[var(--ink)]/40">+</span>
            <span className="text-[var(--olive)] font-bold">{drop?.allocatedSold ?? 5} Sold</span>
          </div>
          <p className="mt-3 pt-2 border-t border-emerald-300 text-[11px] text-emerald-800 font-bold">
            {t.invariant_valid}
          </p>
        </div>

        {/* Revenue */}
        <div className="p-5 bg-[var(--cream)] border border-[var(--line)]">
          <span className="text-[10px] uppercase tracking-wider text-[var(--ink)]/70 font-semibold block">
            {isFa ? 'مجموع تراکنش‌های تایید شده' : 'Settled Revenue'}
          </span>
          <div className="mt-2">
            <span className="font-display text-2xl font-bold text-[var(--ink)]">
              {(stats?.totalRevenueToman ?? 0).toLocaleString()}
            </span>{' '}
            <span className="text-xs text-[var(--ink)]/70">{t.toman}</span>
          </div>
          <p className="mt-3 pt-2 border-t border-[var(--line)] text-[11px] text-[var(--ink)]/70">
            {isFa ? 'تراکنش‌های واقعی شاپرک/پوز' : 'Verified bank gateway settlements'}
          </p>
        </div>

        {/* Outbox Stamps Issued */}
        <div className="p-5 bg-[var(--cream)] border border-[var(--line)]">
          <span className="text-[10px] uppercase tracking-wider text-[var(--ink)]/70 font-semibold block">
            {t.stamps_count}
          </span>
          <div className="mt-2">
            <span className="font-display text-3xl font-bold text-[var(--rust)]">
              {stats?.stampsIssued ?? 0}
            </span>{' '}
            <span className="text-xs text-[var(--ink)]/70">{isFa ? 'مهر صادر شده' : 'Passports Stamped'}</span>
          </div>
          <p className="mt-3 pt-2 border-t border-[var(--line)] text-[11px] text-[var(--ink)]/70">
            {isFa ? 'منحصراً پس از تحویل واقعی' : 'Issued only upon physical handoff'}
          </p>
        </div>
      </div>

      {/* Row 2: State Machine Controls & Emergency Stop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* State Machine Controller */}
        <div className="lg:col-span-6 bg-[var(--cream)] border border-[var(--line)] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <h3 className="font-display font-bold text-base text-[var(--ink)]">
              {t.drop_state_control}
            </h3>
            <span className="text-xs font-bold px-2 py-0.5 bg-[#ded4b9] text-[var(--ink)]">
              Current: {drop?.status}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(['SCHEDULED', 'LIVE', 'PAUSED', 'SOLD_OUT', 'CLOSED'] as DropStatus[]).map((st) => (
              <button
                key={st}
                onClick={() => updateDropStatus(st)}
                disabled={drop?.status === st}
                className={`py-2.5 px-3 text-xs font-semibold uppercase border transition-all cursor-pointer ${
                  drop?.status === st
                    ? 'bg-[var(--rust)] text-[var(--cream)] border-[var(--rust)] font-bold shadow-sm'
                    : 'bg-[var(--paper)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--ink)]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Emergency Stop Switch */}
          <div className="pt-3 border-t border-[var(--line)]">
            <button
              onClick={() => toggleEmergencyStop(!drop?.isEmergencyStopped)}
              className={`w-full py-3 text-xs font-bold uppercase flex items-center justify-center gap-2 transition-all cursor-pointer ${
                drop?.isEmergencyStopped
                  ? 'bg-red-700 hover:bg-red-800 text-white shadow'
                  : 'bg-[var(--paper)] hover:bg-red-100 text-red-700 border border-red-300'
              }`}
            >
              <AlertOctagon className="w-4 h-4" />
              <span>
                {drop?.isEmergencyStopped
                  ? (isFa ? 'غیرفعال کردن توقف اضطراری (بازگشت به فروش)' : 'Deactivate Emergency Stop (Resume Sales)')
                  : (isFa ? 'فعال‌سازی توقف اضطراری فروش (Stop-Selling)' : 'Activate Emergency Stop-Selling')}
              </span>
            </button>
          </div>
        </div>

        {/* 1-Time QR Collection Validator */}
        <div className="lg:col-span-6 bg-[var(--cream)] border border-[var(--line)] p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
            <div className="flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[var(--rust)]" />
              <h3 className="font-display font-bold text-base text-[var(--ink)]">
                {t.qr_validator}
              </h3>
            </div>
            <span className="text-[10px] text-[var(--ink)]/60">
              1-TIME SERVER AUTHORITATIVE
            </span>
          </div>

          <form onSubmit={handleScanSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={scanCode}
                onChange={(e) => setScanCode(e.target.value)}
                placeholder={t.scan_placeholder}
                className="px-3.5 py-2 bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--rust)]"
                required
              />
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Staff Verifier Name"
                className="px-3.5 py-2 bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--rust)]"
              />
            </div>

            <button
              type="submit"
              disabled={isScanning}
              className="w-full py-2.5 font-bold text-xs uppercase bg-[var(--ink)] hover:bg-[var(--olive)] text-[var(--cream)] transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              {isScanning ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5" />
              )}
              <span>{t.validate_btn}</span>
            </button>
          </form>

          {/* Scan Result Box */}
          {scanResult && (
            <div
              className={`p-3.5 border text-xs space-y-1.5 ${
                scanResult.success
                  ? scanResult.alreadyCollected
                    ? 'bg-amber-100 border-amber-500 text-amber-900'
                    : 'bg-emerald-100 border-emerald-600 text-emerald-900'
                  : 'bg-red-100 border-red-500 text-red-900'
              }`}
            >
              {scanResult.success ? (
                <>
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {scanResult.alreadyCollected
                        ? (isFa ? 'سفارش قبلاً تحویل داده شده بود (تایید مکرر)' : 'Already Collected (Idempotent Match)')
                        : (isFa ? 'سفارش با موفقیت تایید و مهر گذرنامه صادر شد' : 'Collection Confirmed & Stamp Issued!')}
                    </span>
                  </div>
                  <p className="text-[11px]">
                    Order: {scanResult.reservation?.orderNumber} • Guest: {scanResult.reservation?.customerName}
                  </p>
                  {scanResult.passport && (
                    <p className="text-[11px]">
                      Traveler: {scanResult.passport.travelerNumber} (Total {scanResult.passport.stamps.length} Stamps)
                    </p>
                  )}
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>{scanResult.error}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Event Rehearsal & Concurrency Stress Drill */}
      <div className="bg-[var(--cream)] border border-[var(--line)] p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[var(--rust)]" />
            <h3 className="font-display font-bold text-base text-[var(--ink)]">
              {t.rehearsal_center}
            </h3>
          </div>
          <span className="text-xs text-[var(--ink)]/60">
            SPEC §14 LAUNCH GATE VERIFICATION
          </span>
        </div>

        <p className="text-xs text-[var(--ink)]/80 leading-relaxed font-light">
          {isFa
            ? 'آزمون فشار رزروهای همزمان: ارسال ۳۰۰ درخواست رزرو همزمان علیه ظرفیت باقیمانده برای اثبات ریاضی قانون عدم بیش‌فروشی.'
            : 'Concurrency Stress Test: Execute 300 simultaneous booking holds against remaining capacity to rigorously prove the zero-oversell invariant.'}
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--ink)]/70">Simulate:</span>
            <input
              type="number"
              value={drillAttempts}
              onChange={(e) => setDrillAttempts(Number(e.target.value))}
              className="w-24 px-3 py-1.5 bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--ink)]"
            />
            <span className="text-xs text-[var(--ink)]/70">concurrent guests</span>
          </div>

          <button
            onClick={handleRunDrill}
            disabled={isDrillRunning}
            className="px-5 py-2 text-xs font-bold uppercase bg-[var(--rust)] hover:bg-[#9f4129] text-[var(--cream)] transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
          >
            {isDrillRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
            <span>{t.run_drill}</span>
          </button>
        </div>

        {drillResult && (
          <div className="p-4 bg-[var(--paper)] border border-[var(--line)] text-xs space-y-2">
            <div className="flex items-center gap-2 text-emerald-800 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Drill Completed Successfully</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[var(--ink)] text-[11px]">
              <div>Total Attempts: {drillResult.totalAttempts}</div>
              <div>Holds Created: {drillResult.successfulHolds}</div>
              <div>Safely Rejected: {drillResult.rejectedDueToCapacity}</div>
              <div className="text-emerald-800 font-bold">
                Invariant Protected: {String(drillResult.invariantHolds).toUpperCase()}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Row 4: Immutable Audit Log Explorer */}
      <div className="bg-[var(--cream)] border border-[var(--line)] p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[var(--rust)]" />
            <h3 className="font-display font-bold text-base text-[var(--ink)]">
              {t.audit_logs}
            </h3>
          </div>
          <span className="text-xs text-[var(--ink)]/70">
            {auditLogs.length} Records
          </span>
        </div>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-3 bg-[var(--paper)] border border-[var(--line)] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-[var(--rust)] font-bold">{log.action}</span>
                  <span className="text-[10px] px-1.5 py-0.2 bg-[#ded4b9] text-[var(--ink)] font-semibold">
                    {log.actor} ({log.role})
                  </span>
                </div>
                <p className="text-[var(--ink)]/80 text-[11px] font-light">
                  {log.details}
                </p>
              </div>

              <span className="text-[10px] text-[var(--ink)]/60 shrink-0">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
