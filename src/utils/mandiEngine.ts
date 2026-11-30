import dataset from '../data/mandis.json';
import type {
  ComparisonResult,
  CropId,
  CropMetadata,
  LocalizedText,
  MandiComparisonItem,
  MandiDataset,
  RegionalHub,
} from '../types/kisanvaani';

const typedDataset = dataset as MandiDataset;

export function getCropById(cropId: CropId): CropMetadata {
  const found = typedDataset.crops.find((c) => c.id === cropId);
  if (!found) {
    return typedDataset.crops[0];
  }
  return found;
}

export function findHubForLocation(location: string): RegionalHub {
  const lower = location.toLowerCase();
  for (const hub of typedDataset.hubs) {
    if (hub.keywords.some((kw) => lower.includes(kw.toLowerCase()))) {
      return hub;
    }
  }
  // Fallback regional cluster when user enters any other Indian village/city
  return typedDataset.hubs[typedDataset.hubs.length - 1];
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function compareMandis(
  cropId: CropId,
  quantityKg: number,
  location: string
): ComparisonResult {
  const crop = getCropById(cropId);
  const hub = findHubForLocation(location);
  const quintals = quantityKg / 100;

  const calculated: MandiComparisonItem[] = hub.markets.map((market) => {
    const priceInfo = market.prices[cropId];
    // Gross Revenue = (Quantity in kg / 100) × Modal Price per Quintal
    const grossRevenue = Math.round(quintals * priceInfo.modal);

    // Expenses scaled transparently for quantity & distance
    const transportCost = Math.round(
      market.transportBase + market.distanceKm * quintals * market.transportPerKmPerQuintal
    );
    const loadingCost = Math.round(quintals * market.loadingPerQuintal);
    const marketFees = Math.round((grossRevenue * market.marketFeePercent) / 100);
    const otherExpenses = Math.round(market.otherExpensesBase + quintals * 4);
    const totalExpenses = transportCost + loadingCost + marketFees + otherExpenses;

    // Net Earnings = Gross Revenue − Transportation − Loading/Unloading − Market Fees − Other Expenses
    const netEarnings = grossRevenue - totalExpenses;

    const displayLocation =
      hub.id === 'north_central' && market.id === 'nc-local'
        ? `${location} (Nearby)`
        : market.location;

    return {
      id: market.id,
      name: market.name,
      location: displayLocation,
      distanceKm: market.distanceKm,
      minPrice: priceInfo.min,
      maxPrice: priceInfo.max,
      modalPrice: priceInfo.modal,
      grossRevenue,
      transportCost,
      loadingCost,
      marketFees,
      otherExpenses,
      totalExpenses,
      netEarnings,
      lastUpdated: priceInfo.lastUpdated,
      isRecommended: false,
    };
  });

  // Sort by highest estimated net earnings
  const sorted = [...calculated].sort((a, b) => b.netEarnings - a.netEarnings);
  const best = { ...sorted[0], isRecommended: true };
  const markets = calculated.map((m) =>
    m.id === best.id ? { ...m, isRecommended: true } : m
  );

  // Check if another market had a higher modal price per quintal
  const highestModalMarket = [...calculated].sort((a, b) => b.modalPrice - a.modalPrice)[0];
  const higherPriceRunnerUp =
    highestModalMarket && highestModalMarket.id !== best.id ? highestModalMarket : undefined;

  const explanation = buildExplanation(best, higherPriceRunnerUp, crop, quantityKg, location);
  const spokenSummary = buildSpokenSummary(best, higherPriceRunnerUp, crop, quantityKg);

  return {
    crop,
    quantityKg,
    location,
    hubRegion: hub.regionName,
    markets,
    recommended: best,
    runnerUpByPrice: higherPriceRunnerUp,
    explanation,
    spokenSummary,
  };
}

function buildExplanation(
  best: MandiComparisonItem,
  higherPriceRunnerUp: MandiComparisonItem | undefined,
  crop: CropMetadata,
  quantityKg: number,
  location: string
): LocalizedText {
  const netStr = formatINR(best.netEarnings);
  const modalStr = formatINR(best.modalPrice);

  if (higherPriceRunnerUp) {
    const runnerModalStr = formatINR(higherPriceRunnerUp.modalPrice);
    return {
      'en-IN': `Based on sample data for ${quantityKg} kg of ${crop.names['en-IN']} from ${location}, ${best.name} gives the highest estimated net earnings of ${netStr}. Although ${higherPriceRunnerUp.name} offers a higher modal price (${runnerModalStr}/qtl vs ${modalStr}/qtl), ${best.name} is closer (${best.distanceKm} km) with lower transportation and mandi expenses.`,
      'hi-IN': `${location} से ${quantityKg} किलो ${crop.names['hi-IN']} के नमूना डेटा के अनुसार, ${best.name} में सबसे अधिक अनुमानित शुद्ध कमाई ${netStr} मिल रही है। हालांकि ${higherPriceRunnerUp.name} में मॉडल भाव अधिक (${runnerModalStr}/क्विंटल बनाम ${modalStr}/क्विंटल) है, लेकिन ${best.name} नजदीक (${best.distanceKm} किमी) है और परिवहन खर्च कम होने से शुद्ध कमाई ज़्यादा है।`,
      'gu-IN': `${location} થી ${quantityKg} કિલો ${crop.names['gu-IN']} ના નમૂના ડેટા મુજબ, ${best.name} માં સૌથી વધુ અંદાજિત ચોખ્ખી કમાણી ${netStr} મળે છે. ભલે ${higherPriceRunnerUp.name} માં મોડલ ભાવ વધુ (${runnerModalStr}/ક્વિન્ટલ વિરુદ્ધ ${modalStr}/ક્વિન્ટલ) છે, પરંતુ ${best.name} નજીક (${best.distanceKm} કિમી) હોવાથી પરિવહન અને મંડી ખર્ચ ઓછો થાય છે.`,
    };
  }

  return {
    'en-IN': `Based on sample data for ${quantityKg} kg of ${crop.names['en-IN']} from ${location}, ${best.name} (${best.distanceKm} km) offers both a strong modal price (${modalStr}/qtl) and reasonable expenses, giving you the highest estimated net earnings of ${netStr}.`,
    'hi-IN': `${location} से ${quantityKg} किलो ${crop.names['hi-IN']} के नमूना डेटा के अनुसार, ${best.name} (${best.distanceKm} किमी) में अच्छा मॉडल भाव (${modalStr}/क्विंटल) और कम खर्च मिलने से सबसे अधिक अनुमानित शुद्ध कमाई ${netStr} हो रही है।`,
    'gu-IN': `${location} થી ${quantityKg} કિલો ${crop.names['gu-IN']} ના નમૂના ડેટા મુજબ, ${best.name} (${best.distanceKm} કિમી) માં સારો મોડલ ભાવ (${modalStr}/ક્વિન્ટલ) અને ઓછા ખર્ચને કારણે સૌથી વધુ અંદાજિત ચોખ્ખી કમાણી ${netStr} મળે છે.`,
  };
}

function buildSpokenSummary(
  best: MandiComparisonItem,
  higherPriceRunnerUp: MandiComparisonItem | undefined,
  crop: CropMetadata,
  quantityKg: number
): LocalizedText {
  const netRs = Math.round(best.netEarnings);
  if (higherPriceRunnerUp) {
    return {
      'en-IN': `Based on the available sample information, ${best.name} appears to be your best option for ${quantityKg} kg of ${crop.names['en-IN']}. Although ${higherPriceRunnerUp.name} offers a higher price, ${best.name} has lower transportation expenses, giving you better estimated net earnings of ${netRs} rupees.`,
      'hi-IN': `उपलब्ध नमूना जानकारी के अनुसार, ${quantityKg} किलो ${crop.names['hi-IN']} के लिए ${best.name} आपका सबसे अच्छा विकल्प है। हालांकि ${higherPriceRunnerUp.name} में भाव अधिक है, लेकिन ${best.name} में परिवहन खर्च कम होने से आपकी अनुमानित शुद्ध कमाई ${netRs} रुपये सबसे अधिक है।`,
      'gu-IN': `ઉપલબ્ધ નમૂના માહિતી મુજબ, ${quantityKg} કિલો ${crop.names['gu-IN']} માટે ${best.name} તમારા માટે શ્રેષ્ઠ વિકલ્પ છે. ભલે ${higherPriceRunnerUp.name} માં ભાવ વધુ છે, પરંતુ ${best.name} માં પરિવહન ખર્ચ ઓછો હોવાથી તમારી અંદાજિત ચોખ્ખી કમાણી ${netRs} રૂપિયા સૌથી વધુ છે.`,
    };
  }

  return {
    'en-IN': `Based on the available sample information, ${best.name} is your best option for ${quantityKg} kg of ${crop.names['en-IN']}, giving you estimated net earnings of ${netRs} rupees after expenses.`,
    'hi-IN': `उपलब्ध नमूना जानकारी के अनुसार, ${quantityKg} किलो ${crop.names['hi-IN']} के लिए ${best.name} आपका सबसे अच्छा विकल्प है, जहाँ खर्च के बाद अनुमानित शुद्ध कमाई ${netRs} रुपये है।`,
    'gu-IN': `ઉપલબ્ધ નમૂના માહિતી મુજબ, ${quantityKg} કિલો ${crop.names['gu-IN']} માટે ${best.name} તમારો શ્રેષ્ઠ વિકલ્પ છે, જ્યાં ખર્ચ પછી અંદાજિત ચોખ્ખી કમાણી ${netRs} રૂપિયા છે.`,
  };
}
