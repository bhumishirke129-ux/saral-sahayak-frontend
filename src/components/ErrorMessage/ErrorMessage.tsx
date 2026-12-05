import { useApp } from '@/hooks/useApp';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorMessage({ title, message, onRetry, onDismiss }: ErrorMessageProps) {
  const { t } = useApp();

  return (
    <div className="ss-error-box" role="alert">
      <div className="ss-card__header">
        <h3 className="ss-error-box__title">{title ?? t.common.errorTitle}</h3>
        {onDismiss && (
          <button
            type="button"
            className="ss-btn ss-btn--ghost ss-btn--sm"
            onClick={onDismiss}
            aria-label={t.common.remove}
          >
            ✕
          </button>
        )}
      </div>
      <p>{message}</p>
      {onRetry && (
        <div>
          <button type="button" className="ss-btn ss-btn--danger ss-btn--sm" onClick={onRetry}>
            {t.common.retry}
          </button>
        </div>
      )}
    </div>
  );
}
