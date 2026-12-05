import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS } from '@/translations';
import type { LanguageCode } from '@/types/document';

export type SpeechRecognitionErrorCode =
  | 'permissionDenied'
  | 'noSpeech'
  | 'noMic'
  | 'network'
  | 'unsupported'
  | 'generic';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((event: Event) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: ((event: Event) => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeechRecognition extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as WindowWithSpeechRecognition;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function mapRecognitionError(errorName: string): SpeechRecognitionErrorCode {
  switch (errorName) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'permissionDenied';
    case 'no-speech':
      return 'noSpeech';
    case 'audio-capture':
      return 'noMic';
    case 'network':
      return 'network';
    default:
      return 'generic';
  }
}

interface UseSpeechRecognitionOptions {
  language: LanguageCode;
  onFinalTranscript: (transcript: string) => void;
}

export function useSpeechRecognition({
  language,
  onFinalTranscript,
}: UseSpeechRecognitionOptions) {
  const isSupported = getSpeechRecognitionConstructor() !== null;
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorCode, setErrorCode] = useState<SpeechRecognitionErrorCode | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const stopTimeoutRef = useRef<number | null>(null);
  const isStoppingRef = useRef(false);
  const interimTranscriptRef = useRef('');
  const onFinalTranscriptRef = useRef(onFinalTranscript);

  useEffect(() => {
    onFinalTranscriptRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  const clearStopTimer = useCallback(() => {
    if (stopTimeoutRef.current !== null) {
      window.clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
  }, []);

  const detachAndAbort = useCallback(
    (instance: SpeechRecognitionInstance | null) => {
      clearStopTimer();
      if (!instance) return;
      instance.onstart = null;
      instance.onresult = null;
      instance.onerror = null;
      instance.onend = null;
      try {
        instance.abort();
      } catch {
        // Ignore abort errors during cleanup
      }
      if (recognitionRef.current === instance) {
        recognitionRef.current = null;
      }
    },
    [clearStopTimer],
  );

  const flushInterimTranscript = useCallback(() => {
    const pending = interimTranscriptRef.current.trim();
    interimTranscriptRef.current = '';
    setInterimTranscript('');
    if (pending) {
      onFinalTranscriptRef.current(pending);
    }
  }, []);

  const stopListening = useCallback(() => {
    const instance = recognitionRef.current;
    setIsListening(false);

    if (!instance) {
      isStoppingRef.current = false;
      clearStopTimer();
      interimTranscriptRef.current = '';
      setInterimTranscript('');
      return;
    }

    isStoppingRef.current = true;
    clearStopTimer();
    try {
      instance.stop();
    } catch {
      flushInterimTranscript();
      detachAndAbort(instance);
      isStoppingRef.current = false;
      return;
    }

    // Fallback in case the browser speech engine hangs on stop() without firing onend
    stopTimeoutRef.current = window.setTimeout(() => {
      if (recognitionRef.current === instance) {
        flushInterimTranscript();
        detachAndAbort(instance);
        isStoppingRef.current = false;
      }
    }, 500);
  }, [clearStopTimer, detachAndAbort, flushInterimTranscript]);

  const clearError = useCallback(() => {
    setErrorCode(null);
  }, []);

  useEffect(() => {
    return () => {
      detachAndAbort(recognitionRef.current);
    };
  }, [detachAndAbort]);

  const prevLanguageRef = useRef(language);

  // Stop active listening only when language actually switches so the next session uses the new locale
  useEffect(() => {
    if (prevLanguageRef.current !== language) {
      prevLanguageRef.current = language;
      if (recognitionRef.current) {
        stopListening();
      }
    }
  }, [language, stopListening]);

  const startListening = useCallback(() => {
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      setErrorCode('unsupported');
      return;
    }

    if (recognitionRef.current) {
      detachAndAbort(recognitionRef.current);
    }

    isStoppingRef.current = false;
    interimTranscriptRef.current = '';
    setErrorCode(null);
    setInterimTranscript('');

    const recognition = new RecognitionCtor();
    const targetLocale =
      LANGUAGE_OPTIONS.find((item) => item.code === language)?.speechLocale ?? 'en-IN';

    recognition.lang = targetLocale;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      if (recognitionRef.current !== recognition || isStoppingRef.current) {
        return;
      }
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) {
        return;
      }

      let interim = '';
      const finalizedChunks: string[] = [];

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript?.trim() ?? '';
        if (!transcript) continue;

        if (result.isFinal) {
          finalizedChunks.push(transcript);
        } else {
          interim = interim ? `${interim} ${transcript}` : transcript;
        }
      }

      if (finalizedChunks.length > 0) {
        interimTranscriptRef.current = '';
        setInterimTranscript('');
        onFinalTranscriptRef.current(finalizedChunks.join(' '));
      }

      if (!isStoppingRef.current) {
        interimTranscriptRef.current = interim;
        setInterimTranscript(interim);
      } else if (interim) {
        interimTranscriptRef.current = interim;
      }
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) {
        return;
      }
      clearStopTimer();
      if (event.error === 'aborted' || isStoppingRef.current) {
        if (isStoppingRef.current) {
          flushInterimTranscript();
        } else {
          interimTranscriptRef.current = '';
          setInterimTranscript('');
        }
        isStoppingRef.current = false;
        setIsListening(false);
        recognitionRef.current = null;
        return;
      }
      setErrorCode(mapRecognitionError(event.error));
      interimTranscriptRef.current = '';
      setInterimTranscript('');
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) {
        return;
      }
      clearStopTimer();
      if (isStoppingRef.current) {
        flushInterimTranscript();
      } else {
        interimTranscriptRef.current = '';
        setInterimTranscript('');
      }
      isStoppingRef.current = false;
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      recognitionRef.current = null;
      isStoppingRef.current = false;
      setIsListening(false);
      setErrorCode('generic');
    }
  }, [clearStopTimer, detachAndAbort, flushInterimTranscript, language]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return {
    isSupported,
    isListening,
    interimTranscript,
    errorCode,
    startListening,
    stopListening,
    toggleListening,
    clearError,
  };
}
