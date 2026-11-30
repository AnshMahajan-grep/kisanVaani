import { useCallback, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Sprout,
  Square,
  Volume2,
} from 'lucide-react';
import dataset from './data/mandis.json';
import { TRANSLATIONS } from './i18n/translations';
import { useVoiceAssistant } from './hooks/useVoiceAssistant';
import { compareMandis } from './utils/mandiEngine';
import { extractEntities } from './utils/nlu';
import {
  buildFollowUpFallback,
  detectRequestedLanguage,
  mapHistoryForBackend,
  requestAIChatResponse,
} from './utils/aiClient';
import { MandiComparisonSection } from './components/MandiComparisonSection';
import { DecisionToolsSection } from './components/DecisionToolsSection';
import type {
  ComparisonResult,
  ConversationMessage,
  CropId,
  ExtractedEntities,
  LanguageCode,
  MandiDataset,
} from './types/kisanvaani';

const typedDataset = dataset as MandiDataset;

const LANGUAGES: Array<{ code: LanguageCode; label: string; native: string }> = [
  { code: 'en-IN', label: 'English', native: 'English' },
  { code: 'hi-IN', label: 'Hindi', native: 'हिंदी' },
  { code: 'gu-IN', label: 'Gujarati', native: 'ગુજરાતી' },
];

export function App() {
  const [lang, setLang] = useState<LanguageCode>('en-IN');
  const [textInput, setTextInput] = useState('');
  const [draftEntities, setDraftEntities] = useState<ExtractedEntities>({});
  const [expectedMissing, setExpectedMissing] = useState<
    'crop' | 'quantity' | 'location' | undefined
  >(undefined);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  const t = TRANSLATIONS[lang];
  const voice = useVoiceAssistant();

  const appendMessage = useCallback(
    (role: 'farmer' | 'assistant', text: string, messageLang: LanguageCode) => {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role,
          text,
          language: messageLang,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    },
    []
  );

  const runComparisonAndSpeak = useCallback(
    async (
      crop: CropId,
      quantityKg: number,
      location: string,
      activeLang: LanguageCode,
      userQuery: string,
      historySnapshot: ConversationMessage[]
    ) => {
      const result = compareMandis(crop, quantityKg, location);
      setComparison(result);
      setExpectedMissing(undefined);

      const fallbackText = result.spokenSummary[activeLang];
      setIsGeneratingAI(true);
      const aiRes = await requestAIChatResponse({
        message: userQuery,
        language: activeLang,
        extracted: { crop, quantityKg, location },
        comparison: result,
        history: mapHistoryForBackend(historySnapshot),
        fallbackText,
      });
      setIsGeneratingAI(false);

      appendMessage('assistant', aiRes.reply, activeLang);
      voice.speak(aiRes.reply, activeLang);
    },
    [appendMessage, voice]
  );

  const processUserQuery = useCallback(
    async (rawText: string, activeLang: LanguageCode = lang) => {
      const trimmed = rawText.trim();
      if (!trimmed) return;

      const ui = TRANSLATIONS[activeLang];
      const historySnapshot = messages;
      appendMessage('farmer', trimmed, activeLang);

      const newlyExtracted = extractEntities(trimmed, expectedMissing);

      // If user asks a fresh complete query when a comparison was already shown, start fresh
      const isFreshComplete =
        Boolean(newlyExtracted.crop && newlyExtracted.quantityKg && newlyExtracted.location);

      // Contextual follow-up question on an existing comparison (e.g. "Why this mandi?", "What if I wait 2 days?")
      const isFollowUpOnExistingComparison =
        Boolean(comparison) &&
        !expectedMissing &&
        !isFreshComplete &&
        !newlyExtracted.crop &&
        !newlyExtracted.quantityKg &&
        !newlyExtracted.location;

      if (isFollowUpOnExistingComparison && comparison) {
        const replyLang = detectRequestedLanguage(trimmed, activeLang);
        const fallback = buildFollowUpFallback(trimmed, comparison, replyLang);
        setIsGeneratingAI(true);
        const aiRes = await requestAIChatResponse({
          message: trimmed,
          language: replyLang,
          extracted: draftEntities,
          comparison,
          history: mapHistoryForBackend(historySnapshot),
          fallbackText: fallback,
        });
        setIsGeneratingAI(false);

        appendMessage('assistant', aiRes.reply, replyLang);
        voice.speak(aiRes.reply, replyLang);
        return;
      }

      const merged: ExtractedEntities = isFreshComplete
        ? newlyExtracted
        : {
            crop: newlyExtracted.crop ?? draftEntities.crop,
            quantityKg: newlyExtracted.quantityKg ?? draftEntities.quantityKg,
            location: newlyExtracted.location ?? draftEntities.location,
          };

      setDraftEntities(merged);

      const missingFields: Array<'crop' | 'quantity' | 'location'> = [];
      if (!merged.crop) missingFields.push('crop');
      if (!merged.quantityKg) missingFields.push('quantity');
      if (!merged.location) missingFields.push('location');

      if (missingFields.length === 0 && merged.crop && merged.quantityKg && merged.location) {
        await runComparisonAndSpeak(
          merged.crop,
          merged.quantityKg,
          merged.location,
          activeLang,
          trimmed,
          historySnapshot
        );
        return;
      }

      // Ask targeted spoken follow-up question for missing information
      setComparison(null);
      const nextMissing = missingFields[0];
      setExpectedMissing(nextMissing);

      let followUp = '';
      if (missingFields.length === 1) {
        if (nextMissing === 'crop') followUp = ui.askCrop;
        else if (nextMissing === 'quantity') followUp = ui.askQuantity;
        else followUp = ui.askLocation;
      } else {
        const labels = missingFields.map((f) =>
          f === 'crop' ? ui.cropLabel : f === 'quantity' ? ui.quantityLabel : ui.locationLabel
        );
        followUp = ui.askMissingMultiple(labels);
      }

      setIsGeneratingAI(true);
      const aiRes = await requestAIChatResponse({
        message: trimmed,
        language: activeLang,
        extracted: merged,
        comparison: null,
        history: mapHistoryForBackend(historySnapshot),
        fallbackText: followUp,
      });
      setIsGeneratingAI(false);

      appendMessage('assistant', aiRes.reply, activeLang);
      voice.speak(aiRes.reply, activeLang);
    },
    [
      appendMessage,
      comparison,
      draftEntities,
      expectedMissing,
      lang,
      messages,
      runComparisonAndSpeak,
      voice,
    ]
  );

  const handleMicClick = () => {
    if (voice.isListening) {
      voice.stopListening();
      return;
    }
    voice.clearError();
    voice.startListening(lang, (transcript) => {
      processUserQuery(transcript, lang);
    });
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    const query = textInput;
    setTextInput('');
    processUserQuery(query, lang);
  };

  const handleExampleClick = (example: string) => {
    voice.stopSpeaking();
    setDraftEntities({});
    setExpectedMissing(undefined);
    processUserQuery(example, lang);
  };

  const handleReset = () => {
    voice.stopSpeaking();
    voice.stopListening();
    voice.clearError();
    setDraftEntities({});
    setExpectedMissing(undefined);
    setComparison(null);
    setMessages([]);
    setIsEditingDetails(false);
  };

  const handleLanguageChange = (newLang: LanguageCode) => {
    voice.stopSpeaking();
    setLang(newLang);
    // Re-generate localized explanation/spoken summary if comparison exists
    if (comparison) {
      const updated = compareMandis(
        comparison.crop.id,
        comparison.quantityKg,
        comparison.location
      );
      setComparison(updated);
    }
  };

  const handleManualDetailsApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (draftEntities.crop && draftEntities.quantityKg && draftEntities.location) {
      setIsEditingDetails(false);
      void runComparisonAndSpeak(
        draftEntities.crop,
        draftEntities.quantityKg,
        draftEntities.location,
        lang,
        `${draftEntities.quantityKg} kg ${draftEntities.crop} in ${draftEntities.location}`,
        messages
      );
    }
  };

  const activeCropName = useMemo(() => {
    if (!draftEntities.crop) return null;
    const c = typedDataset.crops.find((item) => item.id === draftEntities.crop);
    return c?.names[lang] ?? draftEntities.crop;
  }, [draftEntities.crop, lang]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] text-[#1C2A1E]">
      {/* Top Header */}
      <header className="sticky top-0 z-20 border-b border-emerald-900/10 bg-white/90 backdrop-blur-md">
        <div className="mx-auto max-w-5xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-xs">
              <Sprout className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-emerald-950">
                  {t.appName}
                </h1>
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900 border border-amber-200">
                  {t.sampleDataBadge}
                </span>
              </div>
              <p className="text-xs text-emerald-800 font-medium">{t.tagline}</p>
            </div>
          </div>

          {/* Language Selector */}
          <div
            role="group"
            aria-label={t.selectLanguage}
            className="flex items-center gap-1 rounded-xl bg-stone-100 p-1 border border-stone-200"
          >
            {LANGUAGES.map((l) => {
              const active = lang === l.code;
              return (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => handleLanguageChange(l.code)}
                  aria-pressed={active}
                  className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-stone-700 hover:bg-white hover:text-stone-900'
                  }`}
                >
                  {l.native}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-6 sm:py-8 space-y-6">
        {/* Sample Data Notice */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs sm:text-sm text-amber-950 flex items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" />
          <p>{t.sampleDataDisclaimer}</p>
        </div>

        {/* Hero Voice Interaction Card */}
        <section className="rounded-3xl border border-emerald-900/10 bg-white p-5 sm:p-8 shadow-sm text-center space-y-6">
          <div className="max-w-2xl mx-auto space-y-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-emerald-950">{t.greeting}</h2>
            <p className="text-sm sm:text-base text-stone-600">{t.subGreeting}</p>
          </div>

          {/* Central Microphone Button */}
          <div className="flex flex-col items-center justify-center gap-3 py-2">
            <div className="relative flex items-center justify-center">
              {voice.isListening && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full bg-emerald-500/30 animate-pulse-ring"
                />
              )}
              <button
                type="button"
                onClick={handleMicClick}
                disabled={!voice.isSpeechRecognitionSupported}
                aria-label={voice.isListening ? t.listening : t.tapToSpeak}
                className={`relative z-10 flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full shadow-lg transition-transform active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  voice.isListening
                    ? 'bg-rose-600 text-white ring-4 ring-rose-200'
                    : 'bg-emerald-700 text-white hover:bg-emerald-800 ring-4 ring-emerald-100'
                }`}
              >
                {voice.isListening ? (
                  <Square className="h-9 w-9 fill-current" />
                ) : voice.isSpeechRecognitionSupported ? (
                  <Mic className="h-11 w-11" />
                ) : (
                  <MicOff className="h-10 w-10" />
                )}
              </button>
            </div>

            <div className="space-y-1">
              <p className="text-base sm:text-lg font-bold text-emerald-950">
                {voice.isListening
                  ? t.listening
                  : isGeneratingAI
                    ? t.aiThinking
                    : voice.isSpeaking
                      ? t.speaking
                      : t.tapToSpeak}
              </p>
              <p className="text-xs sm:text-sm text-stone-500">{t.listeningHint}</p>
            </div>

            {/* Live Interim Transcript */}
            {voice.interimTranscript && (
              <div className="max-w-lg rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-950">
                “{voice.interimTranscript}”
              </div>
            )}

            {/* Speaking Stop Control */}
            {voice.isSpeaking && (
              <button
                type="button"
                onClick={voice.stopSpeaking}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-100 px-3.5 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-200 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{t.stopSpeaking}</span>
              </button>
            )}
          </div>

          {/* Unsupported / Permission Denied / Noisy Retry Banners */}
          {!voice.isSpeechRecognitionSupported && (
            <div className="mx-auto max-w-xl rounded-2xl border border-amber-300 bg-amber-50 p-4 text-left text-xs sm:text-sm text-amber-950">
              <p className="font-bold">{t.unsupportedVoiceTitle}</p>
              <p className="mt-1 text-amber-900">{t.unsupportedVoiceDesc}</p>
            </div>
          )}

          {voice.permissionState === 'denied' && (
            <div className="mx-auto max-w-xl rounded-2xl border border-rose-300 bg-rose-50 p-4 text-left text-xs sm:text-sm text-rose-950">
              <p className="font-bold">{t.micDeniedTitle}</p>
              <p className="mt-1">{t.micDeniedDesc}</p>
            </div>
          )}

          {(voice.voiceError === 'no-speech' || voice.voiceError === 'audio-capture') && (
            <div className="mx-auto max-w-xl rounded-2xl border border-amber-300 bg-amber-50 p-4 text-left text-xs sm:text-sm text-amber-950 flex flex-wrap items-center justify-between gap-3">
              <p className="flex-1">{t.noisyRetryPrompt}</p>
              <button
                type="button"
                onClick={handleMicClick}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.retryVoice}</span>
              </button>
            </div>
          )}

          {/* Text Input Fallback */}
          <form onSubmit={handleTextSubmit} className="mx-auto max-w-2xl flex gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={t.textFallbackPlaceholder}
              aria-label={t.textFallbackPlaceholder}
              className="flex-1 rounded-2xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm sm:text-base text-stone-900 placeholder:text-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-700 px-4 sm:px-5 py-3 text-sm font-bold text-white shadow-xs hover:bg-emerald-800 active:scale-[0.99] transition cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">{t.sendBtn}</span>
            </button>
          </form>

          {/* Example Prompts */}
          <div className="pt-2 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {t.exampleHeading}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {t.examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleExampleClick(ex)}
                  className="rounded-full border border-emerald-200 bg-emerald-50/70 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-emerald-900 hover:bg-emerald-100 transition cursor-pointer text-left"
                >
                  “{ex}”
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Understood Details & Conversation History */}
        {(messages.length > 0 ||
          draftEntities.crop ||
          draftEntities.quantityKg ||
          draftEntities.location) && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Extracted Entities Summary + Inline Correct */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-stone-900 flex items-center gap-2 text-sm sm:text-base">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                  <span>{t.extractedSummary}</span>
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditingDetails((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    <span>{t.editQuery}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-stone-500 hover:text-stone-800 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.newQuery}</span>
                  </button>
                </div>
              </div>

              {!isEditingDetails ? (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between rounded-xl bg-stone-50 px-3 py-2">
                    <dt className="text-stone-500">{t.cropLabel}</dt>
                    <dd className="font-bold text-stone-900">
                      {activeCropName ?? <span className="text-amber-700">{t.missingLabel}</span>}
                    </dd>
                  </div>
                  <div className="flex justify-between rounded-xl bg-stone-50 px-3 py-2">
                    <dt className="text-stone-500">{t.quantityLabel}</dt>
                    <dd className="font-bold text-stone-900">
                      {draftEntities.quantityKg ? (
                        `${draftEntities.quantityKg} ${t.kgUnit}`
                      ) : (
                        <span className="text-amber-700">{t.missingLabel}</span>
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between rounded-xl bg-stone-50 px-3 py-2">
                    <dt className="text-stone-500">{t.locationLabel}</dt>
                    <dd className="font-bold text-stone-900">
                      {draftEntities.location ?? (
                        <span className="text-amber-700">{t.missingLabel}</span>
                      )}
                    </dd>
                  </div>
                </dl>
              ) : (
                <form onSubmit={handleManualDetailsApply} className="space-y-2.5 text-xs sm:text-sm">
                  <div>
                    <label className="block font-semibold text-stone-600 mb-1">
                      {t.cropLabel}
                    </label>
                    <select
                      value={draftEntities.crop ?? ''}
                      onChange={(e) =>
                        setDraftEntities((prev) => ({
                          ...prev,
                          crop: (e.target.value || undefined) as CropId | undefined,
                        }))
                      }
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 font-medium"
                    >
                      <option value="">--</option>
                      {typedDataset.crops.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.names[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-600 mb-1">
                      {t.quantityLabel} ({t.kgUnit})
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={draftEntities.quantityKg ?? ''}
                      onChange={(e) =>
                        setDraftEntities((prev) => ({
                          ...prev,
                          quantityKg: e.target.value ? Number(e.target.value) : undefined,
                        }))
                      }
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 font-medium"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-stone-600 mb-1">
                      {t.locationLabel}
                    </label>
                    <input
                      type="text"
                      value={draftEntities.location ?? ''}
                      onChange={(e) =>
                        setDraftEntities((prev) => ({
                          ...prev,
                          location: e.target.value || undefined,
                        }))
                      }
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 font-medium"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={
                      !draftEntities.crop || !draftEntities.quantityKg || !draftEntities.location
                    }
                    className="w-full rounded-xl bg-emerald-700 py-2 font-bold text-white hover:bg-emerald-800 disabled:opacity-50 cursor-pointer"
                  >
                    {t.sendBtn}
                  </button>
                </form>
              )}
            </div>

            {/* Conversation History */}
            <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs space-y-3">
              <h3 className="font-bold text-stone-900 flex items-center gap-2 text-sm sm:text-base">
                <MessageSquare className="h-4 w-4 text-emerald-700" />
                <span>{t.conversationTitle}</span>
              </h3>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.role === 'farmer' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[90%] rounded-2xl px-4 py-2.5 text-sm ${
                        msg.role === 'farmer'
                          ? 'bg-emerald-700 text-white rounded-br-sm'
                          : 'bg-stone-100 text-stone-900 rounded-bl-sm'
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                    <span className="mt-0.5 text-[10px] text-stone-400 px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                ))}

                {isGeneratingAI && (
                  <div className="flex items-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs sm:text-sm text-emerald-900">
                      <Loader2 className="h-4 w-4 animate-spin text-emerald-700" />
                      <span>{t.aiThinking}</span>
                    </div>
                  </div>
                )}
              </div>

              {comparison && (
                <div className="pt-2 border-t border-stone-100 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                    {t.followUpHeading}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {t.followUpChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        disabled={isGeneratingAI}
                        onClick={() => void processUserQuery(chip, lang)}
                        className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700 hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-900 transition cursor-pointer disabled:opacity-50"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Mandi Comparison Results & P1 Tools */}
        {comparison && (
          <>
            <MandiComparisonSection
              result={comparison}
              lang={lang}
              t={t}
              isSpeaking={voice.isSpeaking}
              onReplayRecommendation={() =>
                voice.speak(comparison.spokenSummary[lang], lang)
              }
              onStopSpeaking={voice.stopSpeaking}
            />
            <DecisionToolsSection result={comparison} lang={lang} t={t} />
          </>
        )}
      </main>

      <footer className="border-t border-stone-200 bg-white/70 py-4 text-center text-xs text-stone-500 px-4">
        <p>
          <strong>KisanVaani</strong> • {t.tagline} • {typedDataset.sampleNotice}
        </p>
      </footer>
    </div>
  );
}

export default App;
