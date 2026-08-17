import React, { useState } from 'react';
import { useMilo } from '../context/MiloContext.js';
import {
  ChefHat,
  Clock,
  ArrowRight,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { KitchenStatus } from '../types/index.js';

export const KitchenView: React.FC = () => {
  const { language, t, kitchenTickets, updateTicketStatus } = useMilo();
  const [filter, setFilter] = useState<'ALL' | KitchenStatus>('ALL');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const isFa = language === 'fa';

  const filteredTickets = kitchenTickets.filter((ticket) => {
    if (filter === 'ALL') return true;
    return ticket.status === filter;
  });

  const getStatusStyle = (status: KitchenStatus) => {
    switch (status) {
      case 'WAITING':
        return 'border-[var(--line)] bg-[var(--cream)] text-[var(--ink)]';
      case 'PREPARING':
        return 'border-amber-500 bg-amber-50 text-[var(--ink)]';
      case 'READY':
        return 'border-emerald-600 bg-emerald-50 text-[var(--ink)]';
      case 'COLLECTED':
        return 'border-[var(--line)] bg-[var(--paper)] text-[var(--ink)] opacity-60';
    }
  };

  const getNextStatus = (current: KitchenStatus): KitchenStatus | null => {
    if (current === 'WAITING') return 'PREPARING';
    if (current === 'PREPARING') return 'READY';
    if (current === 'READY') return 'COLLECTED';
    return null;
  };

  const getActionButtonLabel = (current: KitchenStatus) => {
    if (current === 'WAITING') return t.btn_start_prep;
    if (current === 'PREPARING') return t.btn_mark_ready;
    if (current === 'READY') return t.btn_collected;
    return null;
  };

  return (
    <div className="space-y-6 py-8 px-4 sm:px-6 max-w-6xl mx-auto font-mono-code">
      {/* Kitchen Station Header */}
      <div className="bg-[var(--cream)] border border-[var(--line)] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[var(--ink)] text-[var(--cream)]">
            <ChefHat className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-lg text-[var(--ink)]">
                {t.kitchen_title}
              </h2>
              <span className="text-[10px] px-2 py-0.5 bg-[#ded4b9] text-[var(--ink)] font-bold">
                {kitchenTickets.filter((t) => t.status !== 'COLLECTED').length} Active Orders
              </span>
            </div>
            <p className="text-[11px] text-[var(--ink)]/70">
              {isFa
                ? 'مدیریت خط آماده‌سازی، کنترل دمای نان و هماهنگی با ایستگاه تحویل'
                : 'Assembly line expediter, baking timing & collection pass coordination'}
            </p>
          </div>
        </div>

        {/* Filter Pills & Audio Toggle */}
        <div className="flex items-center gap-2">
          {(['ALL', 'WAITING', 'PREPARING', 'READY', 'COLLECTED'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1 text-xs font-bold uppercase transition-all cursor-pointer ${
                filter === st
                  ? 'bg-[var(--rust)] text-[var(--cream)]'
                  : 'bg-[var(--paper)] text-[var(--ink)]/70 hover:text-[var(--ink)] border border-[var(--line)]'
              }`}
            >
              {st}
            </button>
          ))}

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-1.5 bg-[var(--paper)] text-[var(--ink)]/70 hover:text-[var(--ink)] border border-[var(--line)] cursor-pointer"
            title="Toggle Kitchen Chime"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-[var(--rust)]" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Ticket Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTickets.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-[var(--cream)] border border-[var(--line)] text-[var(--ink)]/60 text-xs">
            {isFa ? 'هیچ سفارش فعالی در این وضعیت وجود ندارد.' : 'No orders in this state.'}
          </div>
        ) : (
          filteredTickets.map((ticket) => {
            const next = getNextStatus(ticket.status);
            const btnLabel = getActionButtonLabel(ticket.status);

            return (
              <div
                key={ticket.id}
                id={`kds-ticket-${ticket.orderNumber}`}
                className={`p-5 border-2 transition-all flex flex-col justify-between space-y-4 shadow-sm ${getStatusStyle(
                  ticket.status
                )}`}
              >
                {/* Top Ticket Header */}
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-bold text-[var(--rust)]">
                        {ticket.orderNumber}
                      </span>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 bg-[var(--ink)] text-[var(--cream)]">
                        {ticket.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[11px] text-[var(--ink)]/70">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(ticket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  {/* Guest Name & Notes */}
                  <div className="pt-2.5 pb-2">
                    <span className="font-display font-bold text-base text-[var(--ink)] block">
                      {ticket.customerName}
                    </span>
                    {ticket.notes && (
                      <p className="text-[11px] text-[var(--rust)] bg-[var(--paper)] p-1.5 mt-1 border border-[var(--line)]">
                        Note: {ticket.notes}
                      </p>
                    )}
                  </div>

                  {/* Order Items Table */}
                  <div className="space-y-1.5 pt-2">
                    {ticket.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center text-xs py-1 border-b border-[var(--line)] text-[var(--ink)]"
                      >
                        <span className="font-medium">
                          {isFa ? item.title_fa : item.title_en}
                        </span>
                        <span className="font-bold text-xs bg-[var(--paper)] px-2 py-0.5 text-[var(--rust)] border border-[var(--line)]">
                          x{item.quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bump Bar Action Button */}
                {next && btnLabel && (
                  <div className="pt-2">
                    <button
                      onClick={() => updateTicketStatus(ticket.id, next)}
                      className={`w-full py-2.5 font-bold text-xs uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm ${
                        ticket.status === 'WAITING'
                          ? 'bg-[var(--ink)] hover:bg-[var(--olive)] text-[var(--cream)]'
                          : ticket.status === 'PREPARING'
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                          : 'bg-[var(--rust)] hover:bg-[#9f4129] text-[var(--cream)]'
                      }`}
                    >
                      <span>{btnLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
