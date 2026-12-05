import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer/Footer';
import { Navbar } from '@/components/Navbar/Navbar';
import './MainLayout.css';

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="ss-layout">
      <a href="#main-content" className="ss-skip-link">
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="ss-layout__main">
        {children}
      </main>
      <Footer />
    </div>
  );
}
