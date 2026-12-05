import { useEffect } from 'react';
import { AppProvider } from '@/context/AppContext';
import { MainLayout } from '@/layouts/MainLayout';
import { FollowUpPage } from '@/pages/FollowUp/FollowUpPage';
import { HistoryPage } from '@/pages/History/HistoryPage';
import { HomePage } from '@/pages/Home/HomePage';
import { PrivacyPage } from '@/pages/Privacy/PrivacyPage';
import { ResultPage } from '@/pages/Result/ResultPage';
import { UploadPage } from '@/pages/Upload/UploadPage';
import { SECTION_IDS, scrollToSection, type SectionId } from '@/utils/scroll';

export function App() {
  useEffect(() => {
    const hash = window.location.hash.replace('#', '') as SectionId;
    if (hash && SECTION_IDS.includes(hash)) {
      scrollToSection(hash);
    }
  }, []);

  return (
    <AppProvider>
      <MainLayout>
        <HomePage />
        <UploadPage />
        <ResultPage />
        <FollowUpPage />
        <HistoryPage />
        <PrivacyPage />
      </MainLayout>
    </AppProvider>
  );
}

export default App;
