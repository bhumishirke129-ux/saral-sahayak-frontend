export const MAX_UPLOAD_SIZE_BYTES = 8 * 1024 * 1024; // 8 MB (matches backend limit)

export const ALLOWED_UPLOAD_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ALLOWED_UPLOAD_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png', '.webp'] as const;

export type FileValidationErrorCode = 'invalidType' | 'fileTooLarge' | 'emptyFile';

export interface FileValidationResult {
  valid: boolean;
  errorCode?: FileValidationErrorCode;
  normalizedType: 'pdf' | 'image' | 'unknown';
}

export function getFileExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf('.');
  return dotIndex >= 0 ? fileName.slice(dotIndex).toLowerCase() : '';
}

export function isPdfDocument(fileName: string, fileType?: string): boolean {
  if (fileType === 'application/pdf') {
    return true;
  }
  return getFileExtension(fileName) === '.pdf';
}

export function validateDocumentFile(file: File): FileValidationResult {
  const extension = getFileExtension(file.name);
  const mime = file.type.toLowerCase();

  const isAllowedMime =
    mime === 'application/pdf' ||
    mime === 'image/jpeg' ||
    mime === 'image/jpg' ||
    mime === 'image/png' ||
    mime === 'image/webp';

  const isAllowedExtension = ALLOWED_UPLOAD_EXTENSIONS.includes(
    extension as (typeof ALLOWED_UPLOAD_EXTENSIONS)[number],
  );

  // Require matching extension if MIME is empty, or valid MIME if provided
  const typeValid = mime ? isAllowedMime : isAllowedExtension;

  if (!typeValid) {
    return { valid: false, errorCode: 'invalidType', normalizedType: 'unknown' };
  }

  const normalizedType = isPdfDocument(file.name, mime) ? 'pdf' : 'image';

  if (file.size <= 0) {
    return { valid: false, errorCode: 'emptyFile', normalizedType };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return { valid: false, errorCode: 'fileTooLarge', normalizedType };
  }

  return { valid: true, normalizedType };
}

export function formatFileSize(bytes?: number): string {
  if (bytes === undefined || bytes < 0 || Number.isNaN(bytes)) {
    return '';
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function getFileFormatLabel(fileName: string, fileType?: string): string {
  if (isPdfDocument(fileName, fileType)) {
    return 'PDF';
  }
  const ext = getFileExtension(fileName).replace('.', '').toUpperCase();
  if (ext === 'JPG' || ext === 'JPEG' || ext === 'PNG' || ext === 'WEBP') {
    return ext;
  }
  if (fileType === 'image/png') return 'PNG';
  if (fileType === 'image/jpeg') return 'JPG';
  if (fileType === 'image/webp') return 'WEBP';
  return 'FILE';
}
