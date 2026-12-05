import logoUrl from '@/assets/saral-sahayak-logo.svg';
import { useApp } from '@/hooks/useApp';
import { scrollToSection, type SectionId } from '@/utils/scroll';
import './Footer.css';

export function Footer() {
  const { t } = useApp();

  const footerLinks: Array<{ id: SectionId; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'upload', label: t.nav.upload },
    { id: 'result', label: t.nav.result },
    { id: 'history', label: t.nav.history },
    { id: 'privacy', label: t.footer.privacyLink },
  ];

  return (
    <footer id="footer" className="ss-footer">
      <div className="ss-container ss-footer__top">
        <div className="ss-footer__brand-row">
          <div className="ss-footer__brand">
            <img src={logoUrl} alt="" className="ss-footer__logo" />
            <div>
              <div>{t.brand.name}</div>
              <div className="ss-text-secondary ss-text-small">{t.brand.tagline}</div>
            </div>
          </div>

          <nav className="ss-footer__links" aria-label="Footer navigation">
            {footerLinks.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  scrollToSection(item.id);
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="ss-alert ss-alert--warning" role="note">
          <span aria-hidden="true">ℹ️</span>
          <div>
            <strong>{t.footer.disclaimerTitle}: </strong>
            <span>{t.footer.disclaimerBody}</span>
          </div>
        </div>

        <div className="ss-footer__bottom">
          <span>{t.footer.copyright}</span>
          <span>{t.home.badge}</span>
        </div>
      </div>
    </footer>
  );
}
