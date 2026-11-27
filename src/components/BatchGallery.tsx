import React, { useRef } from 'react';
import { ImageItem } from '../types';
import { Plus, X, Copy } from 'lucide-react';
import { translations } from '../i18n/translations';

interface BatchGalleryProps {
  images: ImageItem[];
  activeImageId: string;
  onSelectImage: (id: string) => void;
  onRemoveImage: (id: string) => void;
  onAddMore: () => void;
  onApplyToAll: () => void;
  t: typeof translations['id'];
}

export const BatchGallery: React.FC<BatchGalleryProps> = ({
  images,
  activeImageId,
  onSelectImage,
  onRemoveImage,
  onAddMore,
  onApplyToAll,
  t,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  if (images.length === 0) return null;

  return (
    <section
      aria-label={t.photoList}
      className="border-t border-[#E2E1DC] dark:border-[#242421] pt-3.5"
    >
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2 text-xs text-[#5C5C57] dark:text-[#A3A39B] min-w-0">
          <span className="font-medium text-[#141413] dark:text-[#F2F2EE] whitespace-nowrap">
            {t.photoList}
          </span>
          <span className="font-mono tabular-nums text-[11px] text-[#8A8A83] dark:text-[#787871]">
            {String(images.length).padStart(2, '0')}
          </span>
          <span className="hidden sm:inline text-[#CFCDC6] dark:text-[#33332E]" aria-hidden="true">·</span>
          <span className="hidden sm:inline truncate text-[11px] text-[#8A8A83] dark:text-[#787871]">
            {t.photoListHint}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {images.length > 1 && (
            <button
              type="button"
              onClick={onApplyToAll}
              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-[#DEDCD6] dark:border-[#2B2B27] bg-[#FFFFFF] dark:bg-[#161614] text-[11px] font-medium text-[#141413] dark:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#1F1F1C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title={t.applyToAllTooltip}
            >
              <Copy className="w-3 h-3 text-[#5C5C57] dark:text-[#A3A39B]" />
              <span>{t.applyToAll}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onAddMore}
            className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] text-[11px] font-medium hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3 h-3" strokeWidth={2.25} />
            <span>{t.addPhoto}</span>
          </button>
        </div>
      </div>

      {/* Contact-sheet filmstrip */}
      <div
        ref={scrollContainerRef}
        className="flex items-start gap-2.5 overflow-x-auto pb-1.5 pt-1 studio-scroll"
      >
        {images.map((item, index) => {
          const isActive = item.id === activeImageId;

          return (
            <div
              key={item.id}
              onClick={() => onSelectImage(item.id)}
              className={`group relative shrink-0 cursor-pointer rounded-md p-1 transition-all duration-150 ${
                isActive
                  ? 'bg-[#FFFFFF] dark:bg-[#1B1B18] ring-2 ring-[#D44424] dark:ring-[#E55635]'
                  : 'bg-transparent hover:bg-[#ECEBE7]/70 dark:hover:bg-[#191917] ring-1 ring-[#DEDCD6] dark:ring-[#262623]'
              }`}
            >
              <div className="relative h-14 w-[72px] overflow-hidden rounded-[4px] bg-[#E2E1DC] dark:bg-[#0D0D0C]">
                <img
                  src={item.previewUrl}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />

                {/* Frame number in top-left */}
                <span className="absolute top-1 left-1 px-1 py-0.2 rounded-[3px] bg-black/70 font-mono text-[9px] tabular-nums text-[#F2F2EE]">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Remove button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveImage(item.id);
                }}
                className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[#D44424] dark:hover:bg-[#E55635] hover:text-white dark:hover:text-white transition-all shadow-sm cursor-pointer"
                title={t.removePhotoTooltip}
                aria-label={`${t.removePhotoTooltip}: ${item.name}`}
              >
                <X className="w-3 h-3" strokeWidth={2.25} />
              </button>

              <div className="mt-1 w-[72px] flex items-center justify-between gap-1 px-0.5">
                <span className="truncate text-[10px] text-[#5C5C57] dark:text-[#A3A39B]">
                  {item.name}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
