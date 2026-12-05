import { useState } from 'react';
import { useApp } from '@/hooks/useApp';
import { scrollToSection } from '@/utils/scroll';

export function HistoryPage() {
  const { history, selectHistoryItem, removeHistoryItem, clearHistory, t } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleOpen = (id: string) => {
    selectHistoryItem(id);
    scrollToSection('result');
  };

  return (
    <section id="history" className="ss-page-section">
      <div className="ss-container ss-container--narrow ss-section ss-stack ss-stack--lg">
        <div className="ss-card__header">
          <div className="ss-section-header">
            <span className="ss-section-eyebrow">{t.nav.history}</span>
            <h2>{t.history.title}</h2>
            <p className="ss-text-secondary">{t.history.subtitle}</p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              className="ss-btn ss-btn--danger ss-btn--sm"
              onClick={() => setConfirmOpen(true)}
            >
              {t.history.clearAll}
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="ss-card ss-stack">
            <h3>{t.history.emptyTitle}</h3>
            <p className="ss-text-secondary">{t.history.emptyBody}</p>
          </div>
        ) : (
          <div className="ss-stack">
            {history.map(({ explanation }) => (
              <article key={explanation.id} className="ss-card ss-card--interactive ss-stack">
                <div className="ss-card__header">
                  <div className="ss-stack">
                    <div className="ss-cluster">
                      <span className="ss-badge">{explanation.documentType}</span>
                      <span className="ss-text-secondary ss-text-small">
                        {new Date(explanation.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="ss-card__title">{explanation.documentTitle}</h3>
                  </div>
                </div>

                <p className="ss-text-secondary">{explanation.summary}</p>

                <div className="ss-card__footer">
                  <button
                    type="button"
                    className="ss-btn ss-btn--primary ss-btn--sm"
                    onClick={() => handleOpen(explanation.id)}
                  >
                    {t.history.viewResult}
                  </button>
                  <button
                    type="button"
                    className="ss-btn ss-btn--danger ss-btn--sm"
                    onClick={() => removeHistoryItem(explanation.id)}
                  >
                    {t.history.deleteItem}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {confirmOpen && (
          <div
            className="ss-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="clear-history-title"
          >
            <div className="ss-modal">
              <div className="ss-modal__header">
                <h3 id="clear-history-title" className="ss-card__title">
                  {t.history.confirmClearTitle}
                </h3>
              </div>
              <div className="ss-modal__body">
                <p>{t.history.confirmClearBody}</p>
              </div>
              <div className="ss-modal__footer">
                <button
                  type="button"
                  className="ss-btn ss-btn--ghost"
                  onClick={() => setConfirmOpen(false)}
                >
                  {t.history.cancelAction}
                </button>
                <button
                  type="button"
                  className="ss-btn ss-btn--danger"
                  onClick={() => {
                    clearHistory();
                    setConfirmOpen(false);
                  }}
                >
                  {t.history.confirmAction}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
