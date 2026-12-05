export type LanguageCode = 'mr' | 'hi' | 'en';

export type SampleNoticeKey = 'propertyTax' | 'electricityBill';

export interface ExplanationKeyPoint {
  label: string;
  value: string;
}

export interface DocumentExplanation {
  id: string;
  createdAt: string;
  language: LanguageCode;
  readable?: boolean;
  documentTitle: string;
  documentType: string;
  summary: string;
  keyPoints: ExplanationKeyPoint[];
  actionSteps: string[];
  deadline?: string;
  amountDue?: string;
  warnings?: string[];
  requiredDocuments?: string[];
  isUncertain: boolean;
  uncertaintyNote?: string;
  sourcePreviewUrl?: string;
  documentText?: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  userQuestion?: string;
  isDemoFallback?: boolean;
}

export interface FollowUpEntry {
  id: string;
  question: string;
  answer: string;
  createdAt: string;
}

export interface HistoryRecord {
  explanation: DocumentExplanation;
  followUps: FollowUpEntry[];
}

export interface ExplainDocumentRequest {
  file?: File | null;
  imageDataUrl?: string;
  documentText?: string;
  fileName?: string;
  language: LanguageCode;
  question?: string;
  sampleKey?: SampleNoticeKey;
}

export interface FollowUpRequest {
  explanation: DocumentExplanation;
  question: string;
  language: LanguageCode;
  photoFile?: File | null;
}
