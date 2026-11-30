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
  TrendingUp,
  TrendingDown,
  Trophy,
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

function NetEarningsDiff({ market, best }: { market: { netEarnings: number; isRecommended: boolean }; best: { netEarnings: number } }) {
  if (market.isRecommended) return null;
  const diff = market.netEarnings - best.netEarnings;
  const pct  = best.netEarnings !== 0 ? Math.abs(Math.round((diff / best.netEarnings) * 100)) : 0;
  return (
    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-full px-1.5 py-0.5">
      <TrendingDown className="h-2.5 w-2.5" />
      −{pct}%
    </span>
  );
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
    setExpandedCardId(prev => (prev === id ? null : id));
  };

  // Sort so recommended is first
  const sortedMarkets = [...result.markets].sort((a, b) =>
    b.isRecommended ? 1 : a.isRecommended ? -1 : b.netEarnings - a.netEarnings
  );
  const maxNet = Math.max(...result.markets.map(m => m.netEarnings));

  return (
    <section aria-label={t.comparisonTitle} className="space-y-6 animate-fade-in-up">

      {/* ── Hero Recommended Card ── */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-emerald-500 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 p-6 sm:p-8 shadow-lg shadow-emerald-200/40 text-white">
        {/* Background decorations */}
        <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-white/5 translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold tracking-wide text-emerald-950">
              <Trophy className="h-3.5 w-3.5" />
              {t.bestChoiceTitle}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {result.recommended.name}
            </h2>
            <p className="flex items-center gap-2 text-sm text-emerald-200 font-medium">
              <MapPin className="h-4 w-4 shrink-0 text-emerald-300" />
              {result.recommended.location} • {result.recommended.distanceKm} {t.kmAway}
            </p>
          </div>

          {/* Net Earnings Callout */}
          <div className="flex flex-col items-start sm:items-end gap-1 rounded-2xl bg-white/10 backdrop-blur border border-white/20 px-5 py-4">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-200">{t.netEarningsLabel}</span>
            <span className="text-3xl sm:text-4xl font-extrabold text-white leading-none">
              {formatINR(result.recommended.netEarnings)}
            </span>
            <div className="flex items-center gap-1.5 mt-1">
              <TrendingUp className="h-3.5 w-3.5 text-amber-300" />
              <span className="text-xs text-emerald-200 font-medium">
                {result.quantityKg} {t.kgUnit} {result.crop.names[lang]}
              </span>
            </div>
          </div>
        </div>

        {/* Explanation */}
        <div className="relative z-10 mt-5 rounded-2xl bg-white/10 backdrop-blur border border-white/15 p-4 text-sm leading-relaxed text-emerald-50">
          <p>{result.explanation[lang]}</p>
        </div>

        {/* Spoken Summary + Replay Button */}
        <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/8 border border-white/15 px-4 py-3">
          <p className="text-xs sm:text-sm text-emerald-100 italic flex-1 min-w-[200px]">
            "{result.spokenSummary[lang]}"
          </p>
          {isSpeaking ? (
            <button
              type="button"
              onClick={onStopSpeaking}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-600 active:scale-[0.99] transition cursor-pointer"
            >
              <Square className="h-4 w-4 fill-current" />
              <span>{t.stopSpeaking}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onReplayRecommendation}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/25 active:scale-[0.99] transition cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              <span>{t.hearAgain}</span>
            </button>
          )}
        </div>
      </div>

      {/* ── 3-Mandi Comparison Grid ── */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-lg sm:text-xl font-bold text-stone-900 flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-emerald-600" />
            <span>{t.comparisonTitle}</span>
          </h3>
          <span className="text-xs font-semibold text-amber-800 bg-amber-100 border border-amber-200 px-3 py-1 rounded-full">
            {t.sampleDataBadge} • {result.quantityKg} {t.kgUnit} {result.crop.names[lang]}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {sortedMarkets.map((market, rank) => {
            const isExpanded  = expandedCardId === market.id;
            const earningsPct = maxNet > 0 ? Math.round((market.netEarnings / maxNet) * 100) : 0;

            return (
              <article
                key={market.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition shadow-sm card-hover ${
                  market.isRecommended
                    ? 'border-2 border-emerald-500 bg-white ring-4 ring-emerald-50'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div>
                  {/* Rank badge */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      {market.isRecommended ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-extrabold text-white mb-2">
                          <Award className="h-3 w-3" />
                          {t.recommendedBadge}
                        </span>
                      ) : (
                        <span className={`inline-flex items-center gap-1 rounded-full text-xs font-bold px-2.5 py-1 mb-2 ${
                          rank === 1 ? 'bg-sky-100 text-sky-700' : 'bg-stone-100 text-stone-600'
                        }`}>
                          #{rank + 1} {rank === 1 ? 'Runner-Up' : 'Option'}
                        </span>
                      )}
                      <h4 className="text-base sm:text-lg font-bold text-stone-900 leading-snug">{market.name}</h4>
                      <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1">
                        <Truck className="h-3.5 w-3.5 shrink-0" />
                        {market.distanceKm} {t.kmAway} • {market.location}
                      </p>
                    </div>
                    <NetEarningsDiff market={market} best={result.recommended} />
                  </div>

                  {/* Net earnings progress bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-[10px] text-stone-500 mb-1 font-medium">
                      <span>Earnings potential</span>
                      <span>{earningsPct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full profit-bar ${market.isRecommended ? 'bg-gradient-to-r from-emerald-400 to-emerald-600' : 'bg-gradient-to-r from-stone-300 to-stone-400'}`}
                        style={{ width: `${earningsPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Key Metrics */}
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between py-1.5 border-b border-stone-100">
                      <span className="text-stone-500">{t.modalPriceLabel}</span>
                      <span className="font-bold text-stone-900">
                        {formatINR(market.modalPrice)}{' '}
                        <span className="text-xs font-normal text-stone-400">{t.perQuintal}</span>
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-stone-400">
                      <span>{t.priceRangeLabel}</span>
                      <span className="font-medium text-stone-500">
                        {formatINR(market.minPrice)} – {formatINR(market.maxPrice)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-stone-100">
                      <span className="text-stone-500">{t.grossRevenueLabel}</span>
                      <span className="font-semibold text-stone-800">{formatINR(market.grossRevenue)}</span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-stone-100">
                      <span className="text-stone-500">{t.totalExpensesLabel}</span>
                      <span className="font-semibold text-rose-600">− {formatINR(market.totalExpenses)}</span>
                    </div>

                    <div className={`flex items-center justify-between rounded-xl px-3 py-2.5 ${
                      market.isRecommended ? 'bg-emerald-50 border border-emerald-200' : 'bg-stone-50 border border-stone-200'
                    }`}>
                      <span className="font-bold text-stone-800">{t.netEarningsLabel}</span>
                      <span className={`text-lg font-extrabold ${market.isRecommended ? 'text-emerald-700' : 'text-stone-800'}`}>
                        {formatINR(market.netEarnings)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Expandable Expense Breakdown */}
                <div className="mt-4 pt-3 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => toggleBreakdown(market.id)}
                    aria-expanded={isExpanded}
                    className="w-full flex items-center justify-between text-xs font-semibold text-emerald-700 hover:text-emerald-950 py-1 cursor-pointer transition"
                  >
                    <span>{t.expenseBreakdownTitle}</span>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>

                  {isExpanded && (
                    <dl className="mt-2 space-y-1.5 rounded-xl bg-stone-50 border border-stone-100 p-3 text-xs text-stone-600 animate-fade-in-up">
                      {[
                        { label: t.transportLabel,     val: market.transportCost },
                        { label: t.loadingLabel,       val: market.loadingCost   },
                        { label: t.marketFeesLabel,    val: market.marketFees    },
                        { label: t.otherExpensesLabel, val: market.otherExpenses },
                      ].map(({ label, val }) => (
                        <div key={label} className="flex justify-between">
                          <dt>{label}</dt>
                          <dd className="font-semibold text-stone-700">{formatINR(val)}</dd>
                        </div>
                      ))}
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
