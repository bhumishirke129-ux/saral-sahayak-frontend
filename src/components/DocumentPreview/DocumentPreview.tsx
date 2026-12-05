import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useApp } from '@/hooks/useApp';
import {
  formatFileSize,
  getFileFormatLabel,
  isPdfDocument,
} from '@/utils/fileValidation';
import './DocumentPreview.css';

interface DocumentPreviewProps {
  title?: string;
  previewUrl?: string;
  file?: File | null;
  fileName: string;
  fileSize?: number;
  fileType?: string;
  onRemove?: () => void;
  onReupload?: (file: File) => void;
  onRetake?: () => void;
}

const ACCEPTED_REUPLOAD_TYPES =
  '.pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp';

export function DocumentPreview({
  title,
  previewUrl,
  file,
  fileName,
  fileSize,
  fileType,
  onRemove,
  onReupload,
  onRetake,
}: DocumentPreviewProps) {
  const { t } = useApp();
  const reuploadInputRef = useRef<HTMLInputElement>(null);
  const [pdfObjectUrl, setPdfObjectUrl] = useState<string>('');

  const isPdf = isPdfDocument(fileName, fileType ?? file?.type);
  const resolvedSize = fileSize ?? file?.size;
  const formattedSize = formatFileSize(resolvedSize);
  const formatLabel = getFileFormatLabel(fileName, fileType ?? file?.type);

  useEffect(() => {
    if (!isPdf || !file) {
      setPdfObjectUrl('');
      return;
    }

    const url = URL.createObjectURL(file);
    setPdfObjectUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file, isPdf]);

  const resolvedPdfUrl = pdfObjectUrl || (isPdf ? previewUrl ?? '' : '');

  const handleReuploadChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0];
    if (nextFile && onReupload) {
      onReupload(nextFile);
    }
    event.target.value = '';
  };

  return (
    <div className="ss-card ss-stack">
      <div className="ss-card__header">
        <div>
          <h3 className="ss-card__title">{title ?? t.upload.previewTitle}</h3>
          <div className="ss-doc-preview__meta">
            <span className="ss-badge">{formatLabel}</span>
            <span className="ss-doc-preview__filename">{fileName}</span>
            {formattedSize && (
              <span className="ss-badge ss-badge--cream">
                {t.upload.fileSizeLabel}: {formattedSize}
              </span>
            )}
          </div>
        </div>

        {(onRetake || onReupload || onRemove) && (
          <div className="ss-doc-preview__actions">
            {onRetake && (
              <button
                type="button"
                className="ss-btn ss-btn--outline ss-btn--sm"
                onClick={onRetake}
              >
                {t.camera.retakeButton}
              </button>
            )}
            {onReupload && (
              <>
                <button
                  type="button"
                  className="ss-btn ss-btn--outline ss-btn--sm"
                  onClick={() => reuploadInputRef.current?.click()}
                >
                  {t.upload.reuploadButton}
                </button>
                <input
                  ref={reuploadInputRef}
                  type="file"
                  accept={ACCEPTED_REUPLOAD_TYPES}
                  className="ss-doc-preview__hidden-input"
                  onChange={handleReuploadChange}
                />
              </>
            )}
            {onRemove && (
              <button
                type="button"
                className="ss-btn ss-btn--danger ss-btn--sm"
                onClick={onRemove}
              >
                {t.common.remove}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="ss-doc-preview__frame">
        {isPdf && resolvedPdfUrl ? (
          <>
            <iframe
              src={resolvedPdfUrl}
              title={fileName}
              className="ss-doc-preview__pdf"
            />
            <div className="ss-doc-preview__pdf-footer">
              <span className="ss-text-secondary ss-text-small">{t.upload.pdfPreviewNote}</span>
              <a
                href={resolvedPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ss-btn ss-btn--secondary ss-btn--sm"
              >
                {t.upload.openPdfNewTab}
              </a>
            </div>
          </>
        ) : (
          previewUrl && (
            <img src={previewUrl} alt={fileName} className="ss-doc-preview__image" />
          )
        )}
      </div>
    </div>
  );
}
