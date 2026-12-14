import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ImageItem } from './types';
import { useSettingsHistory } from './hooks/useSettingsHistory';
import { useTheme } from './hooks/useTheme';
import { useLanguage } from './hooks/useLanguage';
import { HERO_SAMPLE_PHOTOS, loadDefaultSampleImages } from './utils/sampleImages';
import {
  renderImageToCanvas,
  calculateTargetDimensions,
  canvasToBlob,
} from './utils/canvasRenderer';
import { saveBlobToDevice } from './utils/platform';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { BatchGallery } from './components/BatchGallery';
import { PreviewCanvas } from './components/PreviewCanvas';
import { ControlPanel } from './components/ControlPanel';
import { OfflineIndicator } from './components/OfflineIndicator';
import { Check, AlertCircle, Info, ArrowUpRight } from 'lucide-react';

type ShowcaseRatio = '4:5' | '1:1' | '9:16' | '16:9';

interface ConfirmDialogState {
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

export default function App() {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [activeImageId, setActiveImageId] = useState<string>('');
  const [secondaryImageId, setSecondaryImageId] = useState<string>('');
  const [activeSlot, setActiveSlot] = useState<'primary' | 'secondary'>('primary');
  const [showcaseRatio, setShowcaseRatio] = useState<ShowcaseRatio>('4:5');
  const [showcasePhotoKey, setShowcasePhotoKey] = useState<'coast' | 'toba' | 'coffee'>('coast');
  const [isOpeningSample, setIsOpeningSample] = useState(false);

  const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
  const { language, toggleLanguage, t } = useLanguage();

  const {
    settings,
    updateSettings: handleUpdateSettings,
    undo: handleUndoRaw,
    redo: handleRedoRaw,
    resetToDefault: handleResetSettingsToDefaultRaw,
    canUndo,
    canRedo,
  } = useSettingsHistory();

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgressText, setExportProgressText] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);

  const fileInputHiddenRef = useRef<HTMLInputElement>(null);
  const assignNextUploadToSecondaryRef = useRef<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);
  const imagesRef = useRef<ImageItem[]>(images);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      imagesRef.current.forEach((img) => {
        try {
          URL.revokeObjectURL(img.previewUrl);
        } catch {
          // Ignore
        }
      });
    };
  }, []);

  const activeImage =
    images.find((img) => img.id === activeImageId) || (images.length > 0 ? images[0] : null);
  const secondaryImage =
    images.length < 2
      ? null
      : images.find((img) => img.id === secondaryImageId) ||
        images.find((img) => img.id !== activeImage?.id) ||
        null;

  const showToast = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3600);
  }, []);

  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reasonMessage =
        event.reason instanceof Error
          ? event.reason.message
          : typeof event.reason === 'string'
            ? event.reason
            : '';
      if (reasonMessage.includes('ServiceWorker') || reasonMessage.includes('dev-sw.js')) {
        return;
      }
      console.error('Unhandled promise rejection:', event.reason);
      showToast(t.unexpectedAsyncError, 'error');
    };

    const handleWindowError = (event: ErrorEvent) => {
      if (event.message && event.message.includes('ResizeObserver loop')) {
        return;
      }
      console.error('Uncaught runtime error:', event.error || event.message);
      showToast(t.unexpectedAsyncError, 'error');
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleWindowError);
    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleWindowError);
    };
  }, [showToast, t.unexpectedAsyncError]);

  const handleUndo = useCallback(() => {
    const res = handleUndoRaw();
    if (res) showToast(t.undoSuccess, 'info');
  }, [handleUndoRaw, showToast, t.undoSuccess]);

  const handleRedo = useCallback(() => {
    const res = handleRedoRaw();
    if (res) showToast(t.redoSuccess, 'info');
  }, [handleRedoRaw, showToast, t.redoSuccess]);

  const handleResetSettingsToDefault = () => {
    setConfirmDialog({
      message: t.resetDefaultsConfirm,
      confirmLabel: t.resetDefaults,
      onConfirm: () => {
        handleResetSettingsToDefaultRaw();
        showToast(t.resetDefaultsSuccess, 'info');
      },
    });
  };

  const handleImagesAdded = useCallback((newImages: ImageItem[]) => {
    if (newImages.length === 0) return;

    const assignToSecondary = assignNextUploadToSecondaryRef.current;
    assignNextUploadToSecondaryRef.current = false;

    setImages((prev) => [...prev, ...newImages]);
    setActiveImageId((prev) => prev || newImages[0].id);

    if (assignToSecondary) {
      setSecondaryImageId(newImages[0].id);
    } else if (newImages.length >= 2) {
      setSecondaryImageId((prev) => prev || newImages[1].id);
    }

    if (newImages.length === 1) {
      showToast(
        language === 'en'
          ? `Photo "${newImages[0].name}" loaded.`
          : `Foto "${newImages[0].name}" siap disesuaikan.`
      );
    } else {
      showToast(
        language === 'en'
          ? `${newImages.length} photos added.`
          : `${newImages.length} foto ditambahkan.`
      );
    }
  }, [language, showToast]);

  const handleOpenShowcaseInEditor = async () => {
    if (isOpeningSample) return;
    try {
      setIsOpeningSample(true);
      handleUpdateSettings({ aspectRatioId: showcaseRatio });
      const samples = await loadDefaultSampleImages();
      if (samples.length > 0) {
        const preferredIndex = showcasePhotoKey === 'toba' ? 0 : showcasePhotoKey === 'coast' ? 1 : 2;
        const primary = samples[preferredIndex] || samples[0];
        const secondary = samples.find((item) => item.id !== primary.id) || null;
        setImages(samples);
        setActiveImageId(primary.id);
        setSecondaryImageId(secondary ? secondary.id : '');
      } else {
        showToast(t.sampleLoadFailed, 'error');
      }
    } catch (err) {
      console.error('Gagal memuat foto contoh:', err);
      showToast(t.sampleLoadFailed, 'error');
    } finally {
      setIsOpeningSample(false);
    }
  };

  const handleSelectImage = (id: string) => {
    if (settings.layoutMode === 'sideBySide' && activeSlot === 'secondary') {
      setSecondaryImageId(id);
    } else {
      setActiveImageId(id);
    }
  };

  const handleSelectPrimaryImage = (id: string) => {
    setActiveImageId(id);
  };

  const handleSelectSecondaryImage = (id: string) => {
    setSecondaryImageId(id);
  };

  const handleSwapSideBySide = () => {
    if (!activeImage || !secondaryImage) return;
    setActiveImageId(secondaryImage.id);
    setSecondaryImageId(activeImage.id);
  };

  const handleAddSecondPhoto = () => {
    assignNextUploadToSecondaryRef.current = true;
    fileInputHiddenRef.current?.click();
  };

  const handleRemoveImage = useCallback((id: string) => {
    const currentList = imagesRef.current;
    const removed = currentList.find((img) => img.id === id);
    if (!removed) return;

    try {
      URL.revokeObjectURL(removed.previewUrl);
    } catch {
      // Ignore
    }

    const next = currentList.filter((img) => img.id !== id);
    setImages(next);
    setActiveImageId((prevActive) => {
      if (prevActive === id || !next.some((item) => item.id === prevActive)) {
        return next.length > 0 ? next[0].id : '';
      }
      return prevActive;
    });
    setSecondaryImageId((prevSecondary) => {
      if (prevSecondary === id || !next.some((item) => item.id === prevSecondary)) {
        return '';
      }
      return prevSecondary;
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (confirmDialog) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setConfirmDialog(null);
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.userAgent);
      const modifier = isMac ? e.metaKey : e.ctrlKey;

      if (modifier && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
        return;
      }

      if (
        (modifier && e.key.toLowerCase() === 'y') ||
        (modifier && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (!modifier && (e.key === 'Delete' || e.key === 'Backspace') && !e.repeat) {
        if (activeImage) {
          e.preventDefault();
          const targetName = activeImage.name;
          handleRemoveImage(activeImage.id);
          showToast(`${t.photoRemoved}: ${targetName}`, 'info');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeImage, confirmDialog, handleUndo, handleRedo, handleRemoveImage, showToast, t.photoRemoved]);

  const handleReset = () => {
    setConfirmDialog({
      message: t.clearConfirm,
      confirmLabel: t.clearAll,
      onConfirm: () => {
        imagesRef.current.forEach((img) => {
          try {
            URL.revokeObjectURL(img.previewUrl);
          } catch {
            // Ignore
          }
        });
        setImages([]);
        setActiveImageId('');
        setSecondaryImageId('');
        setActiveSlot('primary');
        showToast(t.canvasCleared, 'info');
      },
    });
  };

  const handleApplyToAll = () => {
    if (images.length <= 1) return;
    showToast(t.applyToAllSuccess, 'success');
  };

  const handleExportSingle = async () => {
    if (!activeImage || isExporting) return;

    const isSideBySideExport = settings.layoutMode === 'sideBySide' && Boolean(secondaryImage);
    let offscreenCanvas: HTMLCanvasElement | null = null;

    try {
      setIsExporting(true);
      setExportProgressText(
        t.renderingPhoto(
          isSideBySideExport && secondaryImage
            ? `${activeImage.name} + ${secondaryImage.name}`
            : activeImage.name
        )
      );

      const targetDims = calculateTargetDimensions(
        activeImage.naturalWidth,
        activeImage.naturalHeight,
        settings,
        isSideBySideExport && secondaryImage
          ? { width: secondaryImage.naturalWidth, height: secondaryImage.naturalHeight }
          : undefined
      );

      offscreenCanvas = document.createElement('canvas');
      renderImageToCanvas(
        offscreenCanvas,
        activeImage.element,
        settings,
        targetDims,
        isSideBySideExport && secondaryImage ? secondaryImage.element : null
      );

      const blob = await canvasToBlob(
        offscreenCanvas,
        settings.exportFormat,
        settings.exportQuality
      );

      const ext = settings.exportFormat === 'image/png' ? 'png' : settings.exportFormat === 'image/webp' ? 'webp' : 'jpg';
      const baseName = activeImage.name.replace(/\.[^/.]+$/, '');
      const ratioName = settings.aspectRatioId.replace(':', '-');
      const filename =
        isSideBySideExport && secondaryImage
          ? `${baseName}_x_${secondaryImage.name.replace(/\.[^/.]+$/, '')}_masuk_sude_${ratioName}.${ext}`
          : `${baseName}_masuk_sude_${ratioName}.${ext}`;

      const result = await saveBlobToDevice(blob, filename);
      if (result === 'saved') {
        showToast(t.downloadSingleSuccess(filename));
      }
    } catch (err) {
      console.error('Ekspor gagal:', err);
      showToast(t.downloadError, 'error');
    } finally {
      if (offscreenCanvas) {
        offscreenCanvas.width = 0;
        offscreenCanvas.height = 0;
      }
      setIsExporting(false);
      setExportProgressText('');
    }
  };

  const handleExportBatchZip = async () => {
    if (images.length === 0 || isExporting) return;

    const yieldToMainThread = () =>
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, 0);
      });

    try {
      setIsExporting(true);
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const ext = settings.exportFormat === 'image/png' ? 'png' : settings.exportFormat === 'image/webp' ? 'webp' : 'jpg';
      const ratioName = settings.aspectRatioId.replace(':', '-');
      const batchSettings =
        settings.layoutMode === 'sideBySide'
          ? { ...settings, layoutMode: 'single' as const }
          : settings;

      let successCount = 0;
      const failedNames: string[] = [];

      for (let i = 0; i < images.length; i++) {
        const item = images[i];
        setExportProgressText(t.renderingBatchProgress(i + 1, images.length, item.name));
        await yieldToMainThread();

        let canvas: HTMLCanvasElement | null = null;
        try {
          const targetDims = calculateTargetDimensions(
            item.naturalWidth,
            item.naturalHeight,
            batchSettings
          );

          canvas = document.createElement('canvas');
          renderImageToCanvas(canvas, item.element, batchSettings, targetDims);

          const blob = await canvasToBlob(canvas, batchSettings.exportFormat, batchSettings.exportQuality);

          const baseName = item.name.replace(/\.[^/.]+$/, '');
          const filename = `${String(i + 1).padStart(2, '0')}_${baseName}_${ratioName}.${ext}`;

          zip.file(filename, blob);
          successCount += 1;
        } catch (itemErr) {
          console.error(`Gagal merender foto batch "${item.name}":`, itemErr);
          failedNames.push(item.name);
        } finally {
          if (canvas) {
            canvas.width = 0;
            canvas.height = 0;
          }
        }
      }

      if (successCount === 0) {
        showToast(t.batchAllFailedError(failedNames), 'error');
        return;
      }

      setExportProgressText(t.compressingZip);
      await yieldToMainThread();
      const zipBlob = await zip.generateAsync({ type: 'blob' });

      const result = await saveBlobToDevice(zipBlob, `masuk_sude_batch_${ratioName}.zip`);
      if (result === 'saved') {
        if (failedNames.length > 0) {
          showToast(t.batchPartialError(successCount, failedNames), 'error');
        } else {
          showToast(t.downloadBatchSuccess(successCount));
        }
      }
    } catch (err) {
      console.error('Batch ekspor gagal:', err);
      showToast(t.zipError, 'error');
    } finally {
      setIsExporting(false);
      setExportProgressText('');
    }
  };

  const handleAddMoreClick = () => {
    assignNextUploadToSecondaryRef.current = false;
    fileInputHiddenRef.current?.click();
  };

  const handleHiddenFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      const newItems: ImageItem[] = [];
      let unsupportedCount = 0;
      let failedCount = 0;

      for (const file of files) {
        if (!file.type.startsWith('image/')) {
          unsupportedCount += 1;
          continue;
        }
        let previewUrl: string | null = null;
        try {
          previewUrl = URL.createObjectURL(file);
          const img = new Image();
          img.crossOrigin = 'anonymous';
          await new Promise<void>((resolve, reject) => {
            img.onload = () => {
              if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                resolve();
              } else {
                reject(new Error('Dimensi gambar tidak valid'));
              }
            };
            img.onerror = reject;
            img.src = previewUrl as string;
          });
          newItems.push({
            id: `img-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`,
            file,
            name: file.name,
            size: file.size,
            previewUrl,
            element: img,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
          });
        } catch (err) {
          failedCount += 1;
          if (previewUrl) {
            try {
              URL.revokeObjectURL(previewUrl);
            } catch {
              // Ignore
            }
          }
          console.error(err);
        }
      }

      const totalSkipped = unsupportedCount + failedCount;
      if (newItems.length > 0) {
        handleImagesAdded(newItems);
        if (totalSkipped > 0) {
          showToast(t.partialFilesSkipped(totalSkipped), 'error');
        }
      } else {
        assignNextUploadToSecondaryRef.current = false;
        if (failedCount > 0) {
          showToast(t.imageLoadFailedError, 'error');
        } else if (unsupportedCount > 0) {
          showToast(t.invalidFileTypeError, 'error');
        }
      }
      if (fileInputHiddenRef.current) fileInputHiddenRef.current.value = '';
    }
  };

  const activeShowcasePhoto = HERO_SAMPLE_PHOTOS[showcasePhotoKey];
  const showcaseFrameClass: Record<ShowcaseRatio, string> = {
    '4:5': 'aspect-[4/5] w-[260px] sm:w-[300px]',
    '1:1': 'aspect-square w-[280px] sm:w-[330px]',
    '9:16': 'aspect-[9/16] w-[205px] sm:w-[225px]',
    '16:9': 'aspect-[16/9] w-full max-w-[440px]',
  };

  return (
    <div className="min-h-screen bg-[#F6F5F2] text-[#141413] dark:bg-[#0E0E0D] dark:text-[#F2F2EE] flex flex-col font-sans transition-colors duration-150">
      <input
        ref={fileInputHiddenRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleHiddenFileChange}
        className="hidden"
      />

      <Header
        hasImages={images.length > 0}
        onReset={handleReset}
        theme={theme}
        resolvedTheme={resolvedTheme}
        onSetTheme={setTheme}
        onToggleTheme={toggleTheme}
        language={language}
        onToggleLanguage={toggleLanguage}
        t={t}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col">
        {images.length === 0 ? (
          /* Editorial Split-Screen Studio Welcome — Zero AI Slop */
          <div className="flex-1 flex flex-col justify-center py-4 lg:py-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Column: Editorial Headline + Direct Working Dropzone */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-8">
                <div className="space-y-4">
                  <p className="text-xs font-medium text-[#6E6E68] dark:text-[#8A8A83] tracking-wide">
                    {language === 'en'
                      ? 'Photo Framing Workbench · Zero Black Bars'
                      : 'Meja Bingkai Foto · Tanpa Garis Hitam'}
                  </p>

                  <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#141413] dark:text-[#F2F2EE] text-balance max-w-xl">
                    {t.heroHeadline1}{' '}
                    <span className="text-[#6E6E68] dark:text-[#8A8A83]">
                      {t.heroHeadline2}
                    </span>
                  </h1>

                  <p className="text-sm sm:text-[15px] text-[#5C5C57] dark:text-[#A3A39B] leading-relaxed max-w-lg">
                    {t.heroDesc}
                  </p>
                </div>

                <ImageUploader
                  onImagesAdded={handleImagesAdded}
                  onError={(msg) => showToast(msg, 'error')}
                  t={t}
                />
              </div>

              {/* Right Column: Live Interactive Framing Proof Showcase */}
              <div className="lg:col-span-6 flex flex-col rounded-lg border border-[#DEDCD6] dark:border-[#242421] bg-[#EAE9E4] dark:bg-[#121210] overflow-hidden">
                {/* Top Controls: Switch Live Ratio Demo */}
                <div className="px-4 py-3 border-b border-[#DEDCD6] dark:border-[#242421] bg-[#FFFFFF]/80 dark:bg-[#161614] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {(['4:5', '1:1', '9:16', '16:9'] as ShowcaseRatio[]).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setShowcaseRatio(ratio)}
                        className={`px-2.5 py-1 rounded text-xs font-mono tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                          showcaseRatio === ratio
                            ? 'bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] font-medium'
                            : 'text-[#5C5C57] dark:text-[#9A9A92] hover:text-[#141413] dark:hover:text-[#F2F2EE]'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={isOpeningSample}
                    onClick={handleOpenShowcaseInEditor}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#D44424] dark:text-[#E55635] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>
                      {isOpeningSample
                        ? t.loadingSamples
                        : language === 'en'
                          ? 'Open in editor'
                          : 'Buka di editor'}
                    </span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Live Framed Photo Stage */}
                <div className="flex-1 min-h-[380px] sm:min-h-[430px] p-6 sm:p-8 flex items-center justify-center">
                  <div
                    className={`relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.28)] dark:shadow-[0_24px_60px_rgba(0,0,0,0.75)] flex items-center justify-center p-4 transition-all duration-200 ${showcaseFrameClass[showcaseRatio]}`}
                  >
                    {/* Blurred canvas matte backdrop */}
                    <img
                      src={activeShowcasePhoto.url}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl brightness-75 pointer-events-none select-none"
                    />

                    {/* Crisp uncropped foreground photograph ("Masuk Sude") */}
                    <img
                      src={activeShowcasePhoto.url}
                      alt={activeShowcasePhoto.caption}
                      referrerPolicy="no-referrer"
                      className="relative z-10 max-w-full max-h-full object-contain rounded-[3px] shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
                    />
                  </div>
                </div>

                {/* Filmstrip Sample Switcher */}
                <div className="px-4 py-2.5 border-t border-[#DEDCD6] dark:border-[#242421] bg-[#FFFFFF]/80 dark:bg-[#161614] flex items-center justify-between gap-3 text-[11px]">
                  <span className="text-[#5C5C57] dark:text-[#A3A39B] truncate">
                    {activeShowcasePhoto.caption}{' '}
                    <span className="font-mono tabular-nums text-[#8A8A83]">
                      ({activeShowcasePhoto.ratioLabel} → {showcaseRatio})
                    </span>
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {(['coast', 'toba', 'coffee'] as const).map((key, idx) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setShowcasePhotoKey(key)}
                        className={`h-7 w-9 rounded-[3px] overflow-hidden border transition-all cursor-pointer ${
                          showcasePhotoKey === key
                            ? 'border-[#D44424] dark:border-[#E55635] ring-1 ring-[#D44424] dark:ring-[#E55635]'
                            : 'border-[#DEDCD6] dark:border-[#2E2E2A] opacity-65 hover:opacity-100'
                        }`}
                        title={HERO_SAMPLE_PHOTOS[key].caption}
                        aria-label={`Contoh foto ${idx + 1}: ${HERO_SAMPLE_PHOTOS[key].caption}`}
                      >
                        <img
                          src={HERO_SAMPLE_PHOTOS[key].url}
                          alt={HERO_SAMPLE_PHOTOS[key].caption}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Quiet Architectural Editorial Row Below Split */}
            <div className="mt-10 pt-6 border-t border-[#E2E1DC] dark:border-[#22221F] grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div className="space-y-1">
                <p className="font-medium text-[#141413] dark:text-[#F2F2EE]">
                  <span className="font-mono text-[#D44424] dark:text-[#E55635] mr-2">01</span>
                  {t.feature1Title}
                </p>
                <p className="text-[#6E6E68] dark:text-[#8A8A83] leading-relaxed">
                  {t.feature1Desc}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-[#141413] dark:text-[#F2F2EE]">
                  <span className="font-mono text-[#D44424] dark:text-[#E55635] mr-2">02</span>
                  {t.feature2Title}
                </p>
                <p className="text-[#6E6E68] dark:text-[#8A8A83] leading-relaxed">
                  {t.feature2Desc}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-medium text-[#141413] dark:text-[#F2F2EE]">
                  <span className="font-mono text-[#D44424] dark:text-[#E55635] mr-2">03</span>
                  {t.feature3Title}
                </p>
                <p className="text-[#6E6E68] dark:text-[#8A8A83] leading-relaxed">
                  {t.feature3Desc}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Active Darkroom Editor Workbench */
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Primary Stage: Live Canvas + Integrated Filmstrip */}
            <div className="lg:col-span-8 xl:col-span-8 flex flex-col gap-5">
              {activeImage && (
                <PreviewCanvas
                  image={activeImage}
                  secondaryImage={secondaryImage}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  onSwapSideBySide={handleSwapSideBySide}
                  onAddSecondPhoto={handleAddSecondPhoto}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  canUndo={canUndo}
                  canRedo={canRedo}
                  t={t}
                />
              )}

              <BatchGallery
                images={images}
                activeImageId={activeImage ? activeImage.id : ''}
                secondaryImageId={secondaryImage ? secondaryImage.id : ''}
                layoutMode={settings.layoutMode}
                sideBySideDirection={settings.sideBySideDirection}
                activeSlot={activeSlot}
                onChangeActiveSlot={setActiveSlot}
                onSelectImage={handleSelectImage}
                onRemoveImage={handleRemoveImage}
                onAddMore={handleAddMoreClick}
                onApplyToAll={handleApplyToAll}
                t={t}
              />
            </div>

            {/* Right Inspector Column */}
            <div className="lg:col-span-4 xl:col-span-4 lg:sticky lg:top-[76px]">
              <ControlPanel
                settings={settings}
                activeImage={activeImage}
                secondaryImage={secondaryImage}
                images={images}
                totalImagesCount={images.length}
                onUpdateSettings={handleUpdateSettings}
                onSelectPrimaryImage={handleSelectPrimaryImage}
                onSelectSecondaryImage={handleSelectSecondaryImage}
                onSwapSideBySide={handleSwapSideBySide}
                onAddSecondPhoto={handleAddSecondPhoto}
                onResetSettings={handleResetSettingsToDefault}
                onUndo={handleUndo}
                onRedo={handleRedo}
                canUndo={canUndo}
                canRedo={canRedo}
                onExportSingle={handleExportSingle}
                onExportBatchZip={handleExportBatchZip}
                isExporting={isExporting}
                exportProgressText={exportProgressText}
                t={t}
              />
            </div>
          </div>
        )}
      </main>

      <OfflineIndicator text={t.offlineBanner} />

      {/* In-App Confirmation Modal (sandbox-safe replacement for window.confirm) */}
      {confirmDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDialog(null)}
        >
          <div
            className="w-full max-w-sm rounded-lg border border-[#DEDCD6] dark:border-[#2B2B27] bg-[#FFFFFF] dark:bg-[#161614] p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-sm font-medium text-[#141413] dark:text-[#F2F2EE] leading-relaxed">
              {confirmDialog.message}
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="h-8 px-3 rounded-md text-xs font-medium border border-[#DEDCD6] dark:border-[#2B2B27] text-[#5C5C57] dark:text-[#A3A39B] hover:bg-[#ECEBE7] dark:hover:bg-[#22221E] transition-colors cursor-pointer"
              >
                {language === 'en' ? 'Cancel' : 'Batal'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const action = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  action();
                }}
                className="h-8 px-3.5 rounded-md text-xs font-medium bg-[#D44424] dark:bg-[#E55635] text-white hover:opacity-90 transition-opacity cursor-pointer"
              >
                {confirmDialog.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Crisp Studio Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-md border border-[#DEDCD6] dark:border-[#31312D] bg-[#141413] dark:bg-[#F2F2EE] px-3.5 py-2.5 shadow-xl text-xs font-medium text-[#F6F5F2] dark:text-[#141413]">
          {toast.type === 'success' && <Check className="w-3.5 h-3.5 text-[#5CB860] dark:text-[#2E7D32]" />}
          {toast.type === 'error' && <AlertCircle className="w-3.5 h-3.5 text-[#E55635]" />}
          {toast.type === 'info' && <Info className="w-3.5 h-3.5 text-[#E55635] dark:text-[#D44424]" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
