import React, { useState } from 'react';
import {
  EditorSettings,
  AspectRatioId,
  ExportFormat,
  ResolutionPreset,
  ImageItem,
} from '../types';
import { ASPECT_RATIOS } from '../utils/constants';
import {
  Download,
  RotateCw,
  RotateCcw,
  FlipHorizontal,
  FlipVertical,
  Archive,
  Check,
  Undo2,
  Redo2,
  Crosshair,
  Aperture,
  Palette,
  Columns2,
  Rows2,
  Square,
  ArrowLeftRight,
  Plus,
} from 'lucide-react';
import { translations } from '../i18n/translations';

interface ControlPanelProps {
  settings: EditorSettings;
  activeImage: ImageItem | null;
  secondaryImage?: ImageItem | null;
  images?: ImageItem[];
  totalImagesCount: number;
  onUpdateSettings: (newSettings: Partial<EditorSettings>) => void;
  onSelectPrimaryImage?: (id: string) => void;
  onSelectSecondaryImage?: (id: string) => void;
  onSwapSideBySide?: () => void;
  onAddSecondPhoto?: () => void;
  onResetSettings: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onExportSingle: () => void;
  onExportBatchZip: () => void;
  isExporting: boolean;
  exportProgressText?: string;
  t: typeof translations['id'];
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  settings,
  activeImage,
  secondaryImage = null,
  images = [],
  totalImagesCount,
  onUpdateSettings,
  onSelectPrimaryImage,
  onSelectSecondaryImage,
  onSwapSideBySide,
  onAddSecondPhoto,
  onResetSettings,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  onExportSingle,
  onExportBatchZip,
  isExporting,
  exportProgressText,
  t,
}) => {
  const [activeTab, setActiveTab] = useState<'ratio' | 'background' | 'foreground' | 'export'>('ratio');
  const isSideBySide = settings.layoutMode === 'sideBySide';
  const isSideBySideReady = Boolean(isSideBySide && activeImage && secondaryImage);
  const isVerticalSplit = settings.sideBySideDirection === 'vertical';

  const getRatioLabel = (id: AspectRatioId) => {
    switch (id) {
      case '1:1': return { label: t.ratio_1_1, sub: t.ratio_1_1_sub };
      case '4:5': return { label: t.ratio_4_5, sub: t.ratio_4_5_sub };
      case '9:16': return { label: t.ratio_9_16, sub: t.ratio_9_16_sub };
      case '16:9': return { label: t.ratio_16_9, sub: t.ratio_16_9_sub };
      case '3:4': return { label: t.ratio_3_4, sub: t.ratio_3_4_sub };
      case '4:3': return { label: t.ratio_4_3, sub: t.ratio_4_3_sub };
      case '2:3': return { label: t.ratio_2_3, sub: t.ratio_2_3_sub };
      case '3:2': return { label: t.ratio_3_2, sub: t.ratio_3_2_sub };
      case '21:9': return { label: t.ratio_21_9, sub: t.ratio_21_9_sub };
      case 'custom': return { label: t.ratio_custom, sub: t.ratio_custom_sub };
      default: return { label: id, sub: '' };
    }
  };

  const tabs: { id: 'ratio' | 'background' | 'foreground' | 'export'; label: string }[] = [
    { id: 'ratio', label: t.tabRatio },
    { id: 'background', label: t.tabBackground },
    { id: 'foreground', label: t.tabForeground },
    { id: 'export', label: t.tabExport },
  ];

  const isPositionShifted = settings.fgOffsetX !== 0 || settings.fgOffsetY !== 0;

  return (
    <aside className="flex flex-col rounded-lg border border-[#DEDCD6] dark:border-[#242421] bg-[#FFFFFF] dark:bg-[#141413] overflow-hidden transition-colors duration-150">
      {/* Studio Inspector Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#ECEBE7] dark:border-[#22221F]">
        <span className="font-display text-xs font-semibold tracking-tight text-[#141413] dark:text-[#F2F2EE]">
          {t.panelTitle}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#22221E] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            title={t.undoTooltip}
          >
            <Undo2 className="w-3 h-3" />
            <span>{t.undo}</span>
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#22221E] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
            title={t.redoTooltip}
          >
            <Redo2 className="w-3 h-3" />
            <span>{t.redo}</span>
          </button>
        </div>
      </div>

      {/* Architectural Underline Tab Bar */}
      <div className="grid grid-cols-4 border-b border-[#ECEBE7] dark:border-[#22221F] px-2">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative py-2.5 px-1 text-xs font-medium text-center transition-colors cursor-pointer whitespace-nowrap truncate ${
                active
                  ? 'text-[#141413] dark:text-[#F2F2EE] font-semibold'
                  : 'text-[#6E6E68] dark:text-[#8A8A83] hover:text-[#141413] dark:hover:text-[#D5D4CE]'
              }`}
            >
              {tab.label}
              {active && (
                <span className="absolute bottom-0 inset-x-2 h-[2px] bg-[#D44424] dark:bg-[#E55635]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Contents — Whitespace + 1px Hairline Dividers (Zero Nested Cards) */}
      <div className="flex-1 overflow-y-auto max-h-[calc(100vh-270px)] min-h-[340px] p-4 sm:p-5 space-y-5 studio-scroll">
        {/* ================= TAB 1: ASPECT RATIO & LAYOUT ================= */}
        {activeTab === 'ratio' && (
          <div className="space-y-4">
            {/* Layout Mode Switch: 1 Photo vs 2 Photos Side-by-Side */}
            <div className="space-y-3 pb-4 border-b border-[#ECEBE7] dark:border-[#22221F]">
              <div>
                <h4 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
                  {t.layoutModeTitle}
                </h4>
                {isSideBySide && (
                  <p className="text-xs text-[#6E6E68] dark:text-[#8A8A83] mt-1 leading-relaxed">
                    {t.sideBySideDesc}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 p-1 rounded-md bg-[#F1F0EC] dark:bg-[#0E0E0D] border border-[#E6E5E0] dark:border-[#242421]">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ layoutMode: 'single' })}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    !isSideBySide
                      ? 'bg-[#FFFFFF] dark:bg-[#22221E] text-[#141413] dark:text-[#F2F2EE] shadow-xs'
                      : 'text-[#6E6E68] dark:text-[#8A8A83] hover:text-[#141413] dark:hover:text-[#D5D4CE]'
                  }`}
                >
                  <Square className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{t.layoutSingle}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ layoutMode: 'sideBySide' })}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isSideBySide
                      ? 'bg-[#D44424] dark:bg-[#E55635] text-white shadow-xs'
                      : 'text-[#6E6E68] dark:text-[#8A8A83] hover:text-[#141413] dark:hover:text-[#D5D4CE]'
                  }`}
                >
                  <Columns2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{t.layoutSideBySide}</span>
                </button>
              </div>

              {isSideBySide && (
                <div className="space-y-3 pt-1">
                  {/* Direction: Horizontal vs Vertical */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ sideBySideDirection: 'horizontal' })}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        !isVerticalSplit
                          ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE]'
                          : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                      }`}
                    >
                      <Columns2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{t.sideBySideDirectionHorizontal}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ sideBySideDirection: 'vertical' })}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isVerticalSplit
                          ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE]'
                          : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                      }`}
                    >
                      <Rows2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{t.sideBySideDirectionVertical}</span>
                    </button>
                  </div>

                  {/* Slot Photo Pickers or Add Second Photo CTA */}
                  {images.length < 2 ? (
                    <div className="space-y-2 pt-1">
                      <p className="text-[11px] text-[#6E6E68] dark:text-[#8A8A83] leading-relaxed">
                        {t.needSecondPhotoHint}
                      </p>
                      {onAddSecondPhoto && (
                        <button
                          type="button"
                          onClick={onAddSecondPhoto}
                          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                          <span>{t.addSecondPhoto}</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2.5 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <label className="space-y-1 min-w-0">
                          <span className="block text-[11px] font-medium text-[#5C5C57] dark:text-[#A3A39B]">
                            {isVerticalSplit ? t.slotTop : t.slotLeft}
                          </span>
                          <select
                            value={activeImage?.id || ''}
                            onChange={(e) => onSelectPrimaryImage?.(e.target.value)}
                            className="w-full rounded-md border border-[#DEDCD6] dark:border-[#2E2E2A] bg-[#F6F5F2] dark:bg-[#0E0E0D] px-2 py-1.5 text-xs text-[#141413] dark:text-[#F2F2EE] focus:border-[#D44424] focus:outline-hidden truncate"
                          >
                            {images.map((item, idx) => (
                              <option key={item.id} value={item.id}>
                                {String(idx + 1).padStart(2, '0')} · {item.name}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="space-y-1 min-w-0">
                          <span className="block text-[11px] font-medium text-[#5C5C57] dark:text-[#A3A39B]">
                            {isVerticalSplit ? t.slotBottom : t.slotRight}
                          </span>
                          <select
                            value={secondaryImage?.id || ''}
                            onChange={(e) => onSelectSecondaryImage?.(e.target.value)}
                            className="w-full rounded-md border border-[#DEDCD6] dark:border-[#2E2E2A] bg-[#F6F5F2] dark:bg-[#0E0E0D] px-2 py-1.5 text-xs text-[#141413] dark:text-[#F2F2EE] focus:border-[#D44424] focus:outline-hidden truncate"
                          >
                            {images.map((item, idx) => (
                              <option key={item.id} value={item.id}>
                                {String(idx + 1).padStart(2, '0')} · {item.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      {onSwapSideBySide && (
                        <button
                          type="button"
                          onClick={onSwapSideBySide}
                          className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md border border-[#DEDCD6] dark:border-[#2B2B27] hover:bg-[#F6F5F2] dark:hover:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] text-xs font-medium transition-colors cursor-pointer"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5 text-[#D44424] dark:text-[#E55635]" />
                          <span>{t.swapPhotos}</span>
                        </button>
                      )}

                      {/* Gap Slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-[#5C5C57] dark:text-[#A3A39B]">{t.sideBySideGap}</span>
                          <span className="font-mono tabular-nums text-[#141413] dark:text-[#F2F2EE]">
                            {settings.sideBySideGap} px
                          </span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="60"
                          value={settings.sideBySideGap}
                          onChange={(e) =>
                            onUpdateSettings({ sideBySideGap: Number(e.target.value) })
                          }
                          className="studio-slider"
                        />
                      </div>

                      {/* Split Ratio Slider */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="text-[#5C5C57] dark:text-[#A3A39B]">{t.sideBySideSplit}</span>
                          <span className="font-mono tabular-nums text-[#141413] dark:text-[#F2F2EE]">
                            {settings.sideBySideSplit}% / {100 - settings.sideBySideSplit}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min="30"
                          max="70"
                          value={settings.sideBySideSplit}
                          onChange={(e) =>
                            onUpdateSettings({ sideBySideSplit: Number(e.target.value) })
                          }
                          className="studio-slider"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
                {t.ratioSectionTitle}
              </h4>
              <p className="text-xs text-[#6E6E68] dark:text-[#8A8A83] mt-1 leading-relaxed">
                {t.ratioSectionDesc}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {ASPECT_RATIOS.map((item) => {
                const isSelected = settings.aspectRatioId === item.id;
                const info = getRatioLabel(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateSettings({ aspectRatioId: item.id })}
                    className={`flex flex-col text-left px-3 py-2.5 rounded-md border transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE]'
                        : 'border-[#E6E5E0] dark:border-[#242421] bg-transparent text-[#464642] dark:text-[#B5B5AD] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full gap-1">
                      <span className="font-medium text-xs truncate">{info.label}</span>
                      {isSelected && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#D44424] dark:bg-[#E55635] shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-[#7A7A73] dark:text-[#7F7F77] mt-0.5 truncate w-full">
                      {info.sub}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Custom Ratio Inputs */}
            {settings.aspectRatioId === 'custom' && (
              <div className="pt-4 border-t border-[#ECEBE7] dark:border-[#22221F] space-y-2.5">
                <span className="text-xs font-medium text-[#141413] dark:text-[#F2F2EE]">
                  {t.customRatioTitle}
                </span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={settings.customWidthRatio}
                    onChange={(e) =>
                      onUpdateSettings({ customWidthRatio: Math.max(1, parseInt(e.target.value) || 1) })
                    }
                    className="w-full rounded-md border border-[#DEDCD6] dark:border-[#2E2E2A] bg-[#F6F5F2] dark:bg-[#0E0E0D] px-3 py-1.5 font-mono tabular-nums text-xs text-[#141413] dark:text-[#F2F2EE] focus:border-[#D44424] focus:outline-hidden"
                    placeholder={t.customWidth}
                  />
                  <span className="font-mono text-xs text-[#8A8A83]">:</span>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={settings.customHeightRatio}
                    onChange={(e) =>
                      onUpdateSettings({ customHeightRatio: Math.max(1, parseInt(e.target.value) || 1) })
                    }
                    className="w-full rounded-md border border-[#DEDCD6] dark:border-[#2E2E2A] bg-[#F6F5F2] dark:bg-[#0E0E0D] px-3 py-1.5 font-mono tabular-nums text-xs text-[#141413] dark:text-[#F2F2EE] focus:border-[#D44424] focus:outline-hidden"
                    placeholder={t.customHeight}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: BACKGROUND ================= */}
        {activeTab === 'background' && (
          <div className="space-y-5">
            <div>
              <h4 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
                {t.bgSectionTitle}
              </h4>
              <p className="text-xs text-[#6E6E68] dark:text-[#8A8A83] mt-1 leading-relaxed">
                {t.bgSectionDesc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ bgMode: 'blur' })}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-md border text-center transition-colors cursor-pointer ${
                  settings.bgMode === 'blur'
                    ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] font-medium'
                    : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                }`}
              >
                <Aperture className="w-4 h-4 mb-1.5 text-[#D44424] dark:text-[#E55635]" strokeWidth={1.75} />
                <span className="text-[11px]">{t.bgModeBlur}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ bgMode: 'white' })}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-md border text-center transition-colors cursor-pointer ${
                  settings.bgMode === 'white'
                    ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] font-medium'
                    : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-white mb-1.5 border border-[#CFCDC6]" />
                <span className="text-[11px]">{t.bgModeWhite}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ bgMode: 'black' })}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-md border text-center transition-colors cursor-pointer ${
                  settings.bgMode === 'black'
                    ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] font-medium'
                    : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                }`}
              >
                <div className="w-4 h-4 rounded-full bg-[#111110] mb-1.5 border border-[#444440]" />
                <span className="text-[11px]">{t.bgModeBlack}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ bgMode: 'transparent' })}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-md border text-center transition-colors cursor-pointer ${
                  settings.bgMode === 'transparent'
                    ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] font-medium'
                    : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                }`}
              >
                <div className="w-4 h-4 rounded-full border border-dashed border-[#8A8A83] mb-1.5" />
                <span className="text-[11px]">{t.bgModeTransparent}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ bgMode: 'customColor' })}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-md border text-center transition-colors cursor-pointer ${
                  settings.bgMode === 'customColor'
                    ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] font-medium'
                    : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                }`}
              >
                <Palette className="w-4 h-4 mb-1.5 text-[#5C5C57] dark:text-[#A3A39B]" strokeWidth={1.75} />
                <span className="text-[11px]">{t.bgModeCustom}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ bgMode: 'gradient' })}
                className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-md border text-center transition-colors cursor-pointer ${
                  settings.bgMode === 'gradient'
                    ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] font-medium'
                    : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                }`}
              >
                <div
                  className="w-4 h-4 rounded-full mb-1.5 border border-[#CFCDC6] dark:border-[#3A3A35]"
                  style={{
                    background: `linear-gradient(135deg, ${settings.bgGradientColor1}, ${settings.bgGradientColor2})`,
                  }}
                />
                <span className="text-[11px]">{t.bgModeGradient}</span>
              </button>
            </div>

            {settings.bgMode === 'customColor' && (
              <div className="pt-4 border-t border-[#ECEBE7] dark:border-[#22221F] flex items-center justify-between">
                <span className="text-xs font-medium text-[#141413] dark:text-[#F2F2EE]">{t.bgModeCustom}</span>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                    {settings.bgSolidColor.toUpperCase()}
                  </span>
                  <input
                    type="color"
                    value={settings.bgSolidColor}
                    onChange={(e) => onUpdateSettings({ bgSolidColor: e.target.value })}
                    className="h-7 w-9 cursor-pointer rounded border border-[#DEDCD6] dark:border-[#32322D] bg-transparent"
                  />
                </div>
              </div>
            )}

            {settings.bgMode === 'gradient' && (
              <div className="pt-4 border-t border-[#ECEBE7] dark:border-[#22221F] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.bgGradientColor1}
                    onChange={(e) => onUpdateSettings({ bgGradientColor1: e.target.value })}
                    className="h-7 w-9 cursor-pointer rounded border border-[#DEDCD6] dark:border-[#32322D] bg-transparent"
                  />
                  <span className="text-[11px] font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                    {settings.bgGradientColor1.toUpperCase()}
                  </span>
                </div>
                <span className="text-xs text-[#8A8A83]">→</span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                    {settings.bgGradientColor2.toUpperCase()}
                  </span>
                  <input
                    type="color"
                    value={settings.bgGradientColor2}
                    onChange={(e) => onUpdateSettings({ bgGradientColor2: e.target.value })}
                    className="h-7 w-9 cursor-pointer rounded border border-[#DEDCD6] dark:border-[#32322D] bg-transparent"
                  />
                </div>
              </div>
            )}

            {settings.bgMode === 'blur' && (
              <div className="space-y-4 pt-4 border-t border-[#ECEBE7] dark:border-[#22221F]">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#141413] dark:text-[#E5E4DE] font-medium">{t.blurIntensity}</span>
                    <span className="font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                      {settings.blurIntensity} px
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={settings.blurIntensity}
                    onChange={(e) => onUpdateSettings({ blurIntensity: Number(e.target.value) })}
                    className="studio-slider"
                  />
                  <div className="flex justify-between text-[10px] text-[#8A8A83]">
                    <span>{t.blurSharp}</span>
                    <span>{t.blurHeavy}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#141413] dark:text-[#E5E4DE] font-medium">{t.dimBackground}</span>
                    <span className="font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                      {settings.bgDarkness}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    value={settings.bgDarkness}
                    onChange={(e) => onUpdateSettings({ bgDarkness: Number(e.target.value) })}
                    className="studio-slider"
                  />
                  <div className="flex justify-between text-[10px] text-[#8A8A83]">
                    <span>{t.dimLight}</span>
                    <span>{t.dimDark}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#141413] dark:text-[#E5E4DE] font-medium">{t.bgZoom}</span>
                    <span className="font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                      {settings.bgZoom.toFixed(2)}×
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1.0"
                    max="2.5"
                    step="0.05"
                    value={settings.bgZoom}
                    onChange={(e) => onUpdateSettings({ bgZoom: Number(e.target.value) })}
                    className="studio-slider"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: FOREGROUND PHOTO ================= */}
        {activeTab === 'foreground' && (
          <div className="space-y-5">
            <div>
              <h4 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
                {t.fgSectionTitle}
              </h4>
              <p className="text-xs text-[#6E6E68] dark:text-[#8A8A83] mt-1 leading-relaxed">
                {t.fgSectionDesc}
              </p>
            </div>

            {/* Segmented Fit Mode Switch */}
            <div className="grid grid-cols-2 p-1 rounded-md bg-[#F1F0EC] dark:bg-[#0E0E0D] border border-[#E6E5E0] dark:border-[#242421]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ fgFitMode: 'fit' })}
                className={`py-1.5 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                  settings.fgFitMode === 'fit'
                    ? 'bg-[#FFFFFF] dark:bg-[#22221E] text-[#141413] dark:text-[#F2F2EE] shadow-xs'
                    : 'text-[#6E6E68] dark:text-[#8A8A83] hover:text-[#141413] dark:hover:text-[#D5D4CE]'
                }`}
              >
                {t.fitModeFit}
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ fgFitMode: 'cover' })}
                className={`py-1.5 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer ${
                  settings.fgFitMode === 'cover'
                    ? 'bg-[#FFFFFF] dark:bg-[#22221E] text-[#141413] dark:text-[#F2F2EE] shadow-xs'
                    : 'text-[#6E6E68] dark:text-[#8A8A83] hover:text-[#141413] dark:hover:text-[#D5D4CE]'
                }`}
              >
                {t.fitModeCover}
              </button>
            </div>

            {/* Foreground Scale Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#141413] dark:text-[#E5E4DE] font-medium">{t.fgScale}</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="10"
                    max="300"
                    value={settings.fgScale}
                    onChange={(e) => {
                      const val = Math.max(10, Math.min(300, Number(e.target.value) || 10));
                      onUpdateSettings({ fgScale: val });
                    }}
                    className="w-14 rounded border border-[#DEDCD6] dark:border-[#2E2E2A] bg-[#F6F5F2] dark:bg-[#0E0E0D] px-1.5 py-0.5 text-right font-mono tabular-nums text-xs text-[#141413] dark:text-[#F2F2EE] focus:border-[#D44424] focus:outline-hidden"
                  />
                  <span className="font-mono text-[11px] text-[#8A8A83]">%</span>
                </div>
              </div>

              <input
                type="range"
                min="20"
                max="250"
                value={settings.fgScale}
                onChange={(e) => onUpdateSettings({ fgScale: Number(e.target.value) })}
                className="studio-slider"
              />

              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[
                  { label: '75%', val: 75 },
                  { label: `92%`, val: 92 },
                  { label: '100%', val: 100 },
                  { label: '125%', val: 125 },
                  { label: '150%', val: 150 },
                  { label: '200%', val: 200 },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => onUpdateSettings({ fgScale: preset.val })}
                    className={`rounded border px-2 py-0.5 font-mono tabular-nums text-[10px] transition-colors cursor-pointer ${
                      settings.fgScale === preset.val
                        ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] font-medium'
                        : 'border-[#E6E5E0] dark:border-[#2A2A26] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#B8B6AE] dark:hover:border-[#44443E]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Position & Offset Section */}
            <div className="pt-4 border-t border-[#ECEBE7] dark:border-[#22221F] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-[#141413] dark:text-[#F2F2EE]">
                    {t.fgPosition}
                  </span>
                  <p className="text-[11px] text-[#7A7A73] dark:text-[#7F7F77] mt-0.5">
                    {t.fgPositionDesc}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#5C5C57] dark:text-[#A3A39B]">{t.offsetX}</span>
                  <span className="font-mono tabular-nums text-[#141413] dark:text-[#F2F2EE]">
                    {settings.fgOffsetX > 0 ? `+${settings.fgOffsetX}` : settings.fgOffsetX}%
                  </span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  value={settings.fgOffsetX}
                  onChange={(e) => onUpdateSettings({ fgOffsetX: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#5C5C57] dark:text-[#A3A39B]">{t.offsetY}</span>
                  <span className="font-mono tabular-nums text-[#141413] dark:text-[#F2F2EE]">
                    {settings.fgOffsetY > 0 ? `+${settings.fgOffsetY}` : settings.fgOffsetY}%
                  </span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="50"
                  value={settings.fgOffsetY}
                  onChange={(e) => onUpdateSettings({ fgOffsetY: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              {isPositionShifted ? (
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ fgOffsetX: 0, fgOffsetY: 0 })}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5 text-[#E55635] dark:text-[#D44424]" />
                  <span>{t.resetToCenter}</span>
                </button>
              ) : (
                <div className="text-[11px] text-[#7A7A73] dark:text-[#7F7F77] flex items-center gap-1.5">
                  <Check className="w-3 h-3 text-[#2E7D32] dark:text-[#5CB860]" />
                  <span>{t.positionCentered}</span>
                </div>
              )}
            </div>

            {/* Rotation (90° Increments) & Flip */}
            <div className="pt-4 border-t border-[#ECEBE7] dark:border-[#22221F] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#141413] dark:text-[#F2F2EE]">
                  {t.fgRotationTitle}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono tabular-nums text-xs text-[#D44424] dark:text-[#E55635] font-medium">
                    {settings.fgRotation}°
                  </span>
                  {settings.fgRotation !== 0 && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ fgRotation: 0 })}
                      className="text-[11px] text-[#6E6E68] hover:text-[#141413] dark:hover:text-[#F2F2EE] underline cursor-pointer"
                    >
                      {t.resetRotation}
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ fgRotation: (settings.fgRotation - 90 + 360) % 360 })
                  }
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md border border-[#DEDCD6] dark:border-[#2B2B27] hover:bg-[#F6F5F2] dark:hover:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] text-xs font-medium transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#5C5C57] dark:text-[#A3A39B]" />
                  <span>{t.rotateLeft90}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ fgRotation: (settings.fgRotation + 90) % 360 })
                  }
                  className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-md border border-[#DEDCD6] dark:border-[#2B2B27] hover:bg-[#F6F5F2] dark:hover:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] text-xs font-medium transition-colors cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#5C5C57] dark:text-[#A3A39B]" />
                  <span>{t.rotateRight90}</span>
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[0, 90, 180, 270].map((deg) => {
                  const isActive = settings.fgRotation === deg;
                  return (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => onUpdateSettings({ fgRotation: deg })}
                      className={`py-1.5 rounded-md text-xs font-mono tabular-nums transition-colors cursor-pointer border ${
                        isActive
                          ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] font-medium'
                          : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                      }`}
                    >
                      {deg}°
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ fgFlipH: !settings.fgFlipH })}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                    settings.fgFlipH
                      ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE]'
                      : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                  }`}
                >
                  <FlipHorizontal className="w-3.5 h-3.5" />
                  <span>{t.flipHorizontal}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ fgFlipV: !settings.fgFlipV })}
                  className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                    settings.fgFlipV
                      ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE]'
                      : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                  }`}
                >
                  <FlipVertical className="w-3.5 h-3.5" />
                  <span>{t.flipVertical}</span>
                </button>
              </div>
            </div>

            {/* Frame Finishing: Radius, Shadow, Border */}
            <div className="pt-4 border-t border-[#ECEBE7] dark:border-[#22221F] space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#141413] dark:text-[#E5E4DE] font-medium">{t.borderRadius}</span>
                  <span className="font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                    {settings.fgBorderRadius} px
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="80"
                  value={settings.fgBorderRadius}
                  onChange={(e) => onUpdateSettings({ fgBorderRadius: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>

              {/* Drop Shadow */}
              <div className="space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-[#141413] dark:text-[#E5E4DE]">{t.dropShadow}</span>
                  <input
                    type="checkbox"
                    checked={settings.fgShadow}
                    onChange={(e) => onUpdateSettings({ fgShadow: e.target.checked })}
                    className="h-4 w-4 rounded accent-[#D44424] cursor-pointer"
                  />
                </label>

                {settings.fgShadow && (
                  <div className="space-y-1 pl-0.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#6E6E68] dark:text-[#8A8A83]">{t.shadowOpacity}</span>
                      <span className="font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                        {settings.fgShadowOpacity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings.fgShadowOpacity}
                      onChange={(e) => onUpdateSettings({ fgShadowOpacity: Number(e.target.value) })}
                      className="studio-slider"
                    />
                  </div>
                )}
              </div>

              {/* Border Outline */}
              <div className="space-y-2">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-medium text-[#141413] dark:text-[#E5E4DE]">{t.border}</span>
                  <input
                    type="checkbox"
                    checked={settings.fgBorder}
                    onChange={(e) => onUpdateSettings({ fgBorder: e.target.checked })}
                    className="h-4 w-4 rounded accent-[#D44424] cursor-pointer"
                  />
                </label>

                {settings.fgBorder && (
                  <div className="flex items-center gap-3 pt-1">
                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-[#6E6E68] dark:text-[#8A8A83]">{t.borderThickness}</span>
                        <span className="font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                          {settings.fgBorderWidth} px
                        </span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="20"
                        value={settings.fgBorderWidth}
                        onChange={(e) => onUpdateSettings({ fgBorderWidth: Number(e.target.value) })}
                        className="studio-slider"
                      />
                    </div>
                    <input
                      type="color"
                      value={settings.fgBorderColor}
                      onChange={(e) => onUpdateSettings({ fgBorderColor: e.target.value })}
                      className="h-7 w-8 cursor-pointer rounded border border-[#DEDCD6] dark:border-[#32322D] bg-transparent mt-2"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: EXPORT ================= */}
        {activeTab === 'export' && (
          <div className="space-y-5">
            <div>
              <h4 className="font-display text-sm font-semibold text-[#141413] dark:text-[#F2F2EE]">
                {t.exportSectionTitle}
              </h4>
              <p className="text-xs text-[#6E6E68] dark:text-[#8A8A83] mt-1 leading-relaxed">
                {t.exportSectionDesc}
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-[#141413] dark:text-[#E5E4DE]">{t.imageFormat}</span>
              <div className="grid grid-cols-3 gap-2">
                {(['image/jpeg', 'image/png', 'image/webp'] as ExportFormat[]).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onUpdateSettings({ exportFormat: fmt })}
                    className={`py-2 px-2 rounded-md border font-mono text-xs transition-colors cursor-pointer ${
                      settings.exportFormat === fmt
                        ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] font-medium'
                        : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                    }`}
                  >
                    {fmt.replace('image/', '').toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-[#141413] dark:text-[#E5E4DE]">{t.outputResolution}</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'original', label: t.resOriginal },
                  { id: '1080p', label: t.res1080p },
                  { id: '2k', label: t.res2k },
                  { id: '4k', label: t.res4k },
                ].map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ exportResolution: res.id as ResolutionPreset })
                    }
                    className={`py-2 px-2.5 rounded-md border text-left text-xs transition-colors cursor-pointer ${
                      settings.exportResolution === res.id
                        ? 'border-[#141413] dark:border-[#F2F2EE] bg-[#F6F5F2] dark:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] font-medium'
                        : 'border-[#E6E5E0] dark:border-[#242421] text-[#5C5C57] dark:text-[#9A9A92] hover:border-[#C2C0B8] dark:hover:border-[#3A3A34]'
                    }`}
                  >
                    {res.label}
                  </button>
                ))}
              </div>
            </div>

            {settings.exportFormat !== 'image/png' && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#141413] dark:text-[#E5E4DE] font-medium">{t.imageQuality}</span>
                  <span className="font-mono tabular-nums text-[#5C5C57] dark:text-[#A3A39B]">
                    {Math.round(settings.exportQuality * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0.7"
                  max="1.0"
                  step="0.02"
                  value={settings.exportQuality}
                  onChange={(e) => onUpdateSettings({ exportQuality: Number(e.target.value) })}
                  className="studio-slider"
                />
              </div>
            )}

            <div className="space-y-2 pt-4 border-t border-[#ECEBE7] dark:border-[#22221F]">
              <button
                type="button"
                disabled={isExporting || !activeImage}
                onClick={onExportSingle}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] font-semibold py-2.5 px-4 text-xs hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" strokeWidth={2} />
                <span>
                  {isSideBySideReady ? t.downloadMergedPhoto : t.downloadThisPhoto} (
                  {settings.exportFormat.replace('image/', '').toUpperCase()})
                </span>
              </button>

              {totalImagesCount > 1 && (
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={onExportBatchZip}
                  className="w-full flex items-center justify-center gap-2 rounded-md border border-[#DEDCD6] dark:border-[#2E2E2A] bg-transparent hover:bg-[#F6F5F2] dark:hover:bg-[#1E1E1B] text-[#141413] dark:text-[#F2F2EE] font-medium py-2.5 px-4 text-xs transition-colors disabled:opacity-40 cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5 text-[#D44424] dark:text-[#E55635]" strokeWidth={1.75} />
                  <span>{t.downloadAllZipCount(totalImagesCount)}</span>
                </button>
              )}
            </div>

            {isExporting && exportProgressText && (
              <div className="pt-2 text-center font-mono text-[11px] text-[#D44424] dark:text-[#E55635]">
                {exportProgressText}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Persistence & Reset Strip */}
      <div className="px-4 py-2 border-t border-[#ECEBE7] dark:border-[#22221F] flex items-center justify-between text-[11px] text-[#7A7A73] dark:text-[#7F7F77]">
        <span>{t.savedInBrowser}</span>
        <button
          type="button"
          onClick={onResetSettings}
          className="inline-flex items-center gap-1 hover:text-[#D44424] dark:hover:text-[#E55635] transition-colors cursor-pointer"
          title={t.resetDefaultsConfirm}
        >
          <RotateCcw className="w-3 h-3" />
          <span>{t.resetDefaults}</span>
        </button>
      </div>

      {/* Quick Export Bar */}
      <div className="border-t border-[#DEDCD6] dark:border-[#242421] bg-[#F6F5F2] dark:bg-[#10100F] px-4 py-3 flex items-center justify-between gap-3">
        <span className="text-xs text-[#5C5C57] dark:text-[#A3A39B] truncate">
          {isSideBySideReady && activeImage && secondaryImage
            ? `${t.mergedLabel}: ${activeImage.name} + ${secondaryImage.name}`
            : activeImage
              ? activeImage.name
              : t.noPhotosYet}
        </span>

        <button
          type="button"
          disabled={isExporting || !activeImage}
          onClick={onExportSingle}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#D44424] dark:bg-[#E55635] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 transition-opacity disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={2} />
          <span>{t.downloadQuick}</span>
        </button>
      </div>
    </aside>
  );
};
