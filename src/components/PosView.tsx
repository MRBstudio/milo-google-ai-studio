import React, { useState } from 'react';
import { useMilo } from '../context/MiloContext.js';
import { MenuItem } from '../types/index.js';
import {
  Tablet,
  Zap,
  Wifi,
  CreditCard,
  Banknote,
  Smartphone,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Printer,
  ShieldCheck,
} from 'lucide-react';

export const PosView: React.FC = () => {
  const {
    language,
    t,
    menu,
    drop,
    createHold,
    settlePayment,
    posRushMode,
    setPosRushMode,
    setActiveSurface,
  } = useMilo();

  const [cart, setCart] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('Walk-in Guest');
  const [customerPhone, setCustomerPhone] = useState('09129990011');
  const [paymentMethod, setPaymentMethod] = useState<'POS_TERMINAL' | 'CASH' | 'IDPAY'>('POS_TERMINAL');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const isFa = language === 'fa';

  const addToCart = (itemId: string) => {
    setCart((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => {
      const current = prev[itemId] || 0;
      if (current <= 1) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return { ...prev, [itemId]: current - 1 };
    });
  };

  const clearCart = () => {
    setCart({});
    setErrorMessage('');
  };

  const cartItems = Object.entries(cart)
    .map(([itemId, qty]) => {
      const item = menu.find((m: MenuItem) => m.id === itemId);
      return item ? { item, qty, lineTotal: (item.priceToman as number) * (qty as number) } : null;
    })
    .filter((entry): entry is { item: MenuItem; qty: number; lineTotal: number } => entry !== null);

  const cartTotalToman = cartItems.reduce((sum, entry) => sum + entry.lineTotal, 0);

  const handleCharge = async () => {
    if (cartItems.length === 0) return;
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      // 1. Create Hold
      const itemsPayload = cartItems.map((e) => ({
        itemId: e.item.id,
        quantity: e.qty,
      }));

      const holdRes = await createHold({
        items: itemsPayload,
        customerName: customerName.trim() || 'Counter Guest',
        customerPhone: customerPhone.trim() || '09120000000',
        source: 'POS',
      });

      if (!holdRes.success || !holdRes.reservation) {
        setErrorMessage(holdRes.error || 'Failed to allocate inventory');
        setIsSubmitting(false);
        return;
      }

      // 2. Settle payment immediately via selected POS method
      const payRes = await settlePayment({
        reservationId: holdRes.reservation.id,
        gateway: paymentMethod === 'CASH' ? 'CASH' : 'POS_TERMINAL',
        gatewayRefId: `POS-TERM-${Math.floor(100000 + Math.random() * 900000)}`,
        cardPanMasked: paymentMethod === 'CASH' ? 'CASH-PAYMENT' : '6037-****-****-0199',
      });

      if (!payRes.success) {
        setErrorMessage(payRes.error || 'Payment execution failed');
        setIsSubmitting(false);
        return;
      }

      setLastReceipt({
        orderNumber: holdRes.reservation.orderNumber,
        customerName: holdRes.reservation.customerName,
        totalToman: holdRes.reservation.totalAmountToman,
        items: cartItems,
        timestamp: new Date().toLocaleTimeString(),
        method: paymentMethod,
      });

      clearCart();
      setIsSubmitting(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Counter transaction error');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 py-8 px-4 sm:px-6 max-w-6xl mx-auto">
      {/* POS Device Top Bar */}
      <div className="bg-[var(--cream)] border border-[var(--line)] p-4 flex flex-wrap items-center justify-between gap-4 font-mono-code">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[var(--ink)] text-[var(--cream)]">
            <Tablet className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-base text-[var(--ink)]">
                {t.pos_title}
              </span>
              <span className="text-[10px] px-2 py-0.5 bg-[#ded4b9] text-[var(--ink)] font-bold">
                POS-TEHRAN-PAD-01
              </span>
            </div>
            <p className="text-[11px] text-[var(--ink)]/70">
              {isFa ? 'صندوق رویداد • اتصال برخط به پایگاه داده' : 'Event Counter Station • Live Invariant Engine'}
            </p>
          </div>
        </div>

        {/* Live Remaining & Rush Mode Toggle */}
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 bg-[var(--paper)] border border-[var(--line)] text-xs flex items-center gap-2 text-[var(--ink)]">
            <Wifi className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span>
              {drop?.allocatedAvailable ?? 52} {isFa ? 'ساندویچ باقی‌مانده' : 'portions left'}
            </span>
          </div>

          <button
            onClick={() => setPosRushMode(!posRushMode)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs uppercase font-mono-code font-bold transition-all cursor-pointer ${
              posRushMode
                ? 'bg-[var(--rust)] text-[var(--cream)] shadow-sm'
                : 'bg-[var(--ink)] hover:bg-[var(--olive)] text-[var(--cream)]'
            }`}
          >
            <Zap className={`w-3.5 h-3.5 ${posRushMode ? 'animate-bounce' : ''}`} />
            <span>{t.rush_mode}</span>
          </button>
        </div>
      </div>

      {/* Main Split: Menu Catalog Grid vs Active Ticket Register */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Quick Tap Menu Grid */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {menu.map((item) => {
              const qtyInCart = cart[item.id] || 0;
              return (
                <button
                  key={item.id}
                  onClick={() => addToCart(item.id)}
                  className={`text-left p-4 border transition-all flex flex-col justify-between h-36 relative select-none cursor-pointer ${
                    qtyInCart > 0
                      ? 'bg-[var(--cream)] border-2 border-[var(--rust)] shadow-sm'
                      : 'bg-[var(--cream)] border border-[var(--line)] hover:border-[var(--ink)]'
                  }`}
                >
                  {qtyInCart > 0 && (
                    <span className="absolute top-2 right-2 w-6 h-6 bg-[var(--rust)] text-[var(--cream)] font-mono-code text-xs font-bold flex items-center justify-center">
                      {qtyInCart}
                    </span>
                  )}

                  <div>
                    <span className="text-[10px] uppercase font-bold font-mono-code tracking-wider text-[var(--rust)] block">
                      {item.badge || 'MILO CRAFT'}
                    </span>
                    <h4 className="font-display font-bold text-base text-[var(--ink)] mt-1 line-clamp-1">
                      {isFa ? item.title_fa : item.title_en}
                    </h4>
                    <p className="text-[11px] text-[var(--ink)]/70 line-clamp-1 mt-0.5 font-light">
                      {isFa ? item.subtitle_fa : item.subtitle_en}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[var(--line)] w-full font-mono-code">
                    <span className="text-xs font-bold text-[var(--ink)]">
                      {item.priceToman.toLocaleString()} {t.toman}
                    </span>
                    <span className="text-[11px] font-semibold text-[var(--rust)] flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5" />
                      {isFa ? 'افزودن' : 'Add'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Last Printed Receipt Preview */}
          {lastReceipt && (
            <div className="p-4 bg-[var(--cream)] border border-emerald-600 flex items-center justify-between text-xs text-[var(--ink)] font-mono-code">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold text-emerald-800">
                    {isFa ? 'سفارش ثبت و به آشپزخانه ارسال شد' : 'Order Settled & Sent to KDS'} ({lastReceipt.orderNumber})
                  </span>
                  <p className="text-[11px] text-[var(--ink)]/70">
                    {lastReceipt.customerName} • {lastReceipt.totalToman.toLocaleString()} Toman • {lastReceipt.timestamp}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveSurface('kitchen')}
                className="px-3 py-1.5 bg-[var(--olive)] text-[var(--cream)] font-semibold flex items-center gap-1 text-[11px] uppercase cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isFa ? 'مشاهده در آشپزخانه' : 'View KDS'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Right: Counter Cart & Rapid Payment Panel */}
        <div className="lg:col-span-5 bg-[var(--cream)] border-2 border-[var(--ink)] p-5 space-y-4 font-mono-code text-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
            <h3 className="font-display font-bold text-lg text-[var(--ink)]">
              {isFa ? 'فاکتور صندوق' : 'Active Counter Ticket'}
            </h3>
            {cartItems.length > 0 && (
              <button
                onClick={clearCart}
                className="text-xs text-[var(--rust)] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isFa ? 'پاک کردن' : 'Clear'}</span>
              </button>
            )}
          </div>

          {/* Cart Table */}
          <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
            {cartItems.length === 0 ? (
              <div className="text-center py-8 text-[var(--ink)]/50 font-light">
                {isFa ? 'آیتم‌های سفارش را از پنل سمت چپ لمس فرمایید.' : 'Tap menu items to add to current counter ticket.'}
              </div>
            ) : (
              cartItems.map((entry) => (
                <div
                  key={entry.item.id}
                  className="p-2.5 bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between gap-2"
                >
                  <div className="flex-1">
                    <h5 className="font-bold text-[var(--ink)]">
                      {isFa ? entry.item.title_fa : entry.item.title_en}
                    </h5>
                    <span className="text-[11px] text-[var(--ink)]/70">
                      {entry.item.priceToman.toLocaleString()} {t.toman}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => removeFromCart(entry.item.id)}
                      className="w-6 h-6 bg-[var(--cream)] border border-[var(--line)] hover:bg-[#ded4b9] flex items-center justify-center text-[var(--ink)] cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold text-[var(--rust)] w-4 text-center">
                      {entry.qty}
                    </span>
                    <button
                      onClick={() => addToCart(entry.item.id)}
                      className="w-6 h-6 bg-[var(--cream)] border border-[var(--line)] hover:bg-[#ded4b9] flex items-center justify-center text-[var(--ink)] cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Total Bar */}
          <div className="p-3 bg-[var(--paper)] border border-[var(--line)] flex items-center justify-between">
            <span className="text-xs uppercase font-medium text-[var(--ink)]/70">
              {t.total_amount}
            </span>
            <span className="font-display text-xl font-bold text-[var(--ink)]">
              {cartTotalToman.toLocaleString()} <span className="text-xs font-mono-code font-normal text-[var(--ink)]/70">{t.toman}</span>
            </span>
          </div>

          {errorMessage && (
            <div className="p-2.5 bg-red-100 border border-red-400 text-red-800 text-xs flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Guest Fast Identifiers */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <label className="text-[10px] text-[var(--ink)]/70 block mb-1 uppercase">
                {t.full_name}
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[var(--paper)] border border-[var(--line)] text-xs text-[var(--ink)]"
              />
            </div>

            <div>
              <label className="text-[10px] text-[var(--ink)]/70 block mb-1 uppercase">
                {t.mobile_number}
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[var(--paper)] border border-[var(--line)] text-xs font-mono-code text-[var(--ink)]"
              />
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-1.5 pt-1">
            <label className="text-[10px] text-[var(--ink)]/70 uppercase font-medium block">
              {t.payment_method}
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('POS_TERMINAL')}
                className={`p-2 text-xs font-semibold flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                  paymentMethod === 'POS_TERMINAL'
                    ? 'bg-[var(--ink)] text-[var(--cream)] border-[var(--ink)]'
                    : 'bg-[var(--paper)] text-[var(--ink)]/70 border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span className="text-[10px]">{t.pos_card}</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('CASH')}
                className={`p-2 text-xs font-semibold flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                  paymentMethod === 'CASH'
                    ? 'bg-[var(--ink)] text-[var(--cream)] border-[var(--ink)]'
                    : 'bg-[var(--paper)] text-[var(--ink)]/70 border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span className="text-[10px]">{t.pos_cash}</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('IDPAY')}
                className={`p-2 text-xs font-semibold flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                  paymentMethod === 'IDPAY'
                    ? 'bg-[var(--ink)] text-[var(--cream)] border-[var(--ink)]'
                    : 'bg-[var(--paper)] text-[var(--ink)]/70 border-[var(--line)] hover:text-[var(--ink)]'
                }`}
              >
                <Smartphone className="w-4 h-4" />
                <span className="text-[10px]">{t.pos_card_to_card}</span>
              </button>
            </div>
          </div>

          {/* Action Charge Button */}
          <button
            onClick={handleCharge}
            disabled={isSubmitting || cartItems.length === 0}
            className="w-full py-3 font-bold text-xs uppercase font-mono-code bg-[var(--rust)] text-[var(--cream)] hover:bg-[#9f4129] disabled:opacity-40 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>{isFa ? 'در حال ثبت سفارش...' : 'Processing Transaction...'}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {t.fast_checkout} ({cartTotalToman.toLocaleString()} {t.toman})
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
