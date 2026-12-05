export type SectionId = 'home' | 'upload' | 'result' | 'follow-up' | 'history' | 'privacy';

export const SECTION_IDS: SectionId[] = [
  'home',
  'upload',
  'result',
  'follow-up',
  'history',
  'privacy',
];

export function scrollToSection(sectionId: SectionId): void {
  const element = document.getElementById(sectionId);
  if (!element) return;

  element.scrollIntoView({ behavior: 'smooth', block: 'start' });

  if (window.history && window.history.replaceState) {
    window.history.replaceState(null, '', `#${sectionId}`);
  }
}
