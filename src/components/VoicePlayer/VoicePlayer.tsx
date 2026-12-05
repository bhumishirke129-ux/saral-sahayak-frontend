import { useApp } from '@/hooks/useApp';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import './VoicePlayer.css';

interface VoicePlayerProps {
  textToRead: string;
}

export function VoicePlayer({ textToRead }: VoicePlayerProps) {
  const { language, t } = useApp();
  const { isSupported, status, rate, setRate, speak, pause, resume, stop } =
    useSpeechSynthesis(language);

  if (!isSupported) {
    return (
      <div className="ss-alert ss-alert--info" role="status">
        <span>{t.voice.unsupported}</span>
      </div>
    );
  }

  return (
    <div className="ss-card ss-card--cream">
      <div className="ss-voice-player__controls">
        <div className="ss-cluster">
          {status === 'idle' && (
            <button
              type="button"
              className="ss-btn ss-btn--primary"
              onClick={() => speak(textToRead)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="ss-voice-player__icon"
                aria-hidden="true"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
              <span>{t.voice.play}</span>
            </button>
          )}
          {status === 'speaking' && (
            <button type="button" className="ss-btn ss-btn--accent" onClick={pause}>
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="ss-voice-player__icon"
                aria-hidden="true"
              >
                <rect x="6" y="4" width="4" height="16" rx="1" />
                <rect x="14" y="4" width="4" height="16" rx="1" />
              </svg>
              <span>{t.voice.pause}</span>
            </button>
          )}
          {status === 'paused' && (
            <button type="button" className="ss-btn ss-btn--primary" onClick={resume}>
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="ss-voice-player__icon"
                aria-hidden="true"
              >
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              <span>{t.voice.resume}</span>
            </button>
          )}
          {status !== 'idle' && (
            <button type="button" className="ss-btn ss-btn--outline" onClick={stop}>
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="ss-voice-player__icon"
                aria-hidden="true"
              >
                <rect x="5" y="5" width="14" height="14" rx="2" />
              </svg>
              <span>{t.voice.stop}</span>
            </button>
          )}
        </div>

        <label className="ss-voice-player__speed">
          <span className="ss-text-small ss-text-secondary">{t.voice.speedLabel}:</span>
          <select
            className="ss-select ss-voice-player__select"
            value={rate}
            onChange={(event) => setRate(Number(event.target.value))}
          >
            <option value={0.8}>0.8x</option>
            <option value={0.95}>1.0x</option>
            <option value={1.15}>1.15x</option>
          </select>
        </label>
      </div>

      {status === 'speaking' && (
        <div className="ss-alert ss-alert--info ss-voice-player__status" role="status">
          <span>{t.voice.readingActive}</span>
        </div>
      )}
    </div>
  );
}
