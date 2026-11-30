import { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  BarChart2,
  Lightbulb,
  Star,
  Clock,
  Leaf,
  IndianRupee,
  ChevronRight,
} from 'lucide-react';
import dataset from '../data/mandis.json';
import type { CropId, MandiDataset, LanguageCode } from '../types/kisanvaani';
import { formatINR } from '../utils/mandiEngine';

const typedDataset = dataset as MandiDataset;

interface CropDashboardProps {
  lang: LanguageCode;
}

const CROP_EMOJIS: Record<string, string> = {
  tomato: '🍅',
  onion: '🧅',
  potato: '🥔',
  wheat: '🌾',
  cotton: '🌿',
  groundnut: '🥜',
  rice: '🍚',
  soybean: '🫘',
  maize: '🌽',
  mustard: '🌼',
  chilli: '🌶️',
  mango: '🥭',
};

const CROP_NAMES: Record<LanguageCode, Record<string, string>> = {
  'en-IN': {
    tomato: 'Tomatoes', onion: 'Onions', potato: 'Potatoes', wheat: 'Wheat',
    cotton: 'Cotton', groundnut: 'Groundnut', rice: 'Rice', soybean: 'Soybean',
    maize: 'Maize', mustard: 'Mustard', chilli: 'Chilli', mango: 'Mango',
  },
  'hi-IN': {
    tomato: 'टमाटर', onion: 'प्याज', potato: 'आलू', wheat: 'गेहूं',
    cotton: 'कपास', groundnut: 'मूंगफली', rice: 'चावल', soybean: 'सोयाबीन',
    maize: 'मक्का', mustard: 'सरसों', chilli: 'मिर्च', mango: 'आम',
  },
  'gu-IN': {
    tomato: 'ટમેટા', onion: 'ડુંગળી', potato: 'બટાકા', wheat: 'ઘઉં',
    cotton: 'કપાસ', groundnut: 'મગફળી', rice: 'ચોખા', soybean: 'સોયાબીન',
    maize: 'મકાઈ', mustard: 'સરસો', chilli: 'મરચું', mango: 'કેરી',
  },
};

const LABELS = {
  'en-IN': {
    title: 'Smart Crop Market Dashboard',
    subtitle: 'Live price trends & profit insights for major crops (Sample Data)',
    selectCrop: 'Select Crop',
    priceRange: 'Price Range',
    perQuintal: '/qtl',
    weekTrend: '7-Day Price Trend',
    profitPotential: 'Profit Potential',
    sellInsight: 'Smart Sell Insight',
    perishability: 'Perishability',
    shelfLife: 'Shelf Life',
    days: 'd',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    trendingUp: 'Rising',
    trendingDown: 'Falling',
    stable: 'Stable',
    viewDetails: 'Compare Mandis',
    min: 'Min', max: 'Max', modal: 'Modal',
    insightSellNow: '⚡ Sell within 2–3 days. Prices are rising but perishability risk is high.',
    insightWait: '📈 Prices are climbing. Consider holding 3–5 days if storage is dry.',
    insightFlex: '⚖️ Market is stable. Sell at the best-nearby mandi for safe earnings.',
    insightFalling: '⚠️ Prices are falling. Sell now to avoid lower returns later.',
    sampleNote: 'Sample Data • For demonstration only',
    topCrops: 'Top Crops by Value',
  },
  'hi-IN': {
    title: 'स्मार्ट फसल बाज़ार डैशबोर्ड',
    subtitle: 'प्रमुख फसलों के भाव ट्रेंड और मुनाफ़े की जानकारी (नमूना डेटा)',
    selectCrop: 'फसल चुनें',
    priceRange: 'भाव सीमा',
    perQuintal: '/क्विंटल',
    weekTrend: '7 दिन का भाव ट्रेंड',
    profitPotential: 'मुनाफ़े की संभावना',
    sellInsight: 'स्मार्ट बेचने की सलाह',
    perishability: 'खराब होने की गति',
    shelfLife: 'शेल्फ लाइफ',
    days: 'दिन',
    high: 'तेज़', medium: 'मध्यम', low: 'धीमी',
    trendingUp: 'बढ़ रहा', trendingDown: 'घट रहा', stable: 'स्थिर',
    viewDetails: 'मंडियाँ तुलना करें',
    min: 'न्यूनतम', max: 'अधिकतम', modal: 'मॉडल',
    insightSellNow: '⚡ 2–3 दिनों में बेचें। भाव बढ़ रहे हैं पर जल्दी खराब होने का खतरा है।',
    insightWait: '📈 भाव चढ़ रहे हैं। सूखे भंडारण में 3–5 दिन रोकने पर विचार करें।',
    insightFlex: '⚖️ बाज़ार स्थिर है। नजदीकी मंडी में सुरक्षित कमाई के लिए बेचें।',
    insightFalling: '⚠️ भाव गिर रहे हैं। अभी बेचें, वरना कम दाम मिलेगा।',
    sampleNote: 'नमूना डेटा • केवल प्रदर्शन के लिए',
    topCrops: 'मूल्य के अनुसार शीर्ष फसलें',
  },
  'gu-IN': {
    title: 'સ્માર્ટ પાક બજાર ડૅશબોર્ડ',
    subtitle: 'મુખ્ય પાકોના ભાવ ટ્રેન્ડ અને નફાની માહિતી (નમૂના ડેટા)',
    selectCrop: 'પાક પસંદ કરો',
    priceRange: 'ભાવ મર્યાદા',
    perQuintal: '/ક્વિન્ટલ',
    weekTrend: '7 દિવસનો ભાવ ટ્રેન્ડ',
    profitPotential: 'નફાની સંભાવना',
    sellInsight: 'સ્માર્ટ વેચાણ સૂચન',
    perishability: 'બગડવાની ઝડप',
    shelfLife: 'ટkao સમय',
    days: 'દિ',
    high: 'ઝડpथी', medium: 'મध्यम', low: 'ઓছी',
    trendingUp: 'વधी रहेल', trendingDown: 'ઘटी रहेल', stable: 'स्थिर',
    viewDetails: 'મंडी সরkhamणी',
    min: 'ઓछुं', max: 'ਵਧੁ', modal: 'मोடल',
    insightSellNow: '⚡ 2–3 दिन में वेचो. ভাव ਵधੀ रहेल छे पण बगडवानो ডर छे.',
    insightWait: '📈 ভাव ਚढी रहेल छे. 3–5 दिन राखी शको, जो सुको संग्रह होय.',
    insightFlex: '⚖️ बजार स्थिर छे. নzदीकी মंडीमां सुरक्षित कमाणी करो.',
    insightFalling: '⚠️ ভाव ઘटी रहेल छे. अत्यारे वेचो.',
    sampleNote: 'নমুना ডেটা • ফক্ত ডেमो',
    topCrops: 'मूल्य प्रमाणे शीर्ष पाक',
  },
};

function MiniSparkline({ trend, color = '#059669' }: { trend: number[]; color?: string }) {
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const range = Math.max(1, max - min);
  const w = 80;
  const h = 32;
  const pts = trend.map((v, i) => {
    const x = (i / (trend.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 4) - 2;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const lastPt = trend[trend.length - 1];
  const firstPt = trend[0];
  const isUp = lastPt >= firstPt;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-20 h-8" aria-hidden>
      <defs>
        <linearGradient id={`sg-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${h} ${pts} ${w},${h}`}
        fill={`url(#sg-${color.replace('#', '')})`}
      />
      <polyline
        fill="none"
        stroke={isUp ? '#059669' : '#dc2626'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={pts}
      />
    </svg>
  );
}

function FullSparkline({ trend }: { trend: number[] }) {
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const range = Math.max(1, max - min);
  const w = 300;
  const h = 80;
  const pts = trend.map((v, i) => {
    const x = (i / (trend.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 10) - 5;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const polyPts = pts.join(' ');
  const isUp = trend[trend.length - 1] >= trend[0];
  const lineColor = isUp ? '#059669' : '#dc2626';

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-20" aria-hidden>
      <defs>
        <linearGradient id="fullGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lineColor} stopOpacity="0.2" />
          <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon
        points={`0,${h} ${polyPts} ${w},${h}`}
        fill="url(#fullGrad)"
      />
      <polyline
        fill="none"
        stroke={lineColor}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={polyPts}
      />
      {pts.map((p, i) => {
        const [x, y] = p.split(',').map(Number);
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i === trend.length - 1 ? 4 : 2.5}
            fill={i === trend.length - 1 ? lineColor : 'white'}
            stroke={lineColor}
            strokeWidth="1.5"
          />
        );
      })}
    </svg>
  );
}

function TrendIcon({ trend }: { trend: number[] }) {
  const delta = trend[trend.length - 1] - trend[0];
  if (delta > 50) return <TrendingUp className="h-4 w-4 text-emerald-600" />;
  if (delta < -50) return <TrendingDown className="h-4 w-4 text-rose-500" />;
  return <Minus className="h-4 w-4 text-amber-500" />;
}

function getTrendLabel(trend: number[], labels: typeof LABELS['en-IN']) {
  const delta = trend[trend.length - 1] - trend[0];
  if (delta > 50) return { label: labels.trendingUp, cls: 'text-emerald-700 bg-emerald-50' };
  if (delta < -50) return { label: labels.trendingDown, cls: 'text-rose-700 bg-rose-50' };
  return { label: labels.stable, cls: 'text-amber-700 bg-amber-50' };
}

function getSmartInsight(crop: (typeof typedDataset.crops)[0], labels: typeof LABELS['en-IN']) {
  const delta = crop.sampleTrend7d[crop.sampleTrend7d.length - 1] - crop.sampleTrend7d[0];
  const isFalling = delta < -50;
  const isRising = delta > 50;

  if (isFalling) return labels.insightFalling;
  if (crop.perishability === 'high' && isRising) return labels.insightSellNow;
  if (crop.perishability === 'low' && isRising) return labels.insightWait;
  return labels.insightFlex;
}

function getPerishabilityColor(p: string) {
  if (p === 'high') return 'text-rose-700 bg-rose-50 border-rose-200';
  if (p === 'medium') return 'text-amber-700 bg-amber-50 border-amber-200';
  return 'text-emerald-700 bg-emerald-50 border-emerald-200';
}

// Average modal price from all hubs for each crop (sample)
function getAvgModalForCrop(cropId: string) {
  let total = 0, count = 0;
  for (const hub of typedDataset.hubs) {
    for (const market of hub.markets) {
      const p = (market.prices as Record<string, { modal: number }>)[cropId];
      if (p) { total += p.modal; count++; }
    }
  }
  return count > 0 ? Math.round(total / count) : 0;
}

export function CropDashboard({ lang }: CropDashboardProps) {
  const labels = LABELS[lang];
  const [selectedCrop, setSelectedCrop] = useState<CropId>('tomato');

  const activeCrop = useMemo(
    () => typedDataset.crops.find(c => c.id === selectedCrop) ?? typedDataset.crops[0],
    [selectedCrop]
  );

  const trend = activeCrop.sampleTrend7d;
  const trendLabel = getTrendLabel(trend, labels);
  const insight = getSmartInsight(activeCrop, labels);
  const delta = trend[trend.length - 1] - trend[0];
  const isRising = delta > 50;

  // Top crops by average modal price
  const topCrops = useMemo(() => {
    return typedDataset.crops
      .map(c => ({ ...c, avgModal: getAvgModalForCrop(c.id) }))
      .sort((a, b) => b.avgModal - a.avgModal)
      .slice(0, 6);
  }, []);

  return (
    <section className="animate-fade-in-up space-y-5" aria-label={labels.title}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950 flex items-center gap-2">
            <BarChart2 className="h-6 w-6 text-emerald-600" />
            {labels.title}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">{labels.subtitle}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800">
          <Star className="h-3 w-3" />
          {labels.sampleNote}
        </span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Left: Crop selector grid */}
        <div className="xl:col-span-1 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-stone-700 flex items-center gap-2">
            <Leaf className="h-4 w-4 text-emerald-600" />
            {labels.topCrops}
          </h3>
          <div className="space-y-1.5">
            {topCrops.map(crop => {
              const isSelected = crop.id === selectedCrop;
              const tl = getTrendLabel(crop.sampleTrend7d, labels);
              const avg = crop.avgModal;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => setSelectedCrop(crop.id as CropId)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition card-hover cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'hover:bg-stone-50 text-stone-800'
                  }`}
                >
                  <span className="text-xl shrink-0">{CROP_EMOJIS[crop.id] ?? '🌱'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-sm font-semibold truncate ${isSelected ? 'text-white' : ''}`}>
                        {CROP_NAMES[lang][crop.id] ?? crop.names['en-IN']}
                      </span>
                      <span className={`text-xs font-bold shrink-0 ${isSelected ? 'text-emerald-100' : 'text-stone-600'}`}>
                        {formatINR(avg)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${isSelected ? 'bg-emerald-600 text-white' : tl.cls}`}>
                        {tl.label}
                      </span>
                      <MiniSparkline trend={crop.sampleTrend7d} color={isSelected ? '#a7f3d0' : '#059669'} />
                    </div>
                  </div>
                  {isSelected && <ChevronRight className="h-4 w-4 text-emerald-200 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed view */}
        <div className="xl:col-span-2 space-y-4">
          {/* Price overview card */}
          <div className={`rounded-2xl border-2 p-5 shadow-sm ${
            isRising ? 'border-emerald-400 bg-gradient-to-br from-emerald-50 to-white' : 'border-rose-300 bg-gradient-to-br from-rose-50 to-white'
          }`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-3xl">{CROP_EMOJIS[activeCrop.id] ?? '🌱'}</span>
                  <div>
                    <h3 className="text-xl font-extrabold text-stone-900">
                      {CROP_NAMES[lang][activeCrop.id] ?? activeCrop.names['en-IN']}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className={`inline-flex items-center gap-1 rounded-full text-xs font-bold px-2 py-0.5 ${trendLabel.cls}`}>
                        <TrendIcon trend={trend} />
                        {trendLabel.label}
                      </span>
                      <span className={`text-xs font-semibold ${isRising ? 'text-emerald-700' : 'text-rose-700'}`}>
                        {isRising ? '+' : ''}{delta} ₹/qtl this week
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Price boxes */}
              <div className="flex gap-3 flex-wrap">
                {[
                  { lbl: labels.min, val: Math.min(...trend), cls: 'text-rose-700' },
                  { lbl: labels.modal, val: trend[trend.length - 1], cls: 'text-stone-900' },
                  { lbl: labels.max, val: Math.max(...trend), cls: 'text-emerald-700' },
                ].map(({ lbl, val, cls }) => (
                  <div key={lbl} className="flex flex-col items-center rounded-xl bg-white/80 border border-stone-200 px-3 py-2 min-w-[72px]">
                    <span className="text-[10px] text-stone-500 font-semibold uppercase tracking-wide">{lbl}</span>
                    <span className={`text-base font-extrabold ${cls}`}>{formatINR(val)}</span>
                    <span className="text-[9px] text-stone-400">{labels.perQuintal}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Full sparkline */}
            <div className="mt-4">
              <p className="text-xs font-semibold text-stone-500 mb-2 flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5" />
                {labels.weekTrend}
              </p>
              <div className="rounded-xl bg-white/70 border border-stone-100 p-3">
                <FullSparkline trend={trend} />
                <div className="flex justify-between text-[10px] text-stone-400 mt-1 px-1">
                  {['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Today'].map(d => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom 2 cards: insight + perishability */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Smart Sell Insight */}
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 shadow-sm space-y-2">
              <h4 className="text-sm font-bold text-amber-900 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-600" />
                {labels.sellInsight}
              </h4>
              <p className="text-sm text-amber-950 leading-relaxed font-medium">{insight}</p>

              {/* Profit potential bar */}
              <div className="space-y-1 mt-2">
                <div className="flex justify-between text-xs text-stone-600">
                  <span className="font-semibold flex items-center gap-1">
                    <IndianRupee className="h-3 w-3" />
                    {labels.profitPotential}
                  </span>
                  <span className="font-bold text-emerald-700">
                    {formatINR(trend[trend.length - 1])}{labels.perQuintal}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full profit-bar ${isRising ? 'bg-gradient-to-r from-emerald-400 to-emerald-600' : 'bg-gradient-to-r from-amber-400 to-amber-600'}`}
                    style={{ width: `${Math.min(100, Math.round((trend[trend.length - 1] / 5000) * 100))}%` }}
                  />
                </div>
                <p className="text-[10px] text-stone-400">Based on ₹5,000/qtl max reference scale</p>
              </div>
            </div>

            {/* Perishability + shelf life */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-3">
              <h4 className="text-sm font-bold text-stone-800 flex items-center gap-2">
                <Clock className="h-4 w-4 text-emerald-600" />
                {labels.perishability} & {labels.shelfLife}
              </h4>

              <div className="flex items-center justify-between gap-3">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-stone-500">{labels.perishability}</span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getPerishabilityColor(activeCrop.perishability)}`}>
                      {labels[activeCrop.perishability as 'high' | 'medium' | 'low']}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-stone-500">{labels.shelfLife}</span>
                    <span className="font-bold text-stone-800">
                      ~{activeCrop.shelfLifeDays} {labels.days}
                    </span>
                  </div>
                </div>

                {/* Shelf life visual */}
                <div className="flex flex-col items-center">
                  <div className="relative h-16 w-8 rounded-full bg-stone-100 border border-stone-200 overflow-hidden flex flex-col-reverse">
                    <div
                      className={`w-full rounded-full transition-all duration-700 ${
                        activeCrop.perishability === 'high' ? 'bg-rose-500' :
                        activeCrop.perishability === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ height: `${Math.min(100, (activeCrop.shelfLifeDays / 30) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[9px] text-stone-400 mt-1">Life</span>
                </div>
              </div>

              {/* Urgency message */}
              <div className={`rounded-xl px-3 py-2 text-xs font-medium ${
                activeCrop.perishability === 'high'
                  ? 'bg-rose-50 text-rose-800 border border-rose-200'
                  : activeCrop.perishability === 'medium'
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}>
                {activeCrop.perishability === 'high' && '🔴 Sell within 1–3 days to avoid losses'}
                {activeCrop.perishability === 'medium' && '🟡 Moderate storage risk. Plan sale within 2 weeks'}
                {activeCrop.perishability === 'low' && '🟢 Safe to store. Compare markets for best price'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
