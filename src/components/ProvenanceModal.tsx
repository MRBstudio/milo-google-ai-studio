import React from 'react';
import { useMilo } from '../context/MiloContext.js';
import { X, MapPin, Sparkles, ShieldAlert, Leaf } from 'lucide-react';

export const ProvenanceModal: React.FC = () => {
  const { language, t, selectedItemForProvenance, setSelectedItemForProvenance } = useMilo();

  if (!selectedItemForProvenance) return null;

  const item = selectedItemForProvenance;
  const isFa = language === 'fa';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-[var(--cream)] border-2 border-[var(--ink)] shadow-2xl overflow-hidden text-[var(--ink)]">
        {/* Header Banner */}
        <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-[var(--olive)]">
          <img
            src={item.imageUrl}
            alt={isFa ? item.title_fa : item.title_en}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--cream)] via-transparent to-transparent" />
          
          <button
            onClick={() => setSelectedItemForProvenance(null)}
            className="absolute top-3 right-3 p-1.5 bg-[var(--ink)] text-[var(--cream)] hover:bg-[var(--rust)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6">
            <span className="inline-block px-2 py-0.5 text-[10px] font-mono-code font-bold bg-[var(--rust)] text-[var(--cream)] uppercase tracking-wider mb-1">
              {item.badge || 'MILO ARTISAN SELECTION'}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink)]">
              {isFa ? item.title_fa : item.title_en}
            </h2>
            <p className="text-xs text-[var(--ink)]/80 mt-0.5 font-light">
              {isFa ? item.subtitle_fa : item.subtitle_en}
            </p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 max-h-[65vh] overflow-y-auto font-mono-code text-xs">
          {/* Editorial Story */}
          <div className="space-y-2 bg-[var(--paper)] p-4 border border-[var(--line)]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--rust)]">
              <Sparkles className="w-4 h-4 text-[#e9a645]" />
              <span>{isFa ? 'روایت آشپزی و خلق طعم' : 'The Culinary Story'}</span>
            </div>
            <p className="text-xs font-body text-[var(--ink)]/90 leading-relaxed font-light">
              {isFa ? item.story_fa : item.story_en}
            </p>
          </div>

          {/* Provenance Map & List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink)] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[var(--rust)]" />
              <span>{isFa ? 'اصالت مزارع و دست‌چین مواد اولیه' : 'Terroir & Sourcing Provenance'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {item.provenance.map((p, idx) => (
                <div
                  key={idx}
                  className="p-3.5 bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[var(--ink)]">
                        {isFa ? p.ingredient_fa : p.ingredient_en}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 bg-[#ded4b9] text-[var(--rust)] font-mono-code font-bold">
                        {isFa ? p.origin_fa : p.origin_en}
                      </span>
                    </div>
                    <p className="text-[11px] font-body text-[var(--ink)]/80 mt-1.5 font-light leading-relaxed">
                      {isFa ? p.notes_fa : p.notes_en}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Allergens & Dietary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--line)]">
            <div>
              <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5 mb-2">
                <ShieldAlert className="w-3.5 h-3.5 text-[var(--rust)]" />
                {t.allergens}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {item.allergens.length > 0 ? (
                  item.allergens.map((alg, i) => (
                    <span
                      key={i}
                      className="text-xs px-2 py-0.5 bg-[var(--paper)] text-[var(--ink)] border border-[var(--line)]"
                    >
                      {alg}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[var(--ink)]/50">{isFa ? 'فاقد آلرژن شایع' : 'No major allergens listed'}</span>
                )}
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-1.5 mb-2">
                <Leaf className="w-3.5 h-3.5 text-[var(--olive)]" />
                {isFa ? 'ویژگی‌های پخت' : 'Craft Characteristics'}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {item.dietary.map((d, i) => (
                  <span
                    key={i}
                    className="text-xs px-2 py-0.5 bg-[var(--olive)] text-[var(--cream)]"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Button */}
        <div className="p-4 bg-[var(--paper)] border-t border-[var(--line)] flex justify-end">
          <button
            onClick={() => setSelectedItemForProvenance(null)}
            className="px-5 py-2 text-xs font-mono-code uppercase font-bold bg-[var(--ink)] text-[var(--cream)] hover:bg-[var(--olive)] transition-colors cursor-pointer"
          >
            {isFa ? 'بستن' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
