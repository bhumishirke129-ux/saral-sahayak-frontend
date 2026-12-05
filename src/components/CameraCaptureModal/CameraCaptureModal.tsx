import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorMessage } from '@/components/ErrorMessage/ErrorMessage';
import { LoadingSpinner } from '@/components/LoadingSpinner/LoadingSpinner';
import { useApp } from '@/hooks/useApp';
import './CameraCaptureModal.css';

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
}

export function CameraCaptureModal({ isOpen, onClose, onCapture }: CameraCaptureModalProps) {
  const { t } = useApp();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef<boolean>(false);

  const [isStarting, setIsStarting] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [capturedUrl, setCapturedUrl] = useState('');

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsVideoReady(false);
  }, []);

  const clearCapturedPreview = useCallback(() => {
    setCapturedFile(null);
    setCapturedUrl((prevUrl) => {
      if (prevUrl) {
        URL.revokeObjectURL(prevUrl);
      }
      return '';
    });
  }, []);

  const mapCameraError = useCallback(
    (err: unknown): string => {
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          return t.camera.permissionDeniedError;
        }
        if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          return t.camera.unavailableError;
        }
        if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          return t.camera.inUseError;
        }
      }
      return t.camera.unavailableError;
    },
    [t.camera.inUseError, t.camera.permissionDeniedError, t.camera.unavailableError],
  );

  const startCamera = useCallback(async () => {
    stopStream();
    clearCapturedPreview();
    setErrorMessage('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMessage(t.camera.unsupportedError);
      return;
    }

    setIsStarting(true);

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
      } catch (constraintErr) {
        if (
          constraintErr instanceof DOMException &&
          constraintErr.name === 'OverconstrainedError'
        ) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        } else {
          throw constraintErr;
        }
      }

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }
    } catch (err) {
      if (mountedRef.current) {
        setErrorMessage(mapCameraError(err));
      }
    } finally {
      if (mountedRef.current) {
        setIsStarting(false);
      }
    }
  }, [clearCapturedPreview, mapCameraError, stopStream, t.camera.unsupportedError]);

  useEffect(() => {
    mountedRef.current = isOpen;

    if (!isOpen) {
      stopStream();
      clearCapturedPreview();
      setErrorMessage('');
      return;
    }

    void startCamera();

    return () => {
      mountedRef.current = false;
      stopStream();
    };
  }, [isOpen, startCamera, stopStream, clearCapturedPreview]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        stopStream();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, stopStream]);

  const handleClose = () => {
    stopStream();
    clearCapturedPreview();
    onClose();
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setErrorMessage(t.camera.captureFailedError);
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext('2d');

    if (!context) {
      setErrorMessage(t.camera.captureFailedError);
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setErrorMessage(t.camera.captureFailedError);
          return;
        }

        const fileName = `camera-capture-${Date.now()}.jpg`;
        const file = new File([blob], fileName, { type: 'image/jpeg' });
        const previewUrl = URL.createObjectURL(blob);

        stopStream();
        setCapturedFile(file);
        setCapturedUrl(previewUrl);
      },
      'image/jpeg',
      0.92,
    );
  };

  const handleRetake = () => {
    void startCamera();
  };

  const handleConfirmPhoto = () => {
    if (!capturedFile) return;
    const confirmedFile = capturedFile;
    stopStream();
    clearCapturedPreview();
    onCapture(confirmedFile);
    onClose();
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="ss-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div className="ss-modal ss-camera-modal">
        <div className="ss-modal__header">
          <h2 id="camera-modal-title" className="ss-card__title">
            {t.camera.modalTitle}
          </h2>
          <button
            type="button"
            className="ss-btn ss-btn--ghost ss-btn--sm ss-camera-modal__close"
            onClick={handleClose}
            aria-label={t.camera.cancelButton}
          >
            ✕
          </button>
        </div>

        <div className="ss-modal__body">
          {errorMessage ? (
            <ErrorMessage message={errorMessage} onRetry={() => void startCamera()} />
          ) : capturedUrl ? (
            <div className="ss-camera-modal__viewport">
              <img
                src={capturedUrl}
                alt={t.upload.previewTitle}
                className="ss-camera-modal__preview"
              />
            </div>
          ) : (
            <>
              <div className="ss-camera-modal__viewport">
                {(isStarting || !isVideoReady) && (
                  <div className="ss-camera-modal__loading">
                    <LoadingSpinner label={t.camera.initializing} />
                  </div>
                )}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  onLoadedMetadata={() => setIsVideoReady(true)}
                  onCanPlay={() => setIsVideoReady(true)}
                  className={`ss-camera-modal__video ${
                    !isVideoReady ? 'ss-camera-modal__video--hidden' : ''
                  }`}
                />
              </div>
              <p className="ss-camera-modal__hint">{t.camera.liveHint}</p>
            </>
          )}
        </div>

        <div className="ss-modal__footer ss-camera-modal__footer">
          <button type="button" className="ss-btn ss-btn--ghost" onClick={handleClose}>
            {t.camera.cancelButton}
          </button>

          {!errorMessage && !capturedUrl && (
            <button
              type="button"
              className="ss-btn ss-btn--primary"
              disabled={isStarting || !isVideoReady}
              onClick={handleCapturePhoto}
            >
              {t.camera.captureButton}
            </button>
          )}

          {capturedUrl && (
            <>
              <button type="button" className="ss-btn ss-btn--outline" onClick={handleRetake}>
                {t.camera.retakeButton}
              </button>
              <button type="button" className="ss-btn ss-btn--primary" onClick={handleConfirmPhoto}>
                {t.camera.usePhotoButton}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
