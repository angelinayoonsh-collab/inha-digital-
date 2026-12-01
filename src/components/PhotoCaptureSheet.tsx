import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, Loader2, Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { uploadImageToMarketPhotos } from '../lib/supabase';

interface PhotoCaptureSheetProps {
  isOpen: boolean;
  title?: string;
  subtitle?: string;
  folder: 'listings' | 'student-ids' | 'avatars' | 'chat';
  allowMultiple?: boolean;
  maxFiles?: number;
  onClose: () => void;
  onUploaded: (urls: string[], notice?: string) => void;
}

export function PhotoCaptureSheet({
  isOpen,
  title = '사진 촬영 및 업로드',
  subtitle = '카메라로 직접 촬영하거나 앨범에서 이미지를 선택해 주세요.',
  folder,
  allowMultiple = false,
  maxFiles = 10,
  onClose,
  onUploaded,
}: PhotoCaptureSheetProps) {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isWebcamOpen, setIsWebcamOpen] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatusText, setUploadStatusText] = useState('');
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) {
      stopWebcam();
      setIsWebcamOpen(false);
      setWebcamError(null);
      setIsUploading(false);
      setUploadProgress(0);
      setUploadStatusText('');
      setPreviewUrls([]);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      stopWebcam();
    };
  }, []);

  function stopWebcam() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }

  async function startWebcam() {
    setWebcamError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setWebcamError('현재 브라우저에서 실시간 카메라 API를 지원하지 않아 기기 카메라 입력을 사용합니다.');
      cameraInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setIsWebcamOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setWebcamError('카메라 접근 권한이 차단되었거나 장치를 찾을 수 없습니다. 아래 파일 선택 또는 기기 촬영을 이용해 주세요.');
    }
  }

  async function captureFromWebcam() {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    stopWebcam();
    setIsWebcamOpen(false);

    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `camera_${Date.now()}.jpg`, { type: 'image/jpeg' });
        await processFiles([capturedFile]);
      },
      'image/jpeg',
      0.88
    );
  }

  async function processFiles(files: File[]) {
    if (files.length === 0) return;
    const sliced = allowMultiple ? files.slice(0, maxFiles) : [files[0]];

    // Show immediate local previews while uploading
    const localPreviews = sliced.map((f) => URL.createObjectURL(f));
    setPreviewUrls(localPreviews);
    setIsUploading(true);
    setUploadProgress(15);
    setUploadStatusText(`Supabase Storage(market-photos)로 업로드 중... (0/${sliced.length})`);

    const uploadedUrls: string[] = [];
    let fallbackNotice: string | undefined;

    for (let i = 0; i < sliced.length; i++) {
      const file = sliced[i];
      const result = await uploadImageToMarketPhotos(file, folder);
      uploadedUrls.push(result.publicUrl);
      if (result.storageMode === 'fallback' && result.message) {
        fallbackNotice = result.message;
      }
      const pct = Math.round(((i + 1) / sliced.length) * 100);
      setUploadProgress(pct);
      setUploadStatusText(`이미지 처리 완료 (${i + 1}/${sliced.length})`);
    }

    localPreviews.forEach((u) => URL.revokeObjectURL(u));
    setIsUploading(false);
    onUploaded(uploadedUrls, fallbackNotice);
    onClose();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    e.target.value = '';
    void processFiles(files);
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden border border-[#E8E3F3]">
        <div className="sm:hidden w-10 h-1.5 bg-slate-200 rounded-full mx-auto mt-3" />

        <div className="flex items-start justify-between px-5 pt-4 pb-3 border-b border-[#EFEBF9]">
          <div>
            <h3 className="text-base font-bold text-[#181326]">{title}</h3>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isUploading ? (
            <div className="space-y-3 py-3">
              {previewUrls.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {previewUrls.map((url, idx) => (
                    <img
                      key={idx}
                      src={url}
                      alt="업로드 미리보기"
                      className="w-20 h-20 rounded-xl object-cover border border-[#E8E3F3] shrink-0"
                    />
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2.5 text-sm font-semibold text-[#4B2E83]">
                {uploadProgress < 100 ? (
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
                <span>{uploadStatusText}</span>
              </div>
              <div className="w-full h-2 bg-[#EFEBF9] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#5B3CC4] transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          ) : isWebcamOpen ? (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3]">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    stopWebcam();
                    setIsWebcamOpen(false);
                  }}
                  className="min-h-[44px] rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={captureFromWebcam}
                  className="min-h-[44px] rounded-xl bg-[#FF5A36] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#e84d2a] transition-colors"
                >
                  <Camera className="w-4 h-4" />
                  지금 촬영하기
                </button>
              </div>
            </div>
          ) : (
            <>
              {webcamError && (
                <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{webcamError}</span>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="w-full min-h-[52px] px-4 rounded-xl bg-[#4B2E83] text-white flex items-center justify-between hover:bg-[#3f2670] active:scale-[0.99] transition-all"
                >
                  <span className="flex items-center gap-3 text-sm font-semibold">
                    <Camera className="w-5 h-5" />
                    모바일 카메라로 직접 촬영
                  </span>
                  <span className="text-xs text-white/80">바로 실행</span>
                </button>

                <button
                  type="button"
                  onClick={startWebcam}
                  className="w-full min-h-[52px] px-4 rounded-xl bg-[#F7F5FC] border border-[#E2DAF5] text-[#4B2E83] flex items-center justify-between hover:bg-[#EFEBF9] active:scale-[0.99] transition-all"
                >
                  <span className="flex items-center gap-3 text-sm font-semibold">
                    <Upload className="w-5 h-5" />
                    실시간 웹캠 뷰파인더 열기
                  </span>
                  <span className="text-xs text-[#5B3CC4]">PC/모바일</span>
                </button>

                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="w-full min-h-[52px] px-4 rounded-xl bg-white border border-slate-200 text-[#181326] flex items-center justify-between hover:bg-slate-50 active:scale-[0.99] transition-all"
                >
                  <span className="flex items-center gap-3 text-sm font-semibold">
                    <ImagePlus className="w-5 h-5 text-[#FF5A36]" />
                    {allowMultiple ? `앨범 / 파일에서 선택 (최대 ${maxFiles}장)` : '앨범 / 파일에서 이미지 선택'}
                  </span>
                  <span className="text-xs text-slate-400">JPG, PNG</span>
                </button>
              </div>
            </>
          )}

          {/* Native mobile camera trigger */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
          {/* Standard gallery / file picker */}
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple={allowMultiple}
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>
    </div>
  );
}
