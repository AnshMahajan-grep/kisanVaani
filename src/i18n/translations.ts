import type { LanguageCode } from '../types/kisanvaani';

export interface UIStrings {
  appName: string;
  tagline: string;
  greeting: string;
  subGreeting: string;
  sampleDataBadge: string;
  sampleDataDisclaimer: string;
  selectLanguage: string;
  tapToSpeak: string;
  listening: string;
  listeningHint: string;
  processing: string;
  aiThinking: string;
  followUpHeading: string;
  followUpChips: string[];
  speaking: string;
  stopSpeaking: string;
  hearAgain: string;
  retryVoice: string;
  editQuery: string;
  newQuery: string;
  textFallbackPlaceholder: string;
  sendBtn: string;
  unsupportedVoiceTitle: string;
  unsupportedVoiceDesc: string;
  micDeniedTitle: string;
  micDeniedDesc: string;
  noisyRetryPrompt: string;
  exampleHeading: string;
  examples: string[];
  youSaid: string;
  extractedSummary: string;
  cropLabel: string;
  quantityLabel: string;
  locationLabel: string;
  missingLabel: string;
  conversationTitle: string;
  recommendedBadge: string;
  bestChoiceTitle: string;
  comparisonTitle: string;
  distanceLabel: string;
  modalPriceLabel: string;
  priceRangeLabel: string;
  grossRevenueLabel: string;
  totalExpensesLabel: string;
  netEarningsLabel: string;
  expenseBreakdownTitle: string;
  transportLabel: string;
  loadingLabel: string;
  marketFeesLabel: string;
  otherExpensesLabel: string;
  perQuintal: string;
  kmAway: string;
  kgUnit: string;
  // Follow-up prompts
  askCrop: string;
  askQuantity: string;
  askLocation: string;
  askMissingMultiple: (missing: string[]) => string;
  // P1 Tools
  toolsSectionTitle: string;
  sellNowVsWaitTitle: string;
  illustrativeLabel: string;
  perishabilityLabel: string;
  shelfLifeLabel: string;
  daysLabel: string;
  trend7dLabel: string;
  sellNowBadge: string;
  flexibleBadge: string;
  canWaitBadge: string;
  sellNowDesc: string;
  flexibleDesc: string;
  canWaitDesc: string;
  mspCalcTitle: string;
  desiredProfitLabel: string;
  requiredMinPriceLabel: string;
  currentBestModalLabel: string;
  mspAboveWarning: string;
  mspSafeNote: string;
  weatherTitle: string;
  weatherSampleLabel: string;
  rainChanceLabel: string;
  humidityLabel: string;
}

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  'en-IN': {
    appName: 'KisanVaani',
    tagline: 'Your Voice, Your Market, Your Decision',
    greeting: 'Namaste Kisan! Speak to find the best mandi for your harvest.',
    subGreeting:
      'Tell me your crop, quantity, and village or city. I will compare 3 nearby mandis and calculate your net earnings.',
    sampleDataBadge: 'SAMPLE DATA',
    sampleDataDisclaimer:
      'All mandi prices, trends, and weather scenarios shown here are SAMPLE DATA for demonstration purposes — not live APMC rates.',
    selectLanguage: 'Choose Language',
    tapToSpeak: 'Tap Mic & Speak',
    listening: 'Listening... Speak now',
    listeningHint: 'Say crop, quantity (kg/quintal), and your city or village',
    processing: 'Checking nearby mandis...',
    aiThinking: 'Preparing response...',
    followUpHeading: 'Ask a follow-up question:',
    followUpChips: [
      'Why should I sell in this mandi?',
      'What if I wait two more days?',
      'Which mandi is closest?',
      'Explain this in simple Gujarati',
    ],
    speaking: 'Speaking recommendation...',
    stopSpeaking: 'Stop Voice',
    hearAgain: 'Hear Recommendation Again',
    retryVoice: 'Repeat / Retry',
    editQuery: 'Correct Details',
    newQuery: 'New Question',
    textFallbackPlaceholder: 'Type here (e.g., 500 kg tomatoes in Bangalore)...',
    sendBtn: 'Check Mandis',
    unsupportedVoiceTitle: 'Voice input is not supported in this browser',
    unsupportedVoiceDesc:
      'You can still use KisanVaani smoothly by typing your crop, quantity, and city below or tapping an example.',
    micDeniedTitle: 'Microphone access needed',
    micDeniedDesc:
      'Please allow microphone permission in your browser settings to speak, or type your question below.',
    noisyRetryPrompt:
      'I could not hear clearly. Please tap Retry and speak the unclear detail in a quiet spot, or type it below.',
    exampleHeading: 'Try saying or tapping an example:',
    examples: [
      'I have 500 kg of tomatoes in Bangalore',
      'Mere paas 500 kilo tomatoes hain, Bangalore mein best rate kya hai?',
      '10 quintal onions from Pune, where should I sell?',
      '800 kg groundnut in Rajkot',
    ],
    youSaid: 'You said',
    extractedSummary: 'Understood Details',
    cropLabel: 'Crop',
    quantityLabel: 'Quantity',
    locationLabel: 'Location',
    missingLabel: 'Needed',
    conversationTitle: 'Voice Assistant Conversation',
    recommendedBadge: 'Best Net Earnings',
    bestChoiceTitle: 'Recommended Mandi',
    comparisonTitle: '3 Nearby Mandis Comparison',
    distanceLabel: 'Distance',
    modalPriceLabel: 'Modal Price',
    priceRangeLabel: 'Min–Max Range',
    grossRevenueLabel: 'Gross Revenue',
    totalExpensesLabel: 'Estimated Expenses',
    netEarningsLabel: 'Estimated Net Earnings',
    expenseBreakdownTitle: 'Expense Breakdown',
    transportLabel: 'Transportation',
    loadingLabel: 'Loading / Unloading',
    marketFeesLabel: 'Market Fees',
    otherExpensesLabel: 'Other Expenses',
    perQuintal: '/ quintal',
    kmAway: 'km',
    kgUnit: 'kg',
    askCrop: 'Which crop are you selling today? For example, tomatoes, onions, or wheat.',
    askQuantity: 'How much quantity do you have? You can say in kg or quintals.',
    askLocation: 'Sure! Which village or city are you selling from?',
    askMissingMultiple: (missing) =>
      `Please tell me your ${missing.join(' and ')} so I can compare nearby mandis.`,
    toolsSectionTitle: 'Helpful Selling Insights (Sample Tools)',
    sellNowVsWaitTitle: 'Sell Now vs Wait',
    illustrativeLabel: 'ILLUSTRATIVE INSIGHT • SAMPLE DATA',
    perishabilityLabel: 'Perishability',
    shelfLifeLabel: 'Typical Shelf Life',
    daysLabel: 'days',
    trend7dLabel: '7-Day Sample Price Trend (₹/qtl)',
    sellNowBadge: 'Better to Sell Now',
    flexibleBadge: 'Sell or Hold Short-Term',
    canWaitBadge: 'Can Consider Waiting',
    sellNowDesc:
      'This crop spoils quickly. Waiting risks weight loss and quality drop, so selling today at the best net-earning mandi is safer.',
    flexibleDesc:
      'Moderate shelf life. If you have dry storage and prices are rising, holding for a few days is possible, otherwise sell at a strong local rate.',
    canWaitDesc:
      'Low perishability crop with an upward sample trend. If storage is safe and cash is not urgent, you may compare rates for a few more days.',
    mspCalcTitle: 'Minimum Selling Price Calculator',
    desiredProfitLabel: 'Desired Profit (₹)',
    requiredMinPriceLabel: 'Required Min Price',
    currentBestModalLabel: 'Best Mandi Modal Price',
    mspAboveWarning: 'Your target price is higher than the best sample mandi rate.',
    mspSafeNote: 'Best sample mandi rate covers your expenses and desired profit!',
    weatherTitle: 'Weather Awareness',
    weatherSampleLabel: 'SAMPLE WEATHER SCENARIO',
    rainChanceLabel: 'Rain Chance',
    humidityLabel: 'Humidity',
  },
  'hi-IN': {
    appName: 'KisanVaani',
    tagline: 'आपकी आवाज़, आपका बाज़ार, आपका फैसला',
    greeting: 'नमस्ते किसान भाई! अपनी फसल के लिए सही मंडी जानने के लिए बोलें।',
    subGreeting:
      'अपनी फसल का नाम, मात्रा और गाँव या शहर बताएं। मैं 3 नजदीकी मंडियों के भाव और खर्च के बाद शुद्ध कमाई बताऊँगा।',
    sampleDataBadge: 'SAMPLE DATA (नमूना डेटा)',
    sampleDataDisclaimer:
      'यहाँ दिखाए गए सभी मंडी भाव, ट्रेंड और मौसम केवल डेमो के लिए SAMPLE DATA हैं — ये लाइव मंडी भाव नहीं हैं।',
    selectLanguage: 'भाषा चुनें',
    tapToSpeak: 'माइक दबाएं और बोलें',
    listening: 'सुन रहा हूँ... अब बोलें',
    listeningHint: 'फसल, मात्रा (किलो/क्विंटल) और शहर या गाँव का नाम बोलें',
    processing: 'नजदीकी मंडियाँ देख रहा हूँ...',
    aiThinking: 'जवाब तैयार कर रहा हूँ...',
    followUpHeading: 'आगे का सवाल पूछें:',
    followUpChips: [
      'मुझे इसी मंडी में क्यों बेचना चाहिए?',
      'अगर मैं दो दिन और रुकूं तो?',
      'सबसे नजदीकी मंडी कौन सी है?',
      'इसमें मेरा शुद्ध मुनाफ़ा कितना होगा?',
    ],
    speaking: 'सलाह सुना रहा हूँ...',
    stopSpeaking: 'आवाज़ रोकें',
    hearAgain: 'सलाह फिर से सुनें',
    retryVoice: 'दोबारा बोलें',
    editQuery: 'जानकारी सुधारें',
    newQuery: 'नया सवाल',
    textFallbackPlaceholder: 'यहाँ लिखें (जैसे: मेरे पास 500 किलो टमाटर हैं, बेंगलुरु में)...',
    sendBtn: 'मंडी देखें',
    unsupportedVoiceTitle: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है',
    unsupportedVoiceDesc:
      'आप नीचे टाइप करके या उदाहरण चुनकर आसानी से मंडी की तुलना कर सकते हैं।',
    micDeniedTitle: 'माइक्रोफ़ोन की अनुमति आवश्यक है',
    micDeniedDesc:
      'बोलने के लिए कृपया ब्राउज़र में माइक्रोफ़ोन की अनुमति दें, या नीचे अपना सवाल लिखें।',
    noisyRetryPrompt:
      'आवाज़ साफ नहीं आई। कृपया शांत जगह से "दोबारा बोलें" दबाएं, या नीचे लिखें।',
    exampleHeading: 'बोलकर या दबाकर आज़माएं:',
    examples: [
      'मेरे पास 500 किलो टमाटर हैं, बेंगलुरु में कहाँ बेचूं?',
      'Mere paas 500 kilo tomatoes hain, Bangalore mein best rate kya hai?',
      'पुणे से 10 क्विंटल प्याज बेचनी है',
      'इंदौर में 800 किलो सोयाबीन का रेट क्या है?',
    ],
    youSaid: 'आपने कहा',
    extractedSummary: 'समझी गई जानकारी',
    cropLabel: 'फसल',
    quantityLabel: 'मात्रा',
    locationLabel: 'स्थान',
    missingLabel: 'बाकी जानकारी',
    conversationTitle: 'सहायक बातचीत',
    recommendedBadge: 'सबसे ज़्यादा शुद्ध कमाई',
    bestChoiceTitle: 'सुझाई गई मंडी',
    comparisonTitle: '3 नजदीकी मंडियों की तुलना',
    distanceLabel: 'दूरी',
    modalPriceLabel: 'मॉडल भाव',
    priceRangeLabel: 'न्यूनतम–अधिकतम',
    grossRevenueLabel: 'कुल बिक्री रकम',
    totalExpensesLabel: 'अनुमानित खर्च',
    netEarningsLabel: 'अनुमानित शुद्ध कमाई',
    expenseBreakdownTitle: 'खर्च का पूरा विवरण',
    transportLabel: 'परिवहन / किराया',
    loadingLabel: 'लदाई / उतराई',
    marketFeesLabel: 'मंडी शुल्क',
    otherExpensesLabel: 'अन्य खर्च',
    perQuintal: '/ क्विंटल',
    kmAway: 'किमी',
    kgUnit: 'किलो',
    askCrop: 'आप कौन सी फसल बेचना चाहते हैं? जैसे टमाटर, प्याज या गेहूं।',
    askQuantity: 'आपके पास कितनी मात्रा है? किलो या क्विंटल में बताएं।',
    askLocation: 'ज़रूर! आप किस गाँव या शहर से बेच रहे हैं?',
    askMissingMultiple: (missing) =>
      `नजदीकी मंडियों की तुलना के लिए कृपया ${missing.join(' और ')} बताएं।`,
    toolsSectionTitle: 'फसल बेचने के अतिरिक्त सहायक टूल (नमूना)',
    sellNowVsWaitTitle: 'अभी बेचें या रुकें?',
    illustrativeLabel: 'उदाहरण जानकारी • SAMPLE DATA',
    perishabilityLabel: 'खराब होने की गति',
    shelfLifeLabel: 'अनुमानित शेल्फ लाइफ',
    daysLabel: 'दिन',
    trend7dLabel: '7 दिन का नमूना भाव ट्रेंड (₹/क्विंटल)',
    sellNowBadge: 'अभी बेचना बेहतर है',
    flexibleBadge: 'बाज़ार देखकर निर्णय लें',
    canWaitBadge: 'थोड़ा रुक सकते हैं',
    sellNowDesc:
      'यह फसल जल्दी खराब होती है। रुकने से वजन और गुणवत्ता घट सकती है, इसलिए आज सबसे अच्छी शुद्ध कमाई वाली मंडी में बेचना सुरक्षित है।',
    flexibleDesc:
      'मध्यम समय तक रुकने योग्य फसल। सूखा भंडारण हो तो कुछ दिन देख सकते हैं, वरना आज अच्छे भाव में बेचें।',
    canWaitDesc:
      'यह फसल जल्दी खराब नहीं होती और नमूना ट्रेंड ऊपर जा रहा है। यदि भंडारण सुरक्षित है तो कुछ दिन भाव देख सकते हैं।',
    mspCalcTitle: 'न्यूनतम बिक्री मूल्य कैलकुलेटर',
    desiredProfitLabel: 'मनचाहा मुनाफ़ा (₹)',
    requiredMinPriceLabel: 'ज़रूरी न्यूनतम भाव',
    currentBestModalLabel: 'सर्वश्रेष्ठ मंडी मॉडल भाव',
    mspAboveWarning: 'आपका लक्ष्य भाव सर्वश्रेष्ठ नमूना मंडी भाव से अधिक है।',
    mspSafeNote: 'सर्वश्रेष्ठ नमूना मंडी भाव आपके खर्च और मुनाफ़े को पूरा करता है!',
    weatherTitle: 'मौसम की जानकारी',
    weatherSampleLabel: 'SAMPLE WEATHER SCENARIO (नमूना मौसम)',
    rainChanceLabel: 'बारिश की संभावना',
    humidityLabel: 'नमी',
  },
  'gu-IN': {
    appName: 'KisanVaani',
    tagline: 'તમારો અવાજ, તમારું બજાર, તમારો નિર્ણય',
    greeting: 'નમસ્તે ખેડૂત ભાઈ! તમારા પાક માટે શ્રેષ્ઠ મંડી જાણવા માટે બોલો.',
    subGreeting:
      'તમારા પાકનું નામ, જથ્થો અને ગામ કે શહેર જણાવો. હું નજીકની 3 મંડીઓના ભાવ અને ખર્ચ પછીની ચોખ્ખી કમાણી જણાવીશ.',
    sampleDataBadge: 'SAMPLE DATA (નમૂના ડેટા)',
    sampleDataDisclaimer:
      'અહીં બતાવેલ તમામ મંડી ભાવ, ટ્રેન્ડ અને હવામાન માત્ર ડેમો માટે SAMPLE DATA છે — તે લાઈવ APMC ભાવ નથી.',
    selectLanguage: 'ભાષા પસંદ કરો',
    tapToSpeak: 'માઈક દબાવો અને બોલો',
    listening: 'સાંભળી રહ્યો છું... હવે બોલો',
    listeningHint: 'પાક, જથ્થો (કિલો/ક્વિન્ટલ) અને ગામ કે શહેરનું નામ બોલો',
    processing: 'નજીકની મંડીઓ તપાસી રહ્યો છું...',
    aiThinking: 'જવાબ તૈયાર કરી રહ્યો છું...',
    followUpHeading: 'આગળનો પ્રશ્ન પૂછો:',
    followUpChips: [
      'મારે આ જ મંડીમાં કેમ વેચવું જોઈએ?',
      'જો હું બે દિવસ રાહ જોઉં તો?',
      'સૌથી નજીકની મંડી કઈ છે?',
      'મને સરળ ગુજરાતીમાં સમજાવો',
    ],
    speaking: 'સલાહ સંભળાવી રહ્યો છું...',
    stopSpeaking: 'અવાજ બંધ કરો',
    hearAgain: 'સલાહ ફરીથી સાંભળો',
    retryVoice: 'ફરીથી બોલો',
    editQuery: 'વિગત સુધારો',
    newQuery: 'નવો સવાલ',
    textFallbackPlaceholder: 'અહીં લખો (દા.ત. આણંદમાં 500 કિલો ટમેટા વેચવા છે)...',
    sendBtn: 'મંડી જુઓ',
    unsupportedVoiceTitle: 'આ બ્રાઉઝરમાં વોઈસ ઇનપુટ ઉપલબ્ધ નથી',
    unsupportedVoiceDesc:
      'તમે નીચે ટાઈપ કરીને અથવા ઉદાહરણ પસંદ કરીને મંડીની સરખામણી કરી શકો છો.',
    micDeniedTitle: 'માઈક્રોફોનની પરવાનગી જરૂરી છે',
    micDeniedDesc:
      'બોલવા માટે કૃપા કરીને બ્રાઉઝરમાં માઈક્રોફોનની પરવાનગી આપો, અથવા નીચે ટાઈપ કરો.',
    noisyRetryPrompt:
      'અવાજ સ્પષ્ટ સંભળાયો નહીં. શાંત જગ્યાએથી "ફરીથી બોલો" દબાવો અથવા નીચે લખો.',
    exampleHeading: 'બોલીને અથવા ક્લિક કરીને અજમાવો:',
    examples: [
      'મારી પાસે આણંદમાં 500 કિલો ટમેટા છે, ક્યાં વેચું?',
      'Maru 800 kg magfali Rajkot ma vechvu che',
      'અમદાવાદમાં 10 ક્વિન્ટલ કપાસનો ભાવ શું છે?',
      'I have 500 kg of tomatoes in Bangalore',
    ],
    youSaid: 'તમે કહ્યું',
    extractedSummary: 'સમજાયેલી વિગતો',
    cropLabel: 'પાક',
    quantityLabel: 'જથ્થો',
    locationLabel: 'સ્થળ',
    missingLabel: 'બાકી વિગત',
    conversationTitle: 'સહાયક વાતચીત',
    recommendedBadge: 'સૌથી વધુ ચોખ્ખી કમાણી',
    bestChoiceTitle: 'ભલામણ કરેલ મંડી',
    comparisonTitle: 'નજીકની 3 મંડીઓની સરખામણી',
    distanceLabel: 'અંતર',
    modalPriceLabel: 'મોડલ ભાવ',
    priceRangeLabel: 'લઘુત્તમ–મહત્તમ',
    grossRevenueLabel: 'કુલ આવક',
    totalExpensesLabel: 'અંદાજિત ખર્ચ',
    netEarningsLabel: 'અંદાજિત ચોખ્ખી કમાણી',
    expenseBreakdownTitle: 'ખર્ચની વિગતવાર માહિતી',
    transportLabel: 'પરિવહન ભાડું',
    loadingLabel: 'ભરાઈ / ઉતરાઈ',
    marketFeesLabel: 'મંડી ફી',
    otherExpensesLabel: 'અન્ય ખર્ચ',
    perQuintal: '/ ક્વિન્ટલ',
    kmAway: 'કિમી',
    kgUnit: 'કિલો',
    askCrop: 'તમે કયો પાક વેચવા માંગો છો? જેમ કે ટમેટા, ડુંગળી કે મગફળી.',
    askQuantity: 'તમારી પાસે કેટલો જથ્થો છે? કિલો કે ક્વિન્ટલમાં જણાવો.',
    askLocation: 'ચોક્કસ! તમે કયા ગામ કે શહેરમાંથી વેચો છો?',
    askMissingMultiple: (missing) =>
      `નજીકની મંડીઓ સરખાવવા માટે કૃપા કરીને ${missing.join(' અને ')} જણાવો.`,
    toolsSectionTitle: 'પાક વેચાણ માટે વધારાના ઉપયોગી સાધનો (નમૂના)',
    sellNowVsWaitTitle: 'અત્યારે વેચવું કે રાહ જોવી?',
    illustrativeLabel: 'ઉદાહરણ માહિતી • SAMPLE DATA',
    perishabilityLabel: 'બગડવાની ઝડપ',
    shelfLifeLabel: 'અંદાજિત ટકાઉ સમય',
    daysLabel: 'દિવસ',
    trend7dLabel: '7 દિવસનો નમૂના ભાવ ટ્રેન્ડ (₹/ક્વિન્ટલ)',
    sellNowBadge: 'અત્યારે વેચવું વધુ સારું',
    flexibleBadge: 'બજાર જોઈને નિર્ણય લો',
    canWaitBadge: 'થોડી રાહ જોઈ શકો છો',
    sellNowDesc:
      'આ પાક જલ્દી બગડી જાય તેવો છે. રાહ જોવાથી વજન અને ગુણવત્તા ઘટી શકે છે, તેથી આજે જ શ્રેષ્ઠ મંડીમાં વેચવું સુરક્ષિત છે.',
    flexibleDesc:
      'મધ્યમ ટકાઉ પાક. જો સૂકો સંગ્રહ હોય તો થોડા દિવસ ભાવ જોઈ શકાય, નહીંતર સારા ભાવે વેચી દેવું.',
    canWaitDesc:
      'આ પાક જલ્દી બગડતો નથી અને નમૂના ટ્રેન્ડ ઉપર જઈ રહ્યો છે. સંગ્રહ સુરક્ષિત હોય તો થોડા દિવસ રાહ જોઈ શકાય.',
    mspCalcTitle: 'લઘુત્તમ વેચાણ ભાવ કેલ્ક્યુલેટર',
    desiredProfitLabel: 'અપેક્ષિત નફો (₹)',
    requiredMinPriceLabel: 'જરૂરી લઘુત્તમ ભાવ',
    currentBestModalLabel: 'શ્રેષ્ઠ મંડી મોડલ ભાવ',
    mspAboveWarning: 'તમારો લક્ષિત ભાવ શ્રેષ્ઠ નમૂના મંડી ભાવ કરતાં વધુ છે.',
    mspSafeNote: 'શ્રેષ્ઠ નમૂના મંડી ભાવ તમારા ખર્ચ અને નફાને આવરી લે છે!',
    weatherTitle: 'હવામાનની સમજ',
    weatherSampleLabel: 'SAMPLE WEATHER SCENARIO (નમૂના હવામાન)',
    rainChanceLabel: 'વરસાદની શક્યતા',
    humidityLabel: 'ભેજ',
  },
};
