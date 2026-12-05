import { useCallback, useEffect, useRef } from 'react';
import { useApp } from '@/hooks/useApp';
import {
  useSpeechRecognition,
  type SpeechRecognitionErrorCode,
} from '@/hooks/useSpeechRecognition';
import './VoiceQuestionInput.css';

interface VoiceQuestionInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (nextValue: string) => void;
  placeholder?: string;
  helpText?: string;
  multiline?: boolean;
  disabled?: boolean;
}

function appendSpokenText(existing: string, spoken: string): string {
  const cleanedSpoken = spoken.trim();
  if (!cleanedSpoken) return existing;
  if (!existing.trim()) return cleanedSpoken;
  const needsSpace = !/\s$/.test(existing);
  return `${existing}${needsSpace ? ' ' : ''}${cleanedSpoken}`;
}

export function VoiceQuestionInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  helpText,
  multiline = false,
  disabled = false,
}: VoiceQuestionInputProps) {
  const { language, t } = useApp();

  // Keep latest value & onChange in refs so final transcript callbacks never use stale closures
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const handleFinalTranscript = useCallback((transcript: string) => {
    const next = appendSpokenText(valueRef.current, transcript);
    valueRef.current = next;
    onChangeRef.current(next);
  }, []);

  const {
    isSupported,
    isListening,
    interimTranscript,
    errorCode,
    stopListening,
    toggleListening,
    clearError,
  } = useSpeechRecognition({
    language,
    onFinalTranscript: handleFinalTranscript,
  });

  useEffect(() => {
    if (disabled && isListening) {
      stopListening();
    }
  }, [disabled, isListening, stopListening]);

  const getErrorMessage = (code: SpeechRecognitionErrorCode | null): string => {
    switch (code) {
      case 'permissionDenied':
        return t.voice.micPermissionDenied;
      case 'noSpeech':
        return t.voice.micNoSpeech;
      case 'noMic':
        return t.voice.micNoDevice;
      case 'network':
        return t.voice.micNetworkError;
      case 'unsupported':
        return t.voice.micUnsupported;
      case 'generic':
        return t.voice.micGenericError;
      default:
        return '';
    }
  };

  const errorMessage = getErrorMessage(errorCode);

  return (
    <div className="ss-voice-input">
      <div className="ss-voice-input__header">
        <label htmlFor={id} className="ss-label">
          {label}
        </label>

        {isSupported && (
          <button
            type="button"
            className={`ss-btn ss-btn--sm ss-voice-input__mic-btn ${
              isListening ? 'ss-btn--danger ss-voice-input__mic-btn--listening' : 'ss-btn--outline'
            }`}
            onClick={toggleListening}
            disabled={disabled}
            aria-pressed={isListening}
            aria-label={isListening ? t.voice.stopListening : t.voice.speakQuestion}
          >
            {isListening ? (
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="ss-voice-input__icon"
                aria-hidden="true"
              >
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="ss-voice-input__icon"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 10v2a7 7 0 0 1-14 0v-2"
                />
                <line x1="12" y1="19" x2="12" y2="23" strokeLinecap="round" />
                <line x1="8" y1="23" x2="16" y2="23" strokeLinecap="round" />
              </svg>
            )}
            <span>{isListening ? t.voice.stopListening : t.voice.speakQuestion}</span>
          </button>
        )}
      </div>

      {multiline ? (
        <textarea
          id={id}
          className="ss-textarea"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
        />
      ) : (
        <input
          id={id}
          type="text"
          className="ss-input"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          disabled={disabled}
        />
      )}

      {isListening && (
        <div className="ss-alert ss-alert--info ss-voice-input__listening-box" role="status" aria-live="polite">
          <div className="ss-voice-input__listening-title">
            <span className="ss-voice-input__dot" aria-hidden="true" />
            <span>{t.voice.listeningActive}</span>
          </div>
          {interimTranscript && (
            <span className="ss-voice-input__interim">“{interimTranscript}”</span>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="ss-alert ss-alert--warning ss-voice-input__error-row" role="alert">
          <span>{errorMessage}</span>
          <button
            type="button"
            className="ss-btn ss-btn--ghost ss-btn--sm"
            onClick={clearError}
            aria-label={t.common.remove}
          >
            ✕
          </button>
        </div>
      )}

      {!isSupported && (
        <span className="ss-help-text">{t.voice.micUnsupported}</span>
      )}

      {helpText && <span className="ss-help-text">{helpText}</span>}
    </div>
  );
}
