import React, { useRef, useState } from 'react';
import { Upload, Images } from 'lucide-react';
import { ImageItem } from '../types';
import { loadDefaultSampleImages } from '../utils/sampleImages';
import { translations } from '../i18n/translations';

interface ImageUploaderProps {
  onImagesAdded: (images: ImageItem[]) => void;
  onError?: (message: string) => void;
  isLoadingSample?: boolean;
  t: typeof translations['id'];
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onImagesAdded,
  onError,
  t,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoadingSamples, setIsLoadingSamples] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFiles = async (files: FileList | File[]) => {
    const allFiles = Array.from(files);
    if (allFiles.length === 0) return;

    const validFiles = allFiles.filter((file) => file.type.startsWith('image/'));
    const unsupportedCount = allFiles.length - validFiles.length;

    if (validFiles.length === 0) {
      onError?.(t.invalidFileTypeError);
      return;
    }

    const newItems: ImageItem[] = [];
    let failedCount = 0;

    for (const file of validFiles) {
      const previewUrl = URL.createObjectURL(file);
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';

        await new Promise<void>((resolve, reject) => {
          img.onload = () => {
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
              resolve();
            } else {
              reject(new Error('Invalid image dimensions'));
            }
          };
          img.onerror = reject;
          img.src = previewUrl;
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
        URL.revokeObjectURL(previewUrl);
        console.error('Failed to load image:', file.name, err);
      }
    }

    const totalSkipped = unsupportedCount + failedCount;
    if (newItems.length > 0) {
      onImagesAdded(newItems);
      if (totalSkipped > 0) {
        onError?.(t.partialFilesSkipped(totalSkipped));
      }
    } else if (failedCount > 0) {
      onError?.(t.imageLoadFailedError);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processFiles(e.target.files);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleLoadSamples = async () => {
    try {
      setIsLoadingSamples(true);
      const samples = await loadDefaultSampleImages();
      if (samples.length > 0) {
        onImagesAdded(samples);
      } else {
        onError?.(t.sampleLoadFailed);
      }
    } catch (err) {
      console.error('Failed loading sample images:', err);
      onError?.(t.sampleLoadFailed);
    } finally {
      setIsLoadingSamples(false);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`group relative rounded-lg border border-dashed p-6 sm:p-8 transition-colors duration-150 cursor-pointer ${
          isDragging
            ? 'border-[#D44424] dark:border-[#E55635] bg-[#FFFFFF] dark:bg-[#191917]'
            : 'border-[#CFCDC6] dark:border-[#32322D] bg-[#FFFFFF]/80 dark:bg-[#151513] hover:border-[#8A8A83] dark:hover:border-[#55554E]'
        }`}
      >
        {/* Subtle viewfinder corner marks */}
        <span className="pointer-events-none absolute top-2.5 left-2.5 w-2.5 h-2.5 border-t border-l border-[#B8B6AE] dark:border-[#3E3E38] group-hover:border-[#D44424] dark:group-hover:border-[#E55635] transition-colors" />
        <span className="pointer-events-none absolute top-2.5 right-2.5 w-2.5 h-2.5 border-t border-r border-[#B8B6AE] dark:border-[#3E3E38] group-hover:border-[#D44424] dark:group-hover:border-[#E55635] transition-colors" />
        <span className="pointer-events-none absolute bottom-2.5 left-2.5 w-2.5 h-2.5 border-b border-l border-[#B8B6AE] dark:border-[#3E3E38] group-hover:border-[#D44424] dark:group-hover:border-[#E55635] transition-colors" />
        <span className="pointer-events-none absolute bottom-2.5 right-2.5 w-2.5 h-2.5 border-b border-r border-[#B8B6AE] dark:border-[#3E3E38] group-hover:border-[#D44424] dark:group-hover:border-[#E55635] transition-colors" />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="space-y-4">
          <div className="space-y-1.5">
            <p className="font-display text-base font-semibold text-[#141413] dark:text-[#F2F2EE]">
              {t.dropzoneTitle}{' '}
              <span className="underline decoration-[#D44424] dark:decoration-[#E55635] decoration-2 underline-offset-4">
                {t.dropzoneChoose}
              </span>
            </p>
            <p className="text-xs sm:text-[13px] text-[#5C5C57] dark:text-[#9A9A92] leading-relaxed max-w-lg">
              {t.dropzoneDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="inline-flex items-center gap-2 rounded-md bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] px-4 py-2.5 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" strokeWidth={2} />
              <span>{t.chooseFromDevice}</span>
            </button>

            <button
              type="button"
              disabled={isLoadingSamples}
              onClick={(e) => {
                e.stopPropagation();
                handleLoadSamples();
              }}
              className="inline-flex items-center gap-2 rounded-md border border-[#D4D2CB] dark:border-[#32322D] bg-transparent px-4 py-2.5 text-xs font-medium text-[#141413] dark:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#1F1F1C] transition-colors disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Images className="w-3.5 h-3.5 text-[#5C5C57] dark:text-[#A3A39B]" strokeWidth={1.75} />
              <span>{isLoadingSamples ? t.loadingSamples : t.trySamplePhotos}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Unboxed quiet technical metadata */}
      <div className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6E6E68] dark:text-[#8A8A83]">
        <span>{t.offlineFeature}</span>
        <span aria-hidden="true">·</span>
        <span>{t.originalQualityFeature}</span>
        <span aria-hidden="true">·</span>
        <span>{t.batchZipFeature}</span>
      </div>
    </div>
  );
};
