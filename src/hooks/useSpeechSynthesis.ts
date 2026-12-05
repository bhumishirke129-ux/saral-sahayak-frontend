import { useCallback, useEffect, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS } from '@/translations';
import type { LanguageCode } from '@/types/document';

export type SpeechStatus = 'idle' | 'speaking' | 'paused';

export function useSpeechSynthesis(language: LanguageCode) {
  const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [status, setStatus] = useState<SpeechStatus>('idle');
  const [rate, setRate] = useState<number>(0.95);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = useCallback(() => {
    if (!isSupported) return;
    activeUtteranceRef.current = null;
    window.speechSynthesis.cancel();
    setStatus('idle');
  }, [isSupported]);

  useEffect(() => {
    return () => {
      if (isSupported) {
        activeUtteranceRef.current = null;
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  const speak = useCallback(
    (text: string) => {
      if (!isSupported || !text.trim()) return;

      activeUtteranceRef.current = null;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const targetLocale =
        LANGUAGE_OPTIONS.find((item) => item.code === language)?.speechLocale ?? 'en-IN';
      utterance.lang = targetLocale;
      utterance.rate = rate;

      const availableVoices = window.speechSynthesis.getVoices();
      const matchingVoice = availableVoices.find((voice) =>
        voice.lang.toLowerCase().startsWith(language),
      );
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      activeUtteranceRef.current = utterance;

      utterance.onstart = () => {
        if (activeUtteranceRef.current === utterance) setStatus('speaking');
      };
      utterance.onpause = () => {
        if (activeUtteranceRef.current === utterance) setStatus('paused');
      };
      utterance.onresume = () => {
        if (activeUtteranceRef.current === utterance) setStatus('speaking');
      };
      utterance.onend = () => {
        if (activeUtteranceRef.current === utterance) {
          activeUtteranceRef.current = null;
          setStatus('idle');
        }
      };
      utterance.onerror = () => {
        if (activeUtteranceRef.current === utterance) {
          activeUtteranceRef.current = null;
          setStatus('idle');
        }
      };

      window.speechSynthesis.speak(utterance);
      setStatus('speaking');
    },
    [isSupported, language, rate],
  );

  const pause = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.pause();
    setStatus('paused');
  }, [isSupported]);

  const resume = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.resume();
    setStatus('speaking');
  }, [isSupported]);

  return {
    isSupported,
    status,
    rate,
    setRate,
    speak,
    pause,
    resume,
    stop,
  };
}
