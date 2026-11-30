import { useState } from 'react';
import { Calculator, CloudRain, Sun, ThermometerSun, TrendingUp } from 'lucide-react';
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
  const [weatherId, setWeatherId] = useState<string>(typedDataset.weatherScenarios[0].id);

  const { crop, quantityKg, recommended } = result;

  // Minimum Selling Price calculation
  // Required Gross = Total Expenses + Desired Profit
  // Required Price per Quintal = (Required Gross / quantityKg) * 100
  const requiredGross = recommended.totalExpenses + Math.max(0, desiredProfit);
  const requiredPricePerQuintal =
    quantityKg > 0 ? Math.round((requiredGross / quantityKg) * 100) : 0;
  const isCoveredByBestMandi = recommended.modalPrice >= requiredPricePerQuintal;

  // 7-day trend SVG points
  const trend = crop.sampleTrend7d;
  const minT = Math.min(...trend);
  const maxT = Math.max(...trend);
  const rangeT = Math.max(1, maxT - minT);
  const svgPoints = trend
    .map((val, idx) => {
      const x = (idx / Math.max(1, trend.length - 1)) * 200;
      const y = 44 - ((val - minT) / rangeT) * 34;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const sellBadge =
    crop.sellAdviceKey === 'sell_now'
      ? t.sellNowBadge
      : crop.sellAdviceKey === 'flexible'
        ? t.flexibleBadge
        : t.canWaitBadge;

  const sellDesc =
    crop.sellAdviceKey === 'sell_now'
      ? t.sellNowDesc
      : crop.sellAdviceKey === 'flexible'
        ? t.flexibleDesc
        : t.canWaitDesc;

  const sellBadgeClass =
    crop.sellAdviceKey === 'sell_now'
      ? 'bg-amber-100 text-amber-900 border-amber-300'
      : crop.sellAdviceKey === 'flexible'
        ? 'bg-sky-100 text-sky-900 border-sky-300'
        : 'bg-emerald-100 text-emerald-900 border-emerald-300';

  const activeWeather =
    typedDataset.weatherScenarios.find((w) => w.id === weatherId) ??
    typedDataset.weatherScenarios[0];

  return (
    <section aria-label={t.toolsSectionTitle} className="space-y-4">
      <h3 className="text-lg sm:text-xl font-bold text-stone-900">{t.toolsSectionTitle}</h3>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 1. Sell Now vs Wait */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-stone-900 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-700" />
                <span>{t.sellNowVsWaitTitle}</span>
              </h4>
            </div>
            <p className="text-[11px] font-semibold text-amber-800 mt-1">{t.illustrativeLabel}</p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${sellBadgeClass}`}>
                {sellBadge}
              </span>
              <span className="text-xs text-stone-600">
                {t.perishabilityLabel}: <strong className="capitalize">{crop.perishability}</strong> •{' '}
                {t.shelfLifeLabel}: <strong>~{crop.shelfLifeDays} {t.daysLabel}</strong>
              </span>
            </div>

            <p className="mt-3 text-xs sm:text-sm text-stone-700 leading-relaxed">{sellDesc}</p>
          </div>

          <div className="mt-4 rounded-xl bg-stone-50 p-3 border border-stone-100">
            <div className="flex items-center justify-between text-[11px] text-stone-500 mb-1.5">
              <span>{t.trend7dLabel}</span>
              <span className="font-semibold text-stone-700">
                {formatINR(minT)} → {formatINR(maxT)}
              </span>
            </div>
            <svg viewBox="0 0 200 50" className="w-full h-12 overflow-visible" aria-hidden="true">
              <polyline
                fill="none"
                stroke="#047857"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={svgPoints}
              />
            </svg>
          </div>
        </div>

        {/* 2. Minimum Selling Price Calculator */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-stone-900 flex items-center gap-2">
              <Calculator className="h-4 w-4 text-emerald-700" />
              <span>{t.mspCalcTitle}</span>
            </h4>
            <p className="text-[11px] font-semibold text-stone-500 mt-1">
              {recommended.name} ({quantityKg} {t.kgUnit})
            </p>

            <div className="mt-4">
              <label
                htmlFor="desired-profit-input"
                className="block text-xs font-semibold text-stone-700 mb-1.5"
              >
                {t.desiredProfitLabel}
              </label>
              <input
                id="desired-profit-input"
                type="number"
                min={0}
                step={500}
                value={desiredProfit}
                onChange={(e) => setDesiredProfit(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-sm font-semibold text-stone-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-stone-600">{t.requiredMinPriceLabel}</span>
                <span className="font-extrabold text-stone-900">
                  {formatINR(requiredPricePerQuintal)} {t.perQuintal}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>{t.currentBestModalLabel}</span>
                <span className="font-semibold text-stone-700">
                  {formatINR(recommended.modalPrice)} {t.perQuintal}
                </span>
              </div>
            </div>
          </div>

          <div
            className={`mt-4 rounded-xl p-3 text-xs font-medium ${
              isCoveredByBestMandi
                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                : 'bg-amber-50 text-amber-900 border border-amber-200'
            }`}
          >
            {isCoveredByBestMandi ? t.mspSafeNote : t.mspAboveWarning}
          </div>
        </div>

        {/* 3. Weather Awareness */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-stone-900 flex items-center gap-2">
              <CloudRain className="h-4 w-4 text-emerald-700" />
              <span>{t.weatherTitle}</span>
            </h4>
            <p className="text-[11px] font-semibold text-amber-800 mt-1">{t.weatherSampleLabel}</p>

            {/* Scenario selector */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {typedDataset.weatherScenarios.map((scenario) => (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => setWeatherId(scenario.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    scenario.id === activeWeather.id
                      ? 'bg-emerald-700 text-white'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {scenario.condition[lang]}
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-4 text-xs text-stone-700 bg-stone-50 rounded-xl p-2.5 border border-stone-100">
              <span className="inline-flex items-center gap-1 font-semibold">
                {activeWeather.id === 'light_rain' ? (
                  <CloudRain className="h-4 w-4 text-sky-600" />
                ) : activeWeather.id === 'heatwave' ? (
                  <ThermometerSun className="h-4 w-4 text-amber-600" />
                ) : (
                  <Sun className="h-4 w-4 text-amber-500" />
                )}
                {activeWeather.temperatureC}°C
              </span>
              <span>
                {t.rainChanceLabel}: <strong>{activeWeather.rainChancePercent}%</strong>
              </span>
              <span>
                {t.humidityLabel}: <strong>{activeWeather.humidityPercent}%</strong>
              </span>
            </div>
          </div>

          <p className="mt-3 text-xs sm:text-sm text-stone-700 leading-relaxed">
            {activeWeather.advisory[lang]}
          </p>
        </div>
      </div>
    </section>
  );
}
