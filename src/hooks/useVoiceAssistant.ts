import { useCallback, useEffect, useRef, useState } from 'react';
import type { LanguageCode } from '../types/kisanvaani';

export type VoiceErrorType = 'not-allowed' | 'no-speech' | 'audio-capture' | 'network' | 'aborted' | null;
export type MicPermissionState = 'prompt' | 'granted' | 'denied' | 'unsupported';

interface SpeechRecognitionResultEventLike {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function useVoiceAssistant() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState<VoiceErrorType>(null);

  const recognitionConstructor = getSpeechRecognitionConstructor();
  const isSpeechRecognitionSupported = Boolean(recognitionConstructor);
  const isSpeechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  const [permissionState, setPermissionState] = useState<MicPermissionState>(
    isSpeechRecognitionSupported ? 'prompt' : 'unsupported'
  );

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!isSpeechSynthesisSupported) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [isSpeechSynthesisSupported]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (isSpeechSynthesisSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSpeechSynthesisSupported]);

  const stopSpeaking = useCallback(() => {
    if (!isSpeechSynthesisSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSpeechSynthesisSupported]);

  const speak = useCallback(
    (text: string, lang: LanguageCode, onEnd?: () => void) => {
      if (!isSpeechSynthesisSupported || !text.trim()) {
        onEnd?.();
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = 0.94;
      utterance.pitch = 1.0;

      const voices = voicesRef.current.length > 0 ? voicesRef.current : window.speechSynthesis.getVoices();
      const langPrefix = lang.split('-')[0].toLowerCase();
      const exactVoice = voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase());
      const prefixVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (exactVoice || prefixVoice) {
        utterance.voice = exactVoice ?? prefixVoice ?? null;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        setIsSpeaking(false);
        onEnd?.();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        onEnd?.();
      };

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [isSpeechSynthesisSupported]
  );

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (lang: LanguageCode, onFinalResult: (transcript: string) => void) => {
      const Ctor = getSpeechRecognitionConstructor();
      if (!Ctor) {
        setPermissionState('unsupported');
        return;
      }

      // Stop assistant speech before opening mic
      stopSpeaking();
      setVoiceError(null);
      setInterimTranscript('');

      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore abort errors on idle instance
      }

      const recognition = new Ctor();
      recognition.lang = lang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      let finalCollected = '';

      recognition.onstart = () => {
        setIsListening(true);
        setPermissionState('granted');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const text = res[0]?.transcript ?? '';
          if (res.isFinal) {
            finalCollected += (finalCollected ? ' ' : '') + text.trim();
          } else {
            interim += text;
          }
        }
        setInterimTranscript((finalCollected + ' ' + interim).trim());
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        const err = event.error;
        if (err === 'not-allowed' || err === 'service-not-allowed') {
          setPermissionState('denied');
          setVoiceError('not-allowed');
        } else if (err === 'no-speech') {
          setVoiceError('no-speech');
        } else if (err === 'audio-capture') {
          setVoiceError('audio-capture');
        } else if (err === 'network') {
          setVoiceError('network');
        } else if (err === 'aborted') {
          setVoiceError('aborted');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        const cleaned = finalCollected.trim();
        if (cleaned) {
          setInterimTranscript('');
          onFinalResult(cleaned);
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
      } catch {
        setIsListening(false);
        setVoiceError('audio-capture');
      }
    },
    [stopSpeaking]
  );

  const clearError = useCallback(() => setVoiceError(null), []);

  return {
    isSpeechRecognitionSupported,
    isSpeechSynthesisSupported,
    isListening,
    isSpeaking,
    interimTranscript,
    permissionState,
    voiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    clearError,
  };
}
