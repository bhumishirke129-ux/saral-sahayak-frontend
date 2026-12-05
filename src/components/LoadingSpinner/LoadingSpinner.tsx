import { useApp } from '@/hooks/useApp';
import './LoadingSpinner.css';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingSpinner({ label, size = 'md' }: LoadingSpinnerProps) {
  const { t } = useApp();
  const sizeClass =
    size === 'sm' ? 'ss-spinner--sm' : size === 'lg' ? 'ss-spinner--lg' : '';

  return (
    <div className="ss-loading-panel" role="status" aria-live="polite">
      <span className={`ss-spinner ${sizeClass}`} aria-hidden="true" />
      <p className="ss-text-secondary">{label ?? t.common.loading}</p>
    </div>
  );
}
