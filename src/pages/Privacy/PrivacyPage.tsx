import { useApp } from '@/hooks/useApp';

export function PrivacyPage() {
  const { t } = useApp();

  return (
    <section id="privacy" className="ss-page-section ss-page-section--alt">
      <div className="ss-container ss-section ss-stack ss-stack--lg">
        <div className="ss-section-header">
          <span className="ss-section-eyebrow">{t.nav.privacy}</span>
          <h2>{t.privacy.title}</h2>
          <p className="ss-text-secondary">{t.privacy.subtitle}</p>
        </div>

        <div className="ss-grid ss-grid--3">
          {t.privacy.points.map((point) => (
            <article key={point.heading} className="ss-card ss-card--interactive ss-card--highlight ss-stack">
              <h3 className="ss-card__title">{point.heading}</h3>
              <p className="ss-text-secondary">{point.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
