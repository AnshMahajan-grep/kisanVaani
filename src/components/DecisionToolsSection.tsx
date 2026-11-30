import { useState } from 'react';
import {
  Calculator,
  CloudRain,
  Sun,
  ThermometerSun,
  TrendingUp,
  TrendingDown,
  Minus,
  IndianRupee,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import dataset from '../data/mandis.json';
import type { ComparisonResult, LanguageCode, MandiDataset } from '../types/kisanvaani';
import type { UIStrings } from '../i18n/translations';
import { formatINR } from '../utils/mandiEngine';

const typedDataset = dataset as MandiDataset;

interface DecisionToolsSectionProps {
  result: ComparisonResult;
  lang: LanguageCode;
  t: UIStrings;
}

export function DecisionToolsSection({ result, lang, t }: DecisionToolsSectionProps) {
  const [desiredProfit, setDesiredProfit] = useState<number>(2000);
  const [weatherId,     setWeatherId]     = useState<string>(typedDataset.weatherScenarios[0].id);

  const { crop, quantityKg, recommended } = result;

  // ── MSP calculation ──
  const requiredGross            = recommended.totalExpenses + Math.max(0, desiredProfit);
  const requiredPricePerQuintal  = quantityKg > 0 ? Math.round((requiredGross / quantityKg) * 100) : 0;
  const isCoveredByBestMandi     = recommended.modalPrice >= requiredPricePerQuintal;
  const gap                      = requiredPricePerQuintal - recommended.modalPrice;

  // ── 7-day trend ──
  const trend   = crop.sampleTrend7d;
  const minT    = Math.min(...trend);
  const maxT    = Math.max(...trend);
  const rangeT  = Math.max(1, maxT - minT);
  const W = 220, H = 54;

  const svgPoints = trend
    .map((val, idx) => {
      const x = (idx / Math.max(1, trend.length - 1)) * W;
      const y = H - 6 - ((val - minT) / rangeT) * (H - 14);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const delta   = trend[trend.length - 1] - trend[0];
  const isUp    = delta > 50;
  const isDown  = delta < -50;

  const TrendIcon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;
  const trendColor = isUp ? '#059669' : isDown ? '#dc2626' : '#d97706';

  const sellBadge   = crop.sellAdviceKey === 'sell_now' ? t.sellNowBadge : crop.sellAdviceKey === 'flexible' ? t.flexibleBadge : t.canWaitBadge;
  const sellDesc    = crop.sellAdviceKey === 'sell_now' ? t.sellNowDesc  : crop.sellAdviceKey === 'flexible' ? t.flexibleDesc  : t.canWaitDesc;
  const sellBadgeCls = crop.sellAdviceKey === 'sell_now'
    ? 'bg-amber-100 text-amber-900 border-amber-300'
    : crop.sellAdviceKey === 'flexible'
      ? 'bg-sky-100 text-sky-900 border-sky-300'
      : 'bg-emerald-100 text-emerald-900 border-emerald-300';

  const activeWeather = typedDataset.weatherScenarios.find(w => w.id === weatherId) ?? typedDataset.weatherScenarios[0];

  const impactColors = {
    favorable: 'border-emerald-400 bg-emerald-900/5',
    caution:   'border-amber-400 bg-amber-900/5',
    urgent:    'border-rose-400 bg-rose-900/5',
  };

  return (
    <section aria-label={t.toolsSectionTitle} className="space-y-4 animate-fade-in-up">
      <h3 className="text-lg sm:text-xl font-bold text-stone-900 flex items-center gap-2">
        <span className="h-1 w-6 rounded-full bg-emerald-500 inline-block" />
        {t.toolsSectionTitle}
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* ── 1. Sell Now vs Wait ── */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col gap-4 card-hover">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-stone-900 flex items-center gap-2 text-sm sm:text-base">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                {t.sellNowVsWaitTitle}
              </h4>
            </div>
            <p className="text-[10px] font-bold tracking-wide text-amber-700 mt-1 uppercase">
              {t.illustrativeLabel}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${sellBadgeCls}`}>
                {sellBadge}
              </span>
              <span className="text-xs text-stone-500">
                {t.perishabilityLabel}: <strong className="capitalize">{crop.perishability}</strong>
                {' '}•{' '}
                {t.shelfLifeLabel}: <strong>~{crop.shelfLifeDays} {t.daysLabel}</strong>
              </span>
            </div>

            <p className="mt-3 text-xs sm:text-sm text-stone-700 leading-relaxed">{sellDesc}</p>
          </div>

          {/* Enhanced sparkline */}
          <div className="rounded-xl bg-stone-50 border border-stone-100 p-3">
            <div className="flex items-center justify-between text-[11px] text-stone-500 mb-2">
              <span className="font-semibold flex items-center gap-1">
                <TrendIcon className="h-3.5 w-3.5" style={{ color: trendColor }} />
                {t.trend7dLabel}
              </span>
              <span className="font-bold text-stone-700">
                {formatINR(minT)} → {formatINR(maxT)}
              </span>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={trendColor} stopOpacity="0.2" />
                  <stop offset="100%" stopColor={trendColor} stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Area fill */}
              <polygon
                points={`0,${H} ${svgPoints} ${W},${H}`}
                fill="url(#trendGrad)"
              />
              {/* Line */}
              <polyline
                fill="none"
                stroke={trendColor}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={svgPoints}
              />
              {/* Data dots */}
              {trend.map((val, idx) => {
                const x = (idx / Math.max(1, trend.length - 1)) * W;
                const y = H - 6 - ((val - minT) / rangeT) * (H - 14);
                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={y}
                    r={idx === trend.length - 1 ? 4 : 2.5}
                    fill={idx === trend.length - 1 ? trendColor : 'white'}
                    stroke={trendColor}
                    strokeWidth="1.5"
                  />
                );
              })}
            </svg>

            {/* Delta badge */}
            <div className="flex justify-end mt-1">
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                isUp ? 'bg-emerald-100 text-emerald-800' : isDown ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {isUp ? '+' : ''}{delta} ₹/qtl this week
              </span>
            </div>
          </div>
        </div>

        {/* ── 2. Minimum Selling Price Calculator ── */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col gap-4 card-hover">
          <div>
            <h4 className="font-bold text-stone-900 flex items-center gap-2 text-sm sm:text-base">
              <Calculator className="h-4 w-4 text-emerald-600" />
              {t.mspCalcTitle}
            </h4>
            <p className="text-[11px] text-stone-400 mt-0.5">
              {recommended.name} ({quantityKg} {t.kgUnit})
            </p>
          </div>

          <div>
            <label htmlFor="desired-profit-input" className="block text-xs font-semibold text-stone-700 mb-1.5">
              {t.desiredProfitLabel}
            </label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
              <input
                id="desired-profit-input"
                type="number"
                min={0}
                step={500}
                value={desiredProfit}
                onChange={e => setDesiredProfit(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-stone-200 bg-stone-50 pl-8 pr-3 py-2.5 text-sm font-bold text-stone-900 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-100 transition"
              />
            </div>

            {/* Quick presets */}
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {[500, 1000, 2000, 5000].map(preset => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDesiredProfit(preset)}
                  className={`text-[10px] font-bold px-2 py-1 rounded-lg border transition cursor-pointer ${
                    desiredProfit === preset
                      ? 'bg-emerald-700 text-white border-emerald-700'
                      : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
                  }`}
                >
                  ₹{(preset / 1000).toFixed(preset < 1000 ? 0 : 1)}k
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-100">
              <span className="text-stone-600 text-xs font-semibold">{t.requiredMinPriceLabel}</span>
              <span className="font-extrabold text-stone-900">
                {formatINR(requiredPricePerQuintal)} <span className="text-xs text-stone-400 font-normal">{t.perQuintal}</span>
              </span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-100">
              <span className="text-stone-500 text-xs">{t.currentBestModalLabel}</span>
              <span className="font-semibold text-stone-700">
                {formatINR(recommended.modalPrice)} <span className="text-xs text-stone-400 font-normal">{t.perQuintal}</span>
              </span>
            </div>
          </div>

          <div className={`rounded-xl p-3 text-xs font-medium flex items-start gap-2 ${
            isCoveredByBestMandi
              ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
              : 'bg-amber-50 text-amber-900 border border-amber-200'
          }`}>
            {isCoveredByBestMandi ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 mt-0.5 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
            )}
            <div>
              {isCoveredByBestMandi ? t.mspSafeNote : t.mspAboveWarning}
              {!isCoveredByBestMandi && (
                <p className="mt-0.5 font-bold text-amber-800">
                  Gap: {formatINR(gap)}/qtl above best mandi rate
                </p>
              )}
            </div>
          </div>
        </div>

        {/* ── 3. Weather Awareness ── */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col gap-4 card-hover">
          <div>
            <h4 className="font-bold text-stone-900 flex items-center gap-2 text-sm sm:text-base">
              <CloudRain className="h-4 w-4 text-emerald-600" />
              {t.weatherTitle}
            </h4>
            <p className="text-[10px] font-bold tracking-wide text-amber-700 mt-1 uppercase">{t.weatherSampleLabel}</p>
          </div>

          {/* Scenario selector */}
          <div className="flex flex-wrap gap-1.5">
            {typedDataset.weatherScenarios.map(scenario => (
              <button
                key={scenario.id}
                type="button"
                onClick={() => setWeatherId(scenario.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  scenario.id === activeWeather.id
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {scenario.condition[lang]}
              </button>
            ))}
          </div>

          {/* Weather stats */}
          <div className={`rounded-xl border p-3 ${impactColors[activeWeather.impactTag]}`}>
            <div className="flex items-center gap-4 text-sm text-stone-700">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                {activeWeather.id === 'light_rain' ? (
                  <CloudRain className="h-5 w-5 text-sky-500" />
                ) : activeWeather.id === 'heatwave' ? (
                  <ThermometerSun className="h-5 w-5 text-orange-500" />
                ) : (
                  <Sun className="h-5 w-5 text-amber-500" />
                )}
                <span className="text-lg font-extrabold">{activeWeather.temperatureC}°C</span>
              </span>
              <div className="flex flex-col gap-0.5 text-xs text-stone-600">
                <span>{t.rainChanceLabel}: <strong>{activeWeather.rainChancePercent}%</strong></span>
                <span>{t.humidityLabel}: <strong>{activeWeather.humidityPercent}%</strong></span>
              </div>
            </div>

            {/* Impact tag */}
            <div className="mt-2">
              <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${
                activeWeather.impactTag === 'favorable' ? 'bg-emerald-200 text-emerald-800' :
                activeWeather.impactTag === 'caution'   ? 'bg-amber-200 text-amber-800' :
                                                          'bg-rose-200 text-rose-800'
              }`}>
                {activeWeather.impactTag}
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
            {activeWeather.advisory[lang]}
          </p>
        </div>
      </div>
    </section>
  );
}
