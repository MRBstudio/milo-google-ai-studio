import React, { useState } from 'react';
import { useMilo } from '../context/MiloContext.js';
import {
  X,
  CreditCard,
  ShieldCheck,
  Lock,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

export const PaymentModal: React.FC = () => {
  const {
    language,
    t,
    isPaymentModalOpen,
    setIsPaymentModalOpen,
    activeReservation,
    settlePayment,
    setActiveSurface,
  } = useMilo();

  const [cardNumber, setCardNumber] = useState('6037-9918-4421-8890');
  const [cvv2, setCvv2] = useState('492');
  const [expMonth, setExpMonth] = useState('08');
  const [expYear, setExpYear] = useState('07');
  const [otpPassword, setOtpPassword] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isPaymentModalOpen || !activeReservation) return null;

  const isFa = language === 'fa';

  const handleSendOtp = () => {
    setIsOtpSent(true);
    setOtpPassword('849102'); // Dynamic mock OTP for demonstration
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsProcessing(true);

    try {
      const maskedCard = `${cardNumber.slice(0, 4)}-****-****-${cardNumber.slice(-4)}`;
      const result = await settlePayment({
        reservationId: activeReservation.id,
        gateway: 'ZARINPAL',
        gatewayRefId: `SHP-${Math.floor(100000000 + Math.random() * 900000000)}`,
        cardPanMasked: maskedCard,
      });

      if (!result.success) {
        setErrorMessage(result.error || 'Payment failed');
        setIsProcessing(false);
        return;
      }

      setPaymentSuccess(true);
      setIsProcessing(false);

      setTimeout(() => {
        setIsPaymentModalOpen(false);
        setActiveSurface('boarding_pass');
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Payment execution error');
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-[var(--cream)] border-2 border-[var(--ink)] shadow-2xl text-[var(--ink)]">
        {/* Gateway Security Header */}
        <div className="bg-[var(--ink)] text-[var(--cream)] px-5 py-4 flex items-center justify-between border-b border-[var(--rust)]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-[var(--rust)] text-[var(--cream)] flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2 font-mono-code">
                <span className="text-xs font-bold tracking-wide">
                  {isFa ? 'سامانه امن پرداخت شاپرک' : 'SHAPARAK / Shetab Gateway'}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 bg-[var(--olive)] text-[var(--cream)]">
                  SSL 256
                </span>
              </div>
              <p className="text-[10px] text-[var(--cream)]/70 font-mono-code">
                {isFa ? 'اقامتگاه طهران • شبکه پرداخت شتاب' : 'MILO Residency • Interbank Settlement'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsPaymentModalOpen(false)}
            className="p-1 text-[var(--cream)]/70 hover:text-[var(--cream)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {paymentSuccess ? (
          <div className="p-8 text-center space-y-4 font-mono-code">
            <div className="w-16 h-16 bg-[var(--olive)] text-[var(--cream)] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
              {isFa ? 'پرداخت با موفقیت انجام شد' : 'Payment Verified'}
            </h3>
            <p className="text-xs text-[var(--ink)]/80">
              {isFa
                ? 'سهمیه شما در اقامتگاه طهران با موفقیت ثبت شد. کارت ورود (Boarding Pass) صادر گردید.'
                : 'Your place at TEHRAN Residency is confirmed. Generating your official Boarding Pass...'}
            </p>
            <div className="text-xs text-[var(--rust)] font-mono-code">
              Ref: SHP-{Math.floor(100000000 + Math.random() * 900000000)}
            </div>
          </div>
        ) : (
          <form onSubmit={handlePay} className="p-6 space-y-4 font-mono-code text-xs">
            {/* Amount Summary */}
            <div className="p-3 bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between">
              <div>
                <span className="text-[10px] text-[var(--ink)]/70 uppercase tracking-wider block">
                  {isFa ? 'مبلغ قابل پرداخت' : 'Settlement Amount'}
                </span>
                <span className="text-xs text-[var(--rust)] font-semibold">
                  {isFa ? `سفارش: ${activeReservation.orderNumber}` : `Order: ${activeReservation.orderNumber}`}
                </span>
              </div>
              <div className="text-right">
                <span className="font-display text-lg font-bold text-[var(--ink)]">
                  {activeReservation.totalAmountToman.toLocaleString()}{' '}
                  <span className="text-xs font-mono-code font-normal text-[var(--ink)]/70">{t.toman}</span>
                </span>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-100 border border-red-400 text-red-800 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Card Number */}
            <div>
              <label className="text-xs font-semibold text-[var(--ink)] mb-1 flex items-center justify-between">
                <span>{isFa ? 'شماره کارت ۱۶ رقمی شتاب' : '16-Digit Shetab Card Number'}</span>
                <CreditCard className="w-3.5 h-3.5 text-[var(--rust)]" />
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="6037-xxxx-xxxx-xxxx"
                className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--line)] text-[var(--ink)] font-mono-code tracking-wider focus:outline-none focus:border-[var(--rust)]"
                required
              />
            </div>

            {/* CVV2 and Expiry */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-[var(--ink)] mb-1 block">
                  CVV2
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={cvv2}
                  onChange={(e) => setCvv2(e.target.value)}
                  placeholder="•••"
                  className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--line)] text-[var(--ink)] font-mono-code text-center tracking-widest focus:outline-none focus:border-[var(--rust)]"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[var(--ink)] mb-1 block">
                  {isFa ? 'تاریخ انقضا (ماه/سال)' : 'Expiry (MM/YY)'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={2}
                    value={expMonth}
                    onChange={(e) => setExpMonth(e.target.value)}
                    placeholder="08"
                    className="w-full px-2 py-2 bg-[var(--paper)] border border-[var(--line)] text-[var(--ink)] font-mono-code text-center focus:outline-none focus:border-[var(--rust)]"
                    required
                  />
                  <span>/</span>
                  <input
                    type="text"
                    maxLength={2}
                    value={expYear}
                    onChange={(e) => setExpYear(e.target.value)}
                    placeholder="07"
                    className="w-full px-2 py-2 bg-[var(--paper)] border border-[var(--line)] text-[var(--ink)] font-mono-code text-center focus:outline-none focus:border-[var(--rust)]"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Dynamic Second Password (OTP) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[var(--ink)]">
                  {isFa ? 'رمز پویا (رمز دوم یکبارمصرف)' : 'Dynamic 2nd Password (OTP)'}
                </label>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="text-[11px] text-[var(--rust)] hover:underline cursor-pointer"
                >
                  {isOtpSent ? (isFa ? 'ارسال مجدد رمز' : 'Resend Code') : (isFa ? 'درخواست رمز پویا' : 'Request OTP')}
                </button>
              </div>
              <input
                type="text"
                value={otpPassword}
                onChange={(e) => setOtpPassword(e.target.value)}
                placeholder={isFa ? 'کد ۶ رقمی پیامک شده' : 'Enter 6-digit OTP'}
                className="w-full px-3 py-2 bg-[var(--paper)] border border-[var(--line)] text-[var(--ink)] font-mono-code tracking-widest focus:outline-none focus:border-[var(--rust)]"
                required
              />
            </div>

            {/* Action Buttons */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-3 font-semibold text-xs uppercase font-mono-code bg-[var(--rust)] text-[var(--cream)] hover:bg-[#9f4129] disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{isFa ? 'در حال تایید با شاپرک...' : 'Verifying with Interbank Gateway...'}</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {isFa ? 'تایید و پرداخت نهایی' : 'Confirm & Pay'} (
                      {activeReservation.totalAmountToman.toLocaleString()} {t.toman})
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
