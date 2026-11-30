export type LanguageCode = 'en-IN' | 'hi-IN' | 'gu-IN';

export type CropId =
  | 'tomato'
  | 'onion'
  | 'potato'
  | 'wheat'
  | 'cotton'
  | 'groundnut'
  | 'rice'
  | 'soybean'
  | 'maize'
  | 'mustard'
  | 'chilli'
  | 'mango';

export type PerishabilityLevel = 'high' | 'medium' | 'low';

export interface LocalizedText {
  'en-IN': string;
  'hi-IN': string;
  'gu-IN': string;
}

export interface CropMetadata {
  id: CropId;
  names: LocalizedText;
  aliases: string[];
  perishability: PerishabilityLevel;
  shelfLifeDays: number;
  sampleTrend7d: number[]; // ₹ per quintal over last 7 sample days
  sellAdviceKey: 'sell_now' | 'flexible' | 'can_wait';
}

export interface CropPriceInfo {
  min: number;
  max: number;
  modal: number;
  lastUpdated: string;
}

export interface MandiMarketTemplate {
  id: string;
  name: string;
  location: string;
  distanceKm: number;
  transportBase: number;
  transportPerKmPerQuintal: number;
  loadingPerQuintal: number;
  marketFeePercent: number;
  otherExpensesBase: number;
  prices: Record<CropId, CropPriceInfo>;
}

export interface RegionalHub {
  id: string;
  regionName: string;
  state: string;
  keywords: string[];
  markets: MandiMarketTemplate[];
}

export interface WeatherScenario {
  id: string;
  condition: LocalizedText;
  temperatureC: number;
  rainChancePercent: number;
  humidityPercent: number;
  advisory: LocalizedText;
  impactTag: 'favorable' | 'caution' | 'urgent';
}

export interface MandiDataset {
  sampleNotice: string;
  lastDatasetSync: string;
  crops: CropMetadata[];
  hubs: RegionalHub[];
  weatherScenarios: WeatherScenario[];
}

export interface ExtractedEntities {
  crop?: CropId;
  quantityKg?: number;
  location?: string;
}

export interface MandiComparisonItem {
  id: string;
  name: string;
  location: string;
  distanceKm: number;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  grossRevenue: number;
  transportCost: number;
  loadingCost: number;
  marketFees: number;
  otherExpenses: number;
  totalExpenses: number;
  netEarnings: number;
  lastUpdated: string;
  isRecommended: boolean;
}

export interface ComparisonResult {
  crop: CropMetadata;
  quantityKg: number;
  location: string;
  hubRegion: string;
  markets: MandiComparisonItem[];
  recommended: MandiComparisonItem;
  runnerUpByPrice?: MandiComparisonItem;
  explanation: LocalizedText;
  spokenSummary: LocalizedText;
}

export interface ConversationMessage {
  id: string;
  role: 'farmer' | 'assistant';
  text: string;
  language: LanguageCode;
  timestamp: string;
}
