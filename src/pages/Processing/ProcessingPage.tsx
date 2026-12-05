import { ErrorMessage } from '@/components/ErrorMessage/ErrorMessage';
import { LoadingSpinner } from '@/components/LoadingSpinner/LoadingSpinner';
import { useApp } from '@/hooks/useApp';
import './ProcessingPage.css';

export function ProcessingPage() {
  const {
    isProcessing,
    processingStep,
    processingError,
    pendingUpload,
    startExplainDocument,
    cancelProcessing,
    clearProcessingError,
    t,
  } = useApp();

  if (!isProcessing && !processingError) {
    return null;
  }

  const progressPercent = processingStep === 0 ? 35 : processingStep === 1 ? 70 : 95;
  const steps = [
    t.processing.stepReading,
    t.processing.stepTranslating,
    t.processing.stepFormatting,
  ];

  if (processingError) {
    return (
      <ErrorMessage
        message={processingError}
        onRetry={pendingUpload ? () => void startExplainDocument(pendingUpload) : undefined}
        onDismiss={clearProcessingError}
      />
    );
  }

  return (
    <div className="ss-card ss-stack ss-stack--lg ss-processing-card">
      <h3>{t.processing.title}</h3>
      <p className="ss-text-secondary">{t.processing.subtitle}</p>
      <LoadingSpinner size="lg" label={steps[processingStep]} />

      <div
        className="ss-progress"
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`ss-progress__bar ss-progress__bar--step-${processingStep}`} />
      </div>

      <ul className="ss-processing-steps">
        {steps.map((label, index) => (
          <li
            key={label}
            className={`ss-processing-step ${
              index <= processingStep ? 'ss-processing-step--active' : ''
            }`}
          >
            {label}
          </li>
        ))}
      </ul>

      <div>
        <button type="button" className="ss-btn ss-btn--ghost" onClick={cancelProcessing}>
          {t.processing.cancelButton}
        </button>
      </div>
    </div>
  );
}
