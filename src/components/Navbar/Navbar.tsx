import { useEffect, useState, type MouseEvent } from 'react';
import logoUrl from '@/assets/saral-sahayak-logo.svg';
import { LanguageSelector } from '@/components/LanguageSelector/LanguageSelector';
import { useApp } from '@/hooks/useApp';
import { SECTION_IDS, scrollToSection, type SectionId } from '@/utils/scroll';
import './Navbar.css';

export function Navbar() {
  const { t } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [isScrolled, setIsScrolled] = useState(false);

  const navItems: Array<{ id: SectionId; label: string }> = [
    { id: 'home', label: t.nav.home },
    { id: 'upload', label: t.nav.upload },
    { id: 'result', label: t.nav.result },
    { id: 'follow-up', label: t.nav.followUp },
    { id: 'history', label: t.nav.history },
    { id: 'privacy', label: t.nav.privacy },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.25, 0.5],
      },
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const handleNavClick = (event: MouseEvent<HTMLAnchorElement>, id: SectionId) => {
    event.preventDefault();
    setActiveSection(id);
    setMobileMenuOpen(false);
    scrollToSection(id);
  };

  const getLinkClass = (id: SectionId) =>
    `ss-navbar__link ${activeSection === id ? 'ss-navbar__link--active' : ''}`;

  return (
    <header className={`ss-navbar ${isScrolled ? 'ss-navbar--scrolled' : ''}`}>
      <div className="ss-container ss-navbar__inner">
        <a
          href="#home"
          className="ss-navbar__brand"
          onClick={(event) => handleNavClick(event, 'home')}
        >
          <img src={logoUrl} alt="" className="ss-navbar__logo" />
          <span className="ss-navbar__brand-text">
            <span className="ss-navbar__brand-name">{t.brand.name}</span>
            <span className="ss-navbar__tagline">{t.brand.tagline}</span>
          </span>
        </a>

        <nav className="ss-navbar__links" aria-label="Main navigation">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={getLinkClass(item.id)}
              onClick={(event) => handleNavClick(event, item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ss-navbar__actions">
          <LanguageSelector />
          <button
            type="button"
            className="ss-navbar__toggle"
            aria-expanded={mobileMenuOpen}
            aria-label={t.nav.menuLabel}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            <span aria-hidden="true">{mobileMenuOpen ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="ss-navbar__mobile-panel" aria-label="Mobile navigation">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={getLinkClass(item.id)}
              onClick={(event) => handleNavClick(event, item.id)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
