import { useState, type FormEvent } from 'react';
import { ErrorMessage } from '@/components/ErrorMessage/ErrorMessage';
import { LoadingSpinner } from '@/components/LoadingSpinner/LoadingSpinner';
import { VoiceQuestionInput } from '@/components/VoiceQuestionInput/VoiceQuestionInput';
import { useApp } from '@/hooks/useApp';
import { useSpeechSynthesis } from '@/hooks/useSpeechSynthesis';
import { askFollowUpQuestion } from '@/services/api';

export function FollowUpPage() {
  const { activeExplanation, pendingUpload, addFollowUpToHistory, history, language, t } = useApp();
  const [question, setQuestion] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [followUpError, setFollowUpError] = useState('');
  const [speakingEntryId, setSpeakingEntryId] = useState<string | null>(null);
  const { isSupported: isTtsSupported, status: ttsStatus, speak, stop } =
    useSpeechSynthesis(language);

  if (!activeExplanation || activeExplanation.readable === false) {
    return (
      <section id="follow-up" className="ss-page-section ss-page-section--alt">
        <div className="ss-container ss-container--narrow ss-section ss-stack">
          <div className="ss-section-header">
            <span className="ss-section-eyebrow">{t.nav.followUp}</span>
            <h2>{t.followUp.title}</h2>
          </div>
          <div className="ss-card ss-card--highlight ss-stack">
            <p className="ss-text-secondary">{t.followUp.noDocument}</p>
          </div>
        </div>
      </section>
    );
  }

  const activeRecord = history.find((item) => item.explanation.id === activeExplanation.id);
  const thread = activeRecord?.followUps ?? [];

  const matchingPendingFile =
    pendingUpload?.file && pendingUpload.fileName === activeExplanation.fileName
      ? pendingUpload.file
      : null;

  const submitQuestion = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isSubmitting) return;

    setFollowUpError('');
    setIsSubmitting(true);
    try {
      const answer = await askFollowUpQuestion({
        explanation: activeExplanation,
        question: trimmed,
        language,
        photoFile: matchingPendingFile,
      });
      addFollowUpToHistory(activeExplanation.id, {
        id: `fu-${Date.now()}`,
        question: trimmed,
        answer,
        createdAt: new Date().toISOString(),
      });
      setQuestion('');
    } catch (err) {
      setFollowUpError(
        err instanceof Error ? err.message : t.common.errorTitle,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitQuestion(question);
  };

  return (
    <section id="follow-up" className="ss-page-section ss-page-section--alt">
      <div className="ss-container ss-container--narrow ss-section ss-stack ss-stack--lg">
        <div className="ss-section-header">
          <span className="ss-section-eyebrow">{t.nav.followUp}</span>
          <div>
            <span className="ss-badge">{activeExplanation.documentTitle}</span>
          </div>
          <h2>{t.followUp.title}</h2>
          <p className="ss-text-secondary">{t.followUp.subtitle}</p>
        </div>

        <div className="ss-card ss-card--cream ss-stack">
          <h3 className="ss-card__title">{t.followUp.suggestedTitle}</h3>
          <div className="ss-cluster">
            {t.followUp.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="ss-btn ss-btn--outline ss-btn--sm"
                disabled={isSubmitting}
                onClick={() => void submitQuestion(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <form className="ss-card ss-stack" onSubmit={handleSubmit}>
          <VoiceQuestionInput
            id="follow-up-input"
            label={t.followUp.inputLabel}
            value={question}
            onChange={setQuestion}
            placeholder={t.followUp.inputPlaceholder}
            helpText={t.voice.listeningHint}
            disabled={isSubmitting}
          />
          <div className="ss-cluster">
            <button
              type="submit"
              className="ss-btn ss-btn--primary"
              disabled={isSubmitting || !question.trim()}
            >
              {t.followUp.sendButton}
            </button>
          </div>
        </form>

        {followUpError && (
          <ErrorMessage message={followUpError} onDismiss={() => setFollowUpError('')} />
        )}

        {isSubmitting && <LoadingSpinner size="sm" />}

        <div className="ss-stack">
          {thread.length === 0 ? (
            <div className="ss-alert ss-alert--info">{t.followUp.emptyThread}</div>
          ) : (
            thread.map((entry) => {
              const isEntrySpeaking = ttsStatus !== 'idle' && speakingEntryId === entry.id;
              return (
                <article key={entry.id} className="ss-card ss-card--highlight ss-stack">
                  <div className="ss-card__header">
                    <h3 className="ss-card__title">{entry.question}</h3>
                    {isTtsSupported && (
                      <button
                        type="button"
                        className={`ss-btn ss-btn--sm ${
                          isEntrySpeaking ? 'ss-btn--accent' : 'ss-btn--outline'
                        }`}
                        onClick={() => {
                          if (isEntrySpeaking) {
                            stop();
                            setSpeakingEntryId(null);
                          } else {
                            setSpeakingEntryId(entry.id);
                            speak(entry.answer);
                          }
                        }}
                      >
                        {isEntrySpeaking ? t.voice.stopAnswer : t.voice.listenAnswer}
                      </button>
                    )}
                  </div>
                  <p>{entry.answer}</p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
