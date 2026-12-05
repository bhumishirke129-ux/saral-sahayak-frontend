import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { explainDocument } from '@/services/api';
import { translations, type TranslationDictionary } from '@/translations';
import type {
  DocumentExplanation,
  FollowUpEntry,
  HistoryRecord,
  LanguageCode,
  SampleNoticeKey,
} from '@/types/document';
import {
  loadHistoryRecords,
  loadStoredLanguage,
  saveHistoryRecords,
  saveStoredLanguage,
} from '@/utils/storage';

export interface PendingUploadState {
  file: File | null;
  previewUrl: string;
  fileName: string;
  fileSize?: number;
  fileType?: string;
  question: string;
  sampleKey?: SampleNoticeKey;
  documentText?: string;
}

interface AppContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  pendingUpload: PendingUploadState | null;
  setPendingUpload: (upload: PendingUploadState | null) => void;
  activeExplanation: DocumentExplanation | null;
  setActiveExplanation: (explanation: DocumentExplanation | null) => void;
  isProcessing: boolean;
  processingStep: number;
  processingError: string;
  startExplainDocument: (upload: PendingUploadState) => Promise<void>;
  cancelProcessing: () => void;
  clearProcessingError: () => void;
  history: HistoryRecord[];
  saveExplanationToHistory: (explanation: DocumentExplanation) => void;
  addFollowUpToHistory: (documentId: string, entry: FollowUpEntry) => void;
  removeHistoryItem: (documentId: string) => void;
  clearHistory: () => void;
  selectHistoryItem: (documentId: string) => void;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(() => loadStoredLanguage());
  const [pendingUpload, setPendingUpload] = useState<PendingUploadState | null>(null);
  const [history, setHistory] = useState<HistoryRecord[]>(() => loadHistoryRecords());
  const [activeExplanation, setActiveExplanation] = useState<DocumentExplanation | null>(() => {
    const initialHistory = loadHistoryRecords();
    return initialHistory[0]?.explanation ?? null;
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState(0);
  const [processingError, setProcessingError] = useState('');
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.translate = false;
    document.documentElement.setAttribute('translate', 'no');
    saveStoredLanguage(language);
  }, [language]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
  }, []);

  const saveExplanationToHistory = useCallback((explanation: DocumentExplanation) => {
    setActiveExplanation(explanation);
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.explanation.id !== explanation.id);
      const next: HistoryRecord[] = [{ explanation, followUps: [] }, ...filtered];
      saveHistoryRecords(next);
      return next;
    });
  }, []);

  const cancelProcessing = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsProcessing(false);
    setProcessingStep(0);
  }, []);

  const clearProcessingError = useCallback(() => {
    setProcessingError('');
  }, []);

  const startExplainDocument = useCallback(
    async (upload: PendingUploadState) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setPendingUpload(upload);
      setProcessingError('');
      setProcessingStep(0);
      setIsProcessing(true);

      const timer1 = window.setTimeout(() => setProcessingStep(1), 500);
      const timer2 = window.setTimeout(() => setProcessingStep(2), 1100);

      try {
        const result = await explainDocument(
          {
            file: upload.file,
            imageDataUrl: upload.previewUrl,
            documentText: upload.documentText,
            fileName: upload.fileName,
            language,
            question: upload.question,
            sampleKey: upload.sampleKey,
          },
          controller.signal,
        );
        if (result.readable === false) {
          setActiveExplanation(result);
        } else {
          saveExplanationToHistory(result);
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setProcessingError(
          err instanceof Error ? err.message : translations[language].common.errorTitle,
        );
      } finally {
        window.clearTimeout(timer1);
        window.clearTimeout(timer2);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
          setIsProcessing(false);
        }
      }
    },
    [language, saveExplanationToHistory],
  );

  const addFollowUpToHistory = useCallback((documentId: string, entry: FollowUpEntry) => {
    setHistory((prev) => {
      const next = prev.map((item) =>
        item.explanation.id === documentId
          ? { ...item, followUps: [...item.followUps, entry] }
          : item,
      );
      saveHistoryRecords(next);
      return next;
    });
  }, []);

  const removeHistoryItem = useCallback((documentId: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.explanation.id !== documentId);
      saveHistoryRecords(next);
      return next;
    });
    setActiveExplanation((current) => (current?.id === documentId ? null : current));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setActiveExplanation(null);
    saveHistoryRecords([]);
  }, []);

  const selectHistoryItem = useCallback(
    (documentId: string) => {
      const match = history.find((item) => item.explanation.id === documentId);
      if (match) {
        setActiveExplanation(match.explanation);
      }
    },
    [history],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      language,
      setLanguage,
      t: translations[language],
      pendingUpload,
      setPendingUpload,
      activeExplanation,
      setActiveExplanation,
      isProcessing,
      processingStep,
      processingError,
      startExplainDocument,
      cancelProcessing,
      clearProcessingError,
      history,
      saveExplanationToHistory,
      addFollowUpToHistory,
      removeHistoryItem,
      clearHistory,
      selectHistoryItem,
    }),
    [
      language,
      setLanguage,
      pendingUpload,
      activeExplanation,
      isProcessing,
      processingStep,
      processingError,
      startExplainDocument,
      cancelProcessing,
      clearProcessingError,
      history,
      saveExplanationToHistory,
      addFollowUpToHistory,
      removeHistoryItem,
      clearHistory,
      selectHistoryItem,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
