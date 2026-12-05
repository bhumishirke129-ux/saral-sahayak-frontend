import { useState, type FormEvent } from 'react';
import { CameraCaptureModal } from '@/components/CameraCaptureModal/CameraCaptureModal';
import { DocumentPreview } from '@/components/DocumentPreview/DocumentPreview';
import { ErrorMessage } from '@/components/ErrorMessage/ErrorMessage';
import { UploadBox } from '@/components/UploadBox/UploadBox';
import { VoiceQuestionInput } from '@/components/VoiceQuestionInput/VoiceQuestionInput';
import { useApp } from '@/hooks/useApp';
import type { SampleNoticeKey } from '@/types/document';
import {
  isPdfDocument,
  validateDocumentFile,
  type FileValidationErrorCode,
} from '@/utils/fileValidation';
import { createSampleNoticeImage } from '@/utils/sampleNotice';
import { scrollToSection } from '@/utils/scroll';
import './UploadPage.css';

function estimateDataUrlBytes(dataUrl: string): number | undefined {
  const base64Index = dataUrl.indexOf(',');
  if (base64Index === -1) return undefined;
  const base64Length = dataUrl.length - base64Index - 1;
  return Math.floor((base64Length * 3) / 4);
}

export function UploadPage() {
  const { t, pendingUpload, setPendingUpload, startExplainDocument, isProcessing } = useApp();

  const [file, setFile] = useState<File | null>(pendingUpload?.file ?? null);
  const [previewUrl, setPreviewUrl] = useState<string>(pendingUpload?.previewUrl ?? '');
  const [fileName, setFileName] = useState<string>(pendingUpload?.fileName ?? '');
  const [fileSize, setFileSize] = useState<number | undefined>(pendingUpload?.fileSize);
  const [fileType, setFileType] = useState<string | undefined>(pendingUpload?.fileType);
  const [sampleKey, setSampleKey] = useState<SampleNoticeKey | undefined>(pendingUpload?.sampleKey);
  const [question, setQuestion] = useState<string>(pendingUpload?.question ?? '');
  const [validationError, setValidationError] = useState<string>('');
  const [cameraOpen, setCameraOpen] = useState<boolean>(false);
  const [isCameraCapture, setIsCameraCapture] = useState<boolean>(false);

  const mapValidationError = (code?: FileValidationErrorCode): string => {
    switch (code) {
      case 'fileTooLarge':
        return t.upload.fileTooLargeError;
      case 'emptyFile':
        return t.upload.emptyFileError;
      case 'invalidType':
      default:
        return t.upload.invalidFileError;
    }
  };

  const handleFileSelected = (selectedFile: File, fromCamera = false) => {
    const validation = validateDocumentFile(selectedFile);
    if (!validation.valid) {
      setValidationError(mapValidationError(validation.errorCode));
      return;
    }

    setValidationError('');
    setSampleKey(undefined);
    setIsCameraCapture(fromCamera);
    setFile(selectedFile);
    setFileName(selectedFile.name);
    setFileSize(selectedFile.size);
    setFileType(
      selectedFile.type || (validation.normalizedType === 'pdf' ? 'application/pdf' : 'image/jpeg'),
    );

    if (isPdfDocument(selectedFile.name, selectedFile.type)) {
      setPreviewUrl('');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.onerror = () => {
      setValidationError(t.upload.fileReadError);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleLoadSample = (key: SampleNoticeKey) => {
    setValidationError('');
    setIsCameraCapture(false);
    const sample = createSampleNoticeImage(key);
    setFile(null);
    setSampleKey(key);
    setFileName(sample.fileName);
    setFileSize(estimateDataUrlBytes(sample.dataUrl));
    setFileType('image/png');
    setPreviewUrl(sample.dataUrl);
  };

  const handleClear = () => {
    setFile(null);
    setPreviewUrl('');
    setFileName('');
    setFileSize(undefined);
    setFileType(undefined);
    setSampleKey(undefined);
    setIsCameraCapture(false);
    setQuestion('');
    setValidationError('');
    setPendingUpload(null);
  };

  const hasSelectedDocument = Boolean(file || previewUrl);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!hasSelectedDocument) {
      setValidationError(t.upload.noFileError);
      return;
    }

    const uploadPayload = {
      file,
      previewUrl,
      fileName,
      fileSize,
      fileType,
      question,
      sampleKey,
    };

    scrollToSection('result');
    void startExplainDocument(uploadPayload);
  };

  return (
    <section id="upload" className="ss-page-section ss-page-section--alt">
      <div className="ss-container ss-container--narrow ss-section ss-stack ss-stack--lg">
        <div className="ss-upload-page__header">
          <span className="ss-section-eyebrow">{t.nav.upload}</span>
          <h2>{t.upload.title}</h2>
          <p className="ss-text-secondary">{t.upload.subtitle}</p>
        </div>

        <form className="ss-stack ss-stack--lg" onSubmit={handleSubmit}>
          <UploadBox
            onFileSelected={(selected) => handleFileSelected(selected, false)}
            onOpenCamera={() => setCameraOpen(true)}
          />

          {validationError && (
            <ErrorMessage message={validationError} onDismiss={() => setValidationError('')} />
          )}

          {hasSelectedDocument && (
            <DocumentPreview
              file={file}
              previewUrl={previewUrl}
              fileName={fileName}
              fileSize={fileSize}
              fileType={fileType}
              onRemove={handleClear}
              onReupload={(replacement) => handleFileSelected(replacement, false)}
              onRetake={isCameraCapture ? () => setCameraOpen(true) : undefined}
            />
          )}

          <div className="ss-card ss-card--cream ss-stack">
            <h3 className="ss-card__title">{t.upload.sampleTitle}</h3>
            <div className="ss-upload-page__samples">
              <button
                type="button"
                className="ss-btn ss-btn--secondary"
                onClick={() => handleLoadSample('propertyTax')}
              >
                {t.upload.samplePropertyTax}
              </button>
              <button
                type="button"
                className="ss-btn ss-btn--secondary"
                onClick={() => handleLoadSample('electricityBill')}
              >
                {t.upload.sampleElectricity}
              </button>
            </div>
          </div>

          <div className="ss-card ss-stack">
            <VoiceQuestionInput
              id="optional-question"
              label={t.upload.questionLabel}
              value={question}
              onChange={setQuestion}
              placeholder={t.upload.questionPlaceholder}
              helpText={t.upload.questionHelp}
              multiline
              disabled={isProcessing}
            />

            <div className="ss-upload-page__submit-row">
              <button
                type="submit"
                className="ss-btn ss-btn--primary ss-btn--lg"
                disabled={isProcessing}
              >
                {isProcessing ? t.common.loading : t.upload.submitButton}
              </button>
              {(hasSelectedDocument || question) && (
                <button type="button" className="ss-btn ss-btn--ghost" onClick={handleClear}>
                  {t.upload.clearButton}
                </button>
              )}
            </div>
          </div>
        </form>

        <CameraCaptureModal
          isOpen={cameraOpen}
          onClose={() => setCameraOpen(false)}
          onCapture={(capturedFile) => handleFileSelected(capturedFile, true)}
        />
      </div>
    </section>
  );
}
