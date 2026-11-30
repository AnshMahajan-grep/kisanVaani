import { useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronUp,
  MapPin,
  Volume2,
  Square,
  IndianRupee,
  Truck,
} from 'lucide-react';
import type { ComparisonResult, LanguageCode } from '../types/kisanvaani';
import type { UIStrings } from '../i18n/translations';
import { formatINR } from '../utils/mandiEngine';

interface MandiComparisonSectionProps {
  result: ComparisonResult;
  lang: LanguageCode;
  t: UIStrings;
  isSpeaking: boolean;
  onReplayRecommendation: () => void;
  onStopSpeaking: () => void;
}

export function MandiComparisonSection({
  result,
  lang,
  t,
  isSpeaking,
  onReplayRecommendation,
  onStopSpeaking,
}: MandiComparisonSectionProps) {
  const [expandedCardId, setExpandedCardId] = useState<string | null>(result.recommended.id);

  const toggleBreakdown = (id: string) => {
    setExpandedCardId((prev) => (prev === id ? null : id));
  };

  return (
    <section aria-label={t.comparisonTitle} className="space-y-6">
      {/* Recommended Mandi Highlight Card */}
      <div className="rounded-3xl border-2 border-emerald-600 bg-gradient-to-br from-emerald-50 via-white to-amber-50/40 p-5 sm:p-7 shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-3 py-1 text-xs font-bold tracking-wide text-white">
              <Award className="h-3.5 w-3.5" />
              <span>{t.bestChoiceTitle}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-emerald-950 pt-1">
              {result.recommended.name}
            </h2>
            <p className="flex items-center gap-1.5 text-sm text-emerald-800 font-medium">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>
                {result.recommended.location} • {result.recommended.distanceKm} {t.kmAway}
              </span>
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1 rounded-2xl bg-white/90 border border-emerald-200 px-4 py-3 shadow-xs">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              {t.netEarningsLabel}
            </span>
            <span className="text-2xl sm:text-3xl font-extrabold text-emerald-800">
              {formatINR(result.recommended.netEarnings)}
            </span>
            <span className="inline-flex items-center rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">
              {t.sampleDataBadge}
            </span>
          </div>
        </div>

        {/* Explanation */}
        <div className="mt-4 rounded-2xl bg-white/85 border border-emerald-100 p-4 text-sm sm:text-base leading-relaxed text-stone-800">
          <p>{result.explanation[lang]}</p>
        </div>

        {/* Spoken Recommendation + Replay */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-900/5 border border-emerald-200/80 px-4 py-3">
          <p className="text-xs sm:text-sm text-emerald-950 italic flex-1 min-w-[220px]">
            “{result.spokenSummary[lang]}”
          </p>
          {isSpeaking ? (
            <button
              type="button"
              onClick={onStopSpeaking}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-rose-700 active:scale-[0.99] transition cursor-pointer"
            >
              <Square className="h-4 w-4 fill-current" />
              <span>{t.stopSpeaking}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onReplayRecommendation}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-800 active:scale-[0.99] transition cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>{t.hearAgain}</span>
            </button>
          )}
        </div>
      </div>

      {/* 3 Nearby Mandis Comparison Grid */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-lg sm:text-xl font-bold text-stone-900 flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-emerald-700" />
            <span>{t.comparisonTitle}</span>
          </h3>
          <span className="text-xs font-semibold text-amber-800 bg-amber-100 border border-amber-200 px-2.5 py-1 rounded-full">
            {t.sampleDataBadge} • {result.quantityKg} {t.kgUnit} {result.crop.names[lang]}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {result.markets.map((market) => {
            const isExpanded = expandedCardId === market.id;
            return (
              <article
                key={market.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition shadow-xs ${
                  market.isRecommended
                    ? 'border-2 border-emerald-600 bg-white ring-2 ring-emerald-100'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {market.isRecommended && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 mb-1.5">
                          <Award className="h-3 w-3" />
                          {t.recommendedBadge}
                        </span>
                      )}
                      <h4 className="text-base sm:text-lg font-bold text-stone-900 leading-snug">
                        {market.name}
                      </h4>
                      <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                        <Truck className="h-3.5 w-3.5" />
                        <span>
                          {market.distanceKm} {t.kmAway} • {market.location}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Key Metrics */}
                  <div className="mt-4 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between py-1.5 border-b border-stone-100">
                      <span className="text-stone-600">{t.modalPriceLabel}</span>
                      <span className="font-bold text-stone-900">
                        {formatINR(market.modalPrice)}{' '}
                        <span className="text-xs font-normal text-stone-500">{t.perQuintal}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span>{t.priceRangeLabel}</span>
                      <span>
                        {formatINR(market.minPrice)} – {formatINR(market.maxPrice)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-stone-100">
                      <span className="text-stone-600">{t.grossRevenueLabel}</span>
                      <span className="font-semibold text-stone-900">
                        {formatINR(market.grossRevenue)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-stone-100">
                      <span className="text-stone-600">{t.totalExpensesLabel}</span>
                      <span className="font-semibold text-rose-700">
                        − {formatINR(market.totalExpenses)}
                      </span>
                    </div>

                    <div
                      className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${
                        market.isRecommended ? 'bg-emerald-50' : 'bg-stone-50'
                      }`}
                    >
                      <span className="font-bold text-stone-800">{t.netEarningsLabel}</span>
                      <span
                        className={`text-lg font-extrabold ${
                          market.isRecommended ? 'text-emerald-700' : 'text-stone-900'
                        }`}
                      >
                        {formatINR(market.netEarnings)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expandable Expense Breakdown */}
                <div className="mt-4 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => toggleBreakdown(market.id)}
                    aria-expanded={isExpanded}
                    className="w-full flex items-center justify-between text-xs font-semibold text-emerald-800 hover:text-emerald-950 py-1 cursor-pointer"
                  >
                    <span>{t.expenseBreakdownTitle}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>

                  {isExpanded && (
                    <dl className="mt-2 space-y-1.5 rounded-xl bg-stone-50 p-3 text-xs text-stone-700">
                      <div className="flex justify-between">
                        <dt>{t.transportLabel}</dt>
                        <dd className="font-medium">{formatINR(market.transportCost)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>{t.loadingLabel}</dt>
                        <dd className="font-medium">{formatINR(market.loadingCost)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>{t.marketFeesLabel}</dt>
                        <dd className="font-medium">{formatINR(market.marketFees)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt>{t.otherExpensesLabel}</dt>
                        <dd className="font-medium">{formatINR(market.otherExpenses)}</dd>
                      </div>
                    </dl>
                  )}

                  <p className="mt-2 text-[11px] text-stone-400">{market.lastUpdated}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
