import { useApp } from '@/hooks/useApp';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { scrollToSection } from '@/utils/scroll';
import './HomePage.css';

export function HomePage() {
  const { t } = useApp();
  const featuresReveal = useScrollReveal();
  const howReveal = useScrollReveal();

  return (
    <section id="home" className="ss-page-section">
      <div className="ss-container ss-section ss-stack ss-stack--lg">
        <div className="ss-home-hero">
          <div className="ss-home-hero__grid">
            <div className="ss-home-hero__content ss-stack">
              <div>
                <span className="ss-badge ss-badge--accent">{t.home.badge}</span>
              </div>
              <h1>{t.home.heroTitle}</h1>
              <p className="ss-home-hero__subtitle">{t.home.heroSubtitle}</p>

              <div className="ss-cluster">
                <button
                  type="button"
                  className="ss-btn ss-btn--primary ss-btn--lg"
                  onClick={() => scrollToSection('upload')}
                >
                  <span>{t.home.primaryCta}</span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    className="ss-home-hero__cta-icon"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m0 0-6-6m6 6 6-6" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="ss-home-hero__visual" aria-hidden="true">
              <svg
                viewBox="0 0 360 300"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="ss-home-hero__illustration"
              >
                <rect x="24" y="28" width="210" height="244" rx="18" fill="#FFFFFF" stroke="#E5E2D9" strokeWidth="2" />
                <rect x="44" y="50" width="90" height="14" rx="7" fill="#0D746B" />
                <rect x="44" y="78" width="166" height="10" rx="5" fill="#E5E2D9" />
                <rect x="44" y="98" width="146" height="10" rx="5" fill="#E5E2D9" />
                <rect x="44" y="118" width="158" height="10" rx="5" fill="#E5E2D9" />
                <rect x="44" y="148" width="168" height="52" rx="12" fill="#F5F3EB" stroke="#CFC9BA" strokeWidth="1.5" />
                <rect x="58" y="164" width="70" height="8" rx="4" fill="#0D746B" />
                <rect x="58" y="180" width="110" height="8" rx="4" fill="#D9A441" />
                <rect x="44" y="216" width="84" height="28" rx="14" fill="#E6F3F1" stroke="#99D5CF" strokeWidth="1.5" />
                <circle cx="62" cy="230" r="6" fill="#0D746B" />
                <rect x="74" y="226" width="40" height="8" rx="4" fill="#0D746B" />

                {/* Floating Clarity Card */}
                <rect x="176" y="72" width="160" height="132" rx="18" fill="#0D746B" />
                <circle cx="206" cy="104" r="14" fill="#D9A441" />
                <path
                  d="M200 104.5l4 4 8-8.5"
                  stroke="#FFFFFF"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <rect x="230" y="96" width="84" height="10" rx="5" fill="#FFFFFF" fillOpacity="0.92" />
                <rect x="230" y="112" width="58" height="8" rx="4" fill="#E6F3F1" fillOpacity="0.7" />
                <rect x="196" y="138" width="120" height="10" rx="5" fill="#FFFFFF" fillOpacity="0.88" />
                <rect x="196" y="156" width="104" height="10" rx="5" fill="#FFFFFF" fillOpacity="0.65" />
                <rect x="196" y="174" width="76" height="10" rx="5" fill="#D9A441" />

                {/* Audio Wave Badge */}
                <rect x="210" y="218" width="116" height="44" rx="22" fill="#FDF5E4" stroke="#EED194" strokeWidth="2" />
                <circle cx="234" cy="240" r="11" fill="#D9A441" />
                <path d="M231 235l7 5-7 5v-10Z" fill="#FFFFFF" />
                <rect x="254" y="232" width="4" height="16" rx="2" fill="#0D746B" />
                <rect x="263" y="228" width="4" height="24" rx="2" fill="#0D746B" />
                <rect x="272" y="234" width="4" height="12" rx="2" fill="#0D746B" />
                <rect x="281" y="230" width="4" height="20" rx="2" fill="#0D746B" />
                <rect x="290" y="235" width="4" height="10" rx="2" fill="#0D746B" />
              </svg>
            </div>
          </div>
        </div>

        <div
          ref={featuresReveal.ref}
          className={`ss-stack ss-reveal ${featuresReveal.isVisible ? 'ss-reveal--visible' : ''}`}
          aria-labelledby="home-features-heading"
        >
          <h2 id="home-features-heading">{t.home.featuresTitle}</h2>
          <div className="ss-grid ss-grid--3">
            <article className="ss-card ss-card--interactive ss-card--highlight">
              <div className="ss-home-feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
                </svg>
              </div>
              <h3>{t.home.feature1Title}</h3>
              <p className="ss-text-secondary">{t.home.feature1Desc}</p>
            </article>

            <article className="ss-card ss-card--interactive ss-card--accent">
              <div className="ss-home-feature-icon ss-home-feature-icon--accent" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 11l3 3L22 4" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                </svg>
              </div>
              <h3>{t.home.feature2Title}</h3>
              <p className="ss-text-secondary">{t.home.feature2Desc}</p>
            </article>

            <article className="ss-card ss-card--interactive ss-card--highlight">
              <div className="ss-home-feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              </div>
              <h3>{t.home.feature3Title}</h3>
              <p className="ss-text-secondary">{t.home.feature3Desc}</p>
            </article>
          </div>
        </div>

        <div
          ref={howReveal.ref}
          className={`ss-card ss-card--cream ss-stack ss-reveal ${
            howReveal.isVisible ? 'ss-reveal--visible' : ''
          }`}
          aria-labelledby="home-how-heading"
        >
          <h2 id="home-how-heading">{t.home.howTitle}</h2>
          <ol className="ss-home-step-list">
            <li className="ss-home-step-item">
              <span className="ss-home-step-num" aria-hidden="true">
                01
              </span>
              <span>{t.home.step1}</span>
            </li>
            <li className="ss-home-step-item">
              <span className="ss-home-step-num" aria-hidden="true">
                02
              </span>
              <span>{t.home.step2}</span>
            </li>
            <li className="ss-home-step-item">
              <span className="ss-home-step-num" aria-hidden="true">
                03
              </span>
              <span>{t.home.step3}</span>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
