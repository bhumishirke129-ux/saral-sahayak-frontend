import { useState, type FormEvent } from 'react';
import { DocumentPreview } from '@/components/DocumentPreview/DocumentPreview';
import { VoicePlayer } from '@/components/VoicePlayer/VoicePlayer';
import { useApp } from '@/hooks/useApp';
import { ProcessingPage } from '@/pages/Processing/ProcessingPage';
import { scrollToSection } from '@/utils/scroll';
import './ResultPage.css';

export function ResultPage() {
  const {
    activeExplanation,
    pendingUpload,
    isProcessing,
    processingError,
    startExplainDocument,
    t,
  } = useApp();
  const [manualText, setManualText] = useState('');

  if (isProcessing || processingError) {
    return (
      <section id="result" className="ss-page-section">
        <div className="ss-container ss-container--narrow ss-section ss-stack ss-stack--lg">
          <h2>{t.result.title}</h2>
          <ProcessingPage />
        </div>
      </section>
    );
  }

  if (!activeExplanation) {
    return (
      <section id="result" className="ss-page-section">
        <div className="ss-container ss-container--narrow ss-section ss-stack">
          <div className="ss-section-header">
            <span className="ss-section-eyebrow">{t.nav.result}</span>
            <h2>{t.result.title}</h2>
          </div>
          <div className="ss-card ss-card--highlight ss-stack">
            <h3>{t.result.emptyTitle}</h3>
            <p className="ss-text-secondary">{t.result.emptyBody}</p>
          </div>
        </div>
      </section>
    );
  }

  const documentName =
    activeExplanation.documentTitle?.trim() ||
    activeExplanation.fileName?.trim() ||
    t.result.notAvailable;
  const documentType = activeExplanation.documentType?.trim() || t.result.notAvailable;
  const summaryText = activeExplanation.summary?.trim();
  const amountDue = activeExplanation.amountDue?.trim();
  const dueDate = activeExplanation.deadline?.trim();

  const warningItems: string[] = [];
  if (activeExplanation.uncertaintyNote?.trim()) {
    warningItems.push(activeExplanation.uncertaintyNote.trim());
  }
  if (Array.isArray(activeExplanation.warnings)) {
    activeExplanation.warnings.forEach((item) => {
      const cleaned = item.trim();
      if (cleaned && !warningItems.includes(cleaned)) {
        warningItems.push(cleaned);
      }
    });
  }

  const requiredDocs = (activeExplanation.requiredDocuments ?? [])
    .map((doc) => doc.trim())
    .filter(Boolean);

  const actionSteps = (activeExplanation.actionSteps ?? [])
    .map((step) => step.trim())
    .filter(Boolean);

  const matchingPendingFile =
    pendingUpload?.file && pendingUpload.fileName === activeExplanation.fileName
      ? pendingUpload.file
      : null;

  const hasOriginalPreview = Boolean(activeExplanation.sourcePreviewUrl || matchingPendingFile);

  if (activeExplanation.readable === false) {
    const handleManualTextSubmit = (event: FormEvent) => {
      event.preventDefault();
      const trimmed = manualText.trim();
      if (!trimmed) return;
      void startExplainDocument({
        file: null,
        previewUrl: '',
        fileName: activeExplanation.fileName || 'typed-notice.txt',
        question: activeExplanation.userQuestion ?? pendingUpload?.question ?? '',
        documentText: trimmed,
      });
    };

    return (
      <section id="result" className="ss-page-section">
        <div className="ss-container ss-section ss-stack ss-stack--lg">
          <div className="ss-section-header">
            <span className="ss-section-eyebrow">{t.nav.result}</span>
            <h2>{t.result.unreadableTitle}</h2>
            <p className="ss-text-secondary">{t.result.unreadableBody}</p>
          </div>

          {activeExplanation.uncertaintyNote && (
            <div className="ss-alert ss-alert--warning" role="status">
              {activeExplanation.uncertaintyNote}
            </div>
          )}

          <div className="ss-result-layout">
            <div className="ss-stack ss-stack--lg">
              <div className="ss-card ss-card--cream ss-stack">
                <ul className="ss-result-warning-list">
                  {t.result.unreadableTips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
                <div className="ss-result-actions">
                  <button
                    type="button"
                    className="ss-btn ss-btn--primary"
                    onClick={() => scrollToSection('upload')}
                  >
                    {t.result.goUpload}
                  </button>
                </div>
              </div>

              <form className="ss-card ss-stack" onSubmit={handleManualTextSubmit}>
                <label htmlFor="manual-notice-text" className="ss-field__label">
                  {t.result.manualTextLabel}
                </label>
                <textarea
                  id="manual-notice-text"
                  className="ss-textarea"
                  rows={4}
                  value={manualText}
                  onChange={(e) => setManualText(e.target.value)}
                  placeholder={t.result.manualTextPlaceholder}
                />
                <div>
                  <button
                    type="submit"
                    className="ss-btn ss-btn--secondary"
                    disabled={!manualText.trim() || isProcessing}
                  >
                    {t.result.manualTextSubmit}
                  </button>
                </div>
              </form>
            </div>

            {hasOriginalPreview && (
              <aside className="ss-result-sidebar">
                <DocumentPreview
                  title={t.result.originalDocumentHeading}
                  file={matchingPendingFile}
                  previewUrl={activeExplanation.sourcePreviewUrl}
                  fileName={activeExplanation.fileName ?? 'document'}
                  fileSize={activeExplanation.fileSize}
                  fileType={activeExplanation.fileType}
                />
              </aside>
            )}
          </div>
        </div>
      </section>
    );
  }

  const speechText = [
    documentName,
    `${t.result.documentTypeLabel}: ${documentType}`,
    summaryText ?? '',
    amountDue ? `${t.result.amountLabel}: ${amountDue}` : '',
    dueDate ? `${t.result.deadlineLabel}: ${dueDate}` : '',
    ...warningItems,
    requiredDocs.length > 0 ? `${t.result.requiredDocumentsHeading}: ${requiredDocs.join(', ')}` : '',
    ...activeExplanation.keyPoints.map((kp) => `${kp.label}: ${kp.value}`),
    ...actionSteps,
  ]
    .filter((segment) => segment.trim().length > 0)
    .join('. ');

  return (
    <section id="result" className="ss-page-section">
      <div className="ss-container ss-section ss-stack ss-stack--lg">
        {/* 1. Document Name & Type Header */}
        <header className="ss-result-header ss-stack">
          <div className="ss-result-header__meta">
            <span className="ss-section-eyebrow">{t.nav.result}</span>
            <span className="ss-badge">
              {t.result.documentTypeLabel}: {documentType}
            </span>
            {activeExplanation.isUncertain && (
              <span className="ss-badge ss-badge--accent">{t.result.uncertaintyBadge}</span>
            )}
            {activeExplanation.isDemoFallback && (
              <span className="ss-badge ss-badge--cream">{t.result.demoNoticeBadge}</span>
            )}
          </div>

          <div>
            <h2>{documentName}</h2>
            {activeExplanation.fileName && activeExplanation.fileName !== documentName && (
              <p className="ss-text-secondary ss-text-small">{activeExplanation.fileName}</p>
            )}
            <p className="ss-text-secondary ss-text-small">{t.result.savedToHistory}</p>
          </div>
        </header>

        {/* 8. Listen Button */}
        <VoicePlayer textToRead={speechText || documentName} />

        {/* 3. Separate Cards for Amount and Due Date */}
        <div className="ss-result-metrics" aria-label={`${t.result.amountLabel} & ${t.result.deadlineLabel}`}>
          <article className="ss-result-metric-card ss-result-metric-card--amount">
            <div className="ss-result-metric-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 4h12M6 9h12M9 4c3 0 5 2 5 5s-2 5-5 5H6l8 6"
                />
              </svg>
            </div>
            <div>
              <span className="ss-result-metric-card__label">{t.result.amountLabel}</span>
              <p
                className={`ss-result-metric-card__value ${
                  !amountDue ? 'ss-result-unavailable' : ''
                }`}
              >
                {amountDue || t.result.notAvailable}
              </p>
            </div>
          </article>

          <article className="ss-result-metric-card ss-result-metric-card--date">
            <div className="ss-result-metric-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 2v4M8 2v4M3 10h18" />
              </svg>
            </div>
            <div>
              <span className="ss-result-metric-card__label">{t.result.deadlineLabel}</span>
              <p
                className={`ss-result-metric-card__value ${
                  !dueDate ? 'ss-result-unavailable' : ''
                }`}
              >
                {dueDate || t.result.notAvailable}
              </p>
            </div>
          </article>
        </div>

        <div className="ss-result-layout">
          <div className="ss-stack ss-stack--lg">
            {/* 2. Summary Card */}
            <div className="ss-card ss-card--highlight ss-stack">
              <h3 className="ss-card__title">{t.result.summaryHeading}</h3>
              {summaryText ? (
                <p>{summaryText}</p>
              ) : (
                <p className="ss-result-unavailable">{t.result.notAvailable}</p>
              )}

              {activeExplanation.keyPoints.length > 0 && (
                <div className="ss-stack">
                  <h4>{t.result.keyDetailsHeading}</h4>
                  <div className="ss-result-facts">
                    {activeExplanation.keyPoints.map((point) => (
                      <div key={`${point.label}-${point.value}`} className="ss-result-fact">
                        <span className="ss-result-fact__label">{point.label}</span>
                        <span className="ss-result-fact__value">{point.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 4. Important Notices & Warnings */}
            <div className="ss-card ss-result-warning-card ss-stack">
              <h3 className="ss-card__title ss-result-warning-card__title">
                <span aria-hidden="true">⚠️</span>
                <span>{t.result.warningsHeading}</span>
              </h3>
              {warningItems.length > 0 ? (
                <ul className="ss-result-warning-list">
                  {warningItems.map((warning) => (
                    <li key={warning}>{warning}</li>
                  ))}
                </ul>
              ) : (
                <p className="ss-result-unavailable">{t.result.notAvailable}</p>
              )}
            </div>

            {/* 5. Required Documents */}
            <div className="ss-card ss-stack">
              <h3 className="ss-card__title">{t.result.requiredDocumentsHeading}</h3>
              {requiredDocs.length > 0 ? (
                <ul className="ss-result-docs-list">
                  {requiredDocs.map((doc) => (
                    <li key={doc} className="ss-result-docs-item">
                      <span className="ss-result-docs-check" aria-hidden="true">
                        ✓
                      </span>
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ss-result-unavailable">{t.result.notAvailable}</p>
              )}
            </div>

            {/* 6. Step-by-Step Guidance */}
            <div className="ss-card ss-card--accent ss-stack">
              <h3 className="ss-card__title">{t.result.actionStepsHeading}</h3>
              {actionSteps.length > 0 ? (
                <ol className="ss-result-steps">
                  {actionSteps.map((step, index) => (
                    <li key={`${index}-${step}`} className="ss-result-step">
                      <span className="ss-result-step__number" aria-hidden="true">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="ss-result-unavailable">{t.result.notAvailable}</p>
              )}
            </div>
          </div>

          {/* 9. Original Uploaded Document Preview */}
          <aside className="ss-result-sidebar ss-stack ss-stack--lg">
            {hasOriginalPreview ? (
              <DocumentPreview
                title={t.result.originalDocumentHeading}
                file={matchingPendingFile}
                previewUrl={activeExplanation.sourcePreviewUrl}
                fileName={activeExplanation.fileName ?? documentName}
                fileSize={activeExplanation.fileSize}
                fileType={activeExplanation.fileType}
              />
            ) : (
              <div className="ss-card ss-stack">
                <h3 className="ss-card__title">{t.result.originalDocumentHeading}</h3>
                <p className="ss-result-unavailable">{t.result.notAvailable}</p>
              </div>
            )}
          </aside>
        </div>

        <div className="ss-result-actions">
          <button
            type="button"
            className="ss-btn ss-btn--primary"
            onClick={() => scrollToSection('follow-up')}
          >
            {t.result.askFollowUp}
          </button>
          <button
            type="button"
            className="ss-btn ss-btn--outline"
            onClick={() => scrollToSection('upload')}
          >
            {t.result.uploadAnother}
          </button>
        </div>
      </div>
    </section>
  );
}
