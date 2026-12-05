import type {
  DocumentExplanation,
  ExplainDocumentRequest,
  FollowUpRequest,
  LanguageCode,
  SampleNoticeKey,
} from '@/types/document';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

export class ApiServiceError extends Error {
  public readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiServiceError';
    this.status = status;
  }
}

function buildSampleFallback(
  sampleKey: SampleNoticeKey,
  language: LanguageCode,
  previewUrl?: string,
  fileName?: string,
  userQuestion?: string,
): DocumentExplanation {
  const id = `demo-${sampleKey}-${Date.now()}`;
  const createdAt = new Date().toISOString();

  if (sampleKey === 'propertyTax') {
    const contentByLang: Record<LanguageCode, Omit<DocumentExplanation, 'id' | 'createdAt' | 'language'>> = {
      mr: {
        documentTitle: 'पुणे महानगरपालिका — घरपट्टी कर मागणी नोटीस',
        documentType: 'मालमत्ता कर नोटीस',
        summary:
          'ही २०२६-२७ या आर्थिक वर्षाची घरपट्टी भरण्याची नोटीस आहे. एकूण ₹४,८५० कर देय आहे. ३१ मे २०२६ पूर्वी भरल्यास ५% सवलत मिळेल, तर ३० जून २०२६ ही दंडाशिवाय शेवटची तारीख आहे.',
        keyPoints: [
          { label: 'मालमत्ता धारक', value: 'श्री. रमेश कुलकर्णी (वॉर्ड १४, कोथरूड)' },
          { label: 'एकूण कर रक्कम', value: '₹४,८५०' },
          { label: '५% सवलतीची तारीख', value: '३१ मे २०२६ पर्यंत' },
          { label: 'दंडाशिवाय अंतिम तारीख', value: '३० जून २०२६' },
          { label: 'विलंब शुल्क', value: 'मुदतीनंतर दरमहा २% दंड' },
        ],
        actionSteps: [
          '३१ मे २०२६ पूर्वी भरणा केल्यास ५% सवलतीचा लाभ घ्या.',
          'पुणे महापालिकेच्या अधिकृत वेबसाइटवर किंवा जवळच्या नागरी सुविधा केंद्रात रक्कम भरा.',
          'भरणा केल्यानंतर पावती जतन करून ठेवा.',
        ],
        deadline: '30 June 2026',
        amountDue: '₹4,850',
        isUncertain: false,
        sourcePreviewUrl: previewUrl,
        fileName,
        userQuestion,
        isDemoFallback: true,
      },
      hi: {
        documentTitle: 'पुणे नगर निगम — संपत्ति कर मांग नोटिस',
        documentType: 'संपत्ति कर नोटिस',
        summary:
          'यह वर्ष २०२६-२७ के संपत्ति कर भुगतान का नोटिस है। कुल ₹४,८५० कर देय है। ३१ मई २०२६ से पहले भुगतान करने पर ५% छूट मिलेगी और बिना जुर्माने की अंतिम तिथि ३० जून २०२६ है।',
        keyPoints: [
          { label: 'संपत्ति धारक', value: 'श्री रमेश कुलकर्णी (वार्ड १४, कोथरूड)' },
          { label: 'कुल कर राशि', value: '₹४,८५०' },
          { label: '५% छूट की तिथि', value: '३१ मई २०२६ तक' },
          { label: 'बिना जुर्माने की अंतिम तिथि', value: '३० जून २०२६' },
          { label: 'विलंब शुल्क', value: 'तारीख के बाद २% प्रति माह' },
        ],
        actionSteps: [
          '५% छूट पाने के लिए ३१ मई २०२६ से पहले भुगतान करने का प्रयास करें।',
          'नगर निगम की वेबसाइट या नजदीकी वार्ड नागरिक केंद्र पर भुगतान करें।',
          'भुगतान के बाद रसीद सुरक्षित रखें।',
        ],
        deadline: '30 June 2026',
        amountDue: '₹4,850',
        isUncertain: false,
        sourcePreviewUrl: previewUrl,
        fileName,
        userQuestion,
        isDemoFallback: true,
      },
      en: {
        documentTitle: 'Pune Municipal Corporation — Property Tax Notice',
        documentType: 'Property Tax Notice',
        summary:
          'This is your property tax demand notice for 2026–27 totaling ₹4,850. Paying by 31 May 2026 gives a 5% rebate, and 30 June 2026 is the final date before a 2% monthly penalty applies.',
        keyPoints: [
          { label: 'Property Holder', value: 'Shri. Ramesh Kulkarni (Ward 14, Kothrud)' },
          { label: 'Total Annual Tax', value: '₹4,850' },
          { label: '5% Early Rebate Deadline', value: '31 May 2026' },
          { label: 'Last Date Without Penalty', value: '30 June 2026' },
          { label: 'Late Penalty', value: '2% per month after due date' },
        ],
        actionSteps: [
          'Pay before 31 May 2026 to claim the 5% early-payment discount.',
          'Use propertytax.punecorporation.org or visit your Ward Citizen Center.',
          'Keep the payment receipt for your annual records.',
        ],
        deadline: '30 June 2026',
        amountDue: '₹4,850',
        isUncertain: false,
        sourcePreviewUrl: previewUrl,
        fileName,
        userQuestion,
        isDemoFallback: true,
      },
    };

    return { id, createdAt, language, ...contentByLang[language] };
  }

  const billByLang: Record<LanguageCode, Omit<DocumentExplanation, 'id' | 'createdAt' | 'language'>> = {
    mr: {
      documentTitle: 'महावितरण (MSEDCL) — घरगुती वीज बिल',
      documentType: 'वीज बिल',
      summary:
        'नोव्हेंबर २०२६ महिन्याचे हे घरगुती वीज बिल असून १८४ युनिट वापरासाठी ₹१,६४० देय आहेत. २० डिसेंबर २०२६ ही अंतिम तारीख आहे; त्यानंतर ₹१,६८० भरावे लागतील.',
      keyPoints: [
        { label: 'ग्राहक क्रमांक', value: '170042891045' },
        { label: 'वापरलेले युनिट', value: '१८४ kWh' },
        { label: 'देय रक्कम', value: '₹१,६४०' },
        { label: 'अंतिम तारीख', value: '२० डिसेंबर २०२६' },
        { label: 'मुदतीनंतरची रक्कम', value: '₹१,६८०' },
      ],
      actionSteps: [
        '२० डिसेंबर २०२६ पूर्वी ₹१,६४० भरून ₹४० विलंब शुल्क टाळा.',
        'महावितरण ॲप, UPI किंवा जवळच्या बिल भरणा केंद्रावर बिल भरा.',
        '१५ दिवसांपेक्षा जास्त उशीर झाल्यास वीज पुरवठा खंडित होण्याची शक्यता असल्याने वेळेत भरणा करा.',
      ],
      deadline: '20 December 2026',
      amountDue: '₹1,640',
      isUncertain: false,
      sourcePreviewUrl: previewUrl,
      fileName,
      userQuestion,
      isDemoFallback: true,
    },
    hi: {
      documentTitle: 'महावितरण (MSEDCL) — घरेलू बिजली बिल',
      documentType: 'बिजली बिल',
      summary:
        'यह नवंबर २०२६ का घरेलू बिजली बिल है। १८४ यूनिट बिजली उपयोग के लिए ₹१,६४० देय हैं। अंतिम तिथि २० दिसंबर २०२६ है; देरी होने पर ₹१,६८० देने होंगे।',
      keyPoints: [
        { label: 'उपभोक्ता संख्या', value: '170042891045' },
        { label: 'बिजली खपत', value: '१८४ यूनिट (kWh)' },
        { label: 'देय राशि', value: '₹१,६४०' },
        { label: 'अंतिम तिथि', value: '२० दिसंबर २०२६' },
        { label: 'तिथि के बाद राशि', value: '₹१,६८०' },
      ],
      actionSteps: [
        '₹४० अतिरिक्त शुल्क से बचने के लिए २० दिसंबर २०२६ से पहले भुगतान करें।',
        'महावितरण ऐप, UPI या नजदीकी बिल संग्रह केंद्र से भुगतान करें।',
        '१५ दिन से अधिक देरी पर कनेक्शन कटने की चेतावनी है, इसलिए समय पर भुगतान करें।',
      ],
      deadline: '20 December 2026',
      amountDue: '₹1,640',
      isUncertain: false,
      sourcePreviewUrl: previewUrl,
      fileName,
      userQuestion,
      isDemoFallback: true,
    },
    en: {
      documentTitle: 'Mahadiscom (MSEDCL) — Electricity Bill',
      documentType: 'Utility Bill',
      summary:
        'This is your residential electricity bill for November 2026 for 184 units consumed. ₹1,640 is due by 20 December 2026; late payment increases the bill to ₹1,680.',
      keyPoints: [
        { label: 'Consumer Number', value: '170042891045' },
        { label: 'Units Consumed', value: '184 kWh' },
        { label: 'Amount Due', value: '₹1,640' },
        { label: 'Due Date', value: '20 December 2026' },
        { label: 'After Due Date', value: '₹1,680 (Disconnection risk after 15 days)' },
      ],
      actionSteps: [
        'Pay ₹1,640 on or before 20 December 2026 to avoid the ₹40 late fee.',
        'Pay using the Mahavitaran app, UPI, or an authorized collection counter.',
        'Save the transaction confirmation SMS or printed receipt.',
      ],
      deadline: '20 December 2026',
      amountDue: '₹1,640',
      isUncertain: false,
      sourcePreviewUrl: previewUrl,
      fileName,
      userQuestion,
      isDemoFallback: true,
    },
  };

  return { id, createdAt, language, ...billByLang[language] };
}

function buildOfflineFollowUpAnswer(req: FollowUpRequest): string {
  const { explanation, question, language } = req;
  const details = explanation.keyPoints.map((kp) => `${kp.label}: ${kp.value}`).join('; ');

  if (language === 'mr') {
    return `"${question}" या प्रश्नासाठी कागदपत्रातील माहिती: ${explanation.summary} मुख्य तपशील — ${details}. अंतिम पुष्टीसाठी कृपया संबंधित कार्यालयाशी संपर्क साधा.`;
  }
  if (language === 'hi') {
    return `"${question}" के उत्तर में दस्तावेज़ के अनुसार: ${explanation.summary} मुख्य विवरण — ${details}। अंतिम पुष्टि के लिए संबंधित कार्यालय से संपर्क करें।`;
  }
  return `Based on this document for "${question}": ${explanation.summary} Key details noted — ${details}. Please verify final specifics with the issuing office.`;
}

interface BackendExplainPayload {
  readable?: boolean;
  document_type?: string;
  documentType?: string;
  documentTitle?: string;
  summary?: string;
  amount?: string | null;
  amountDue?: string | null;
  deadline?: string | null;
  documents_needed?: string[];
  requiredDocuments?: string[];
  steps?: string[];
  actionSteps?: string[];
  uncertainty_note?: string | null;
  uncertaintyNote?: string | null;
  isUncertain?: boolean;
  keyPoints?: DocumentExplanation['keyPoints'];
  warnings?: string[];
  language?: LanguageCode;
  id?: string;
  createdAt?: string;
}

async function readApiErrorMessage(response: Response): Promise<string> {
  let message = `Request failed (${response.status})`;
  try {
    const errorJson = (await response.json()) as { error?: string; message?: string };
    if (errorJson.error || errorJson.message) {
      message = errorJson.error || errorJson.message || message;
    }
  } catch {
    // Fallback to HTTP status message
  }
  return message;
}

async function appendPhotoToFormData(
  formData: FormData,
  file?: File | null,
  imageDataUrl?: string,
  fileName?: string,
): Promise<void> {
  if (file) {
    formData.append('photo', file);
    return;
  }
  if (imageDataUrl) {
    const blobResponse = await fetch(imageDataUrl);
    const blob = await blobResponse.blob();
    formData.append('photo', blob, fileName || 'notice.png');
  }
}

function mapExplainPayload(
  payload: BackendExplainPayload,
  request: ExplainDocumentRequest,
): DocumentExplanation {
  const readable = typeof payload.readable === 'boolean' ? payload.readable : true;
  const documentType =
    (payload.document_type ?? payload.documentType ?? '').trim() ||
    (readable ? 'Official document' : '');
  const uncertaintyNote =
    (payload.uncertainty_note ?? payload.uncertaintyNote ?? null)?.trim() || undefined;
  const amountDue = (payload.amount ?? payload.amountDue ?? null)?.trim() || undefined;
  const deadline = (payload.deadline ?? null)?.trim() || undefined;
  const requiredDocuments = Array.isArray(payload.documents_needed)
    ? payload.documents_needed
    : Array.isArray(payload.requiredDocuments)
      ? payload.requiredDocuments
      : [];
  const actionSteps = Array.isArray(payload.steps)
    ? payload.steps
    : Array.isArray(payload.actionSteps)
      ? payload.actionSteps
      : [];

  return {
    id: payload.id || `doc-${Date.now()}`,
    createdAt: payload.createdAt || new Date().toISOString(),
    language: payload.language || request.language,
    readable,
    documentTitle:
      payload.documentTitle?.trim() ||
      documentType ||
      request.fileName ||
      'Civic Document',
    documentType,
    summary: (payload.summary ?? '').trim(),
    keyPoints: Array.isArray(payload.keyPoints) ? payload.keyPoints : [],
    actionSteps,
    deadline,
    amountDue,
    warnings: Array.isArray(payload.warnings) ? payload.warnings : [],
    requiredDocuments,
    isUncertain: Boolean(payload.isUncertain || uncertaintyNote || !readable),
    uncertaintyNote,
    sourcePreviewUrl: request.imageDataUrl,
    documentText: request.documentText?.trim() || undefined,
    fileName: request.fileName,
    fileSize: request.file?.size,
    fileType: request.file?.type,
    userQuestion: request.question,
    isDemoFallback: false,
  };
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    if (response.ok) return true;
    const fallbackResponse = await fetch(`${API_BASE_URL}/health`);
    return fallbackResponse.ok;
  } catch {
    return false;
  }
}

export async function explainDocument(
  request: ExplainDocumentRequest,
  signal?: AbortSignal,
): Promise<DocumentExplanation> {
  const formData = new FormData();
  formData.append('language', request.language);
  if (request.question?.trim()) {
    formData.append('question', request.question.trim());
  }
  if (request.documentText?.trim()) {
    formData.append('document_text', request.documentText.trim());
  }

  await appendPhotoToFormData(formData, request.file, request.imageDataUrl, request.fileName);

  try {
    const response = await fetch(`${API_BASE_URL}/api/explain`, {
      method: 'POST',
      body: formData,
      signal,
    });

    if (!response.ok) {
      throw new ApiServiceError(await readApiErrorMessage(response), response.status);
    }

    const payload = (await response.json()) as BackendExplainPayload;
    return mapExplainPayload(payload, request);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }

    if (request.sampleKey) {
      return buildSampleFallback(
        request.sampleKey,
        request.language,
        request.imageDataUrl,
        request.fileName,
        request.question,
      );
    }

    if (error instanceof ApiServiceError) {
      throw error;
    }

    throw new ApiServiceError(
      'Unable to reach the explanation server. Please verify the backend API is running or try one of the sample notices.',
    );
  }
}

export async function askFollowUpQuestion(request: FollowUpRequest): Promise<string> {
  if (request.explanation.isDemoFallback) {
    return buildOfflineFollowUpAnswer(request);
  }

  const previousJson = {
    readable: request.explanation.readable ?? true,
    document_type: request.explanation.documentType,
    summary: request.explanation.summary,
    amount: request.explanation.amountDue ?? null,
    deadline: request.explanation.deadline ?? null,
    documents_needed: request.explanation.requiredDocuments ?? [],
    steps: request.explanation.actionSteps ?? [],
    uncertainty_note: request.explanation.uncertaintyNote ?? null,
    language: request.explanation.language,
  };

  const formData = new FormData();
  formData.append('language', request.language);
  formData.append('question', request.question.trim());
  formData.append('previous_json', JSON.stringify(previousJson));

  if (request.explanation.documentText?.trim()) {
    formData.append('document_text', request.explanation.documentText.trim());
  }

  await appendPhotoToFormData(
    formData,
    request.photoFile,
    request.explanation.sourcePreviewUrl,
    request.explanation.fileName,
  );

  try {
    const response = await fetch(`${API_BASE_URL}/api/followup`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new ApiServiceError(await readApiErrorMessage(response), response.status);
    }

    const data = (await response.json()) as { answer?: string };
    if (data.answer?.trim()) {
      return data.answer.trim();
    }

    throw new ApiServiceError('The server returned an empty follow-up answer.');
  } catch (error) {
    if (error instanceof ApiServiceError) {
      throw error;
    }
    throw new ApiServiceError(
      'Unable to reach the explanation server. Please verify the backend API is running and try again.',
    );
  }
}
