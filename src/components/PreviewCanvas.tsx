import React, { useEffect, useRef, useState, useMemo } from 'react';
import { ImageItem, EditorSettings } from '../types';
import { renderImageToCanvas, calculateTargetDimensions } from '../utils/canvasRenderer';
import {
  Move,
  Eye,
  RotateCw,
  Undo2,
  Redo2,
  Crosshair,
  Columns2,
  Square,
  ArrowLeftRight,
  AlertTriangle,
  Plus,
} from 'lucide-react';
import { translations } from '../i18n/translations';

interface PreviewCanvasProps {
  image: ImageItem;
  secondaryImage?: ImageItem | null;
  settings: EditorSettings;
  onUpdateSettings: (newSettings: Partial<EditorSettings>) => void;
  onSwapSideBySide?: () => void;
  onAddSecondPhoto?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  t: typeof translations['id'];
}

export const PreviewCanvas: React.FC<PreviewCanvasProps> = ({
  image,
  secondaryImage = null,
  settings,
  onUpdateSettings,
  onSwapSideBySide,
  onAddSecondPhoto,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  t,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [showOriginal, setShowOriginal] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [initialOffsets, setInitialOffsets] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [renderAttempt, setRenderAttempt] = useState(0);
  const [renderErrorState, setRenderErrorState] = useState<{
    key: string;
    message: string;
  } | null>(null);

  const isSideBySideMode = settings.layoutMode === 'sideBySide';
  const hasSecondaryPhoto = Boolean(isSideBySideMode && secondaryImage);

  const targetDims = useMemo(
    () =>
      calculateTargetDimensions(
        image.naturalWidth,
        image.naturalHeight,
        settings,
        hasSecondaryPhoto && secondaryImage
          ? { width: secondaryImage.naturalWidth, height: secondaryImage.naturalHeight }
          : null
      ),
    [
      image.naturalWidth,
      image.naturalHeight,
      settings,
      hasSecondaryPhoto,
      secondaryImage,
    ]
  );

  const renderKey = `${image.id}:${secondaryImage?.id ?? ''}:${targetDims.width}x${targetDims.height}:${renderAttempt}:${settings.layoutMode}:${settings.sideBySideDirection}:${settings.sideBySideGap}:${settings.sideBySideSplit}:${settings.bgMode}:${settings.blurIntensity}:${settings.bgDarkness}:${settings.bgZoom}:${settings.bgSolidColor}:${settings.bgGradientColor1}:${settings.bgGradientColor2}:${settings.fgFitMode}:${settings.fgScale}:${settings.fgOffsetX}:${settings.fgOffsetY}:${settings.fgBorderRadius}:${settings.fgShadow}:${settings.fgShadowBlur}:${settings.fgShadowOpacity}:${settings.fgBorder}:${settings.fgBorderWidth}:${settings.fgBorderColor}:${settings.fgRotation}:${settings.fgFlipH}:${settings.fgFlipV}`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !image.element) return;

    let cancelled = false;
    try {
      renderImageToCanvas(
        canvas,
        image.element,
        settings,
        targetDims,
        hasSecondaryPhoto && secondaryImage ? secondaryImage.element : null
      );
    } catch (err) {
      console.error('Canvas preview render error:', err);
      queueMicrotask(() => {
        if (!cancelled) {
          setRenderErrorState({
            key: renderKey,
            message: t.canvasRenderError,
          });
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [image, secondaryImage, hasSecondaryPhoto, settings, targetDims, renderKey, t.canvasRenderError]);

  const activeRenderError =
    renderErrorState && renderErrorState.key === renderKey ? renderErrorState.message : null;

  const handleRetryRender = () => {
    setRenderErrorState(null);
    setRenderAttempt((prev) => prev + 1);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (showOriginal || activeRenderError) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setInitialOffsets({ x: settings.fgOffsetX, y: settings.fgOffsetY });
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;

    const factorX = (dx / rect.width) * 100;
    const factorY = (dy / rect.height) * 100;

    const newX = Math.round(Math.max(-50, Math.min(50, initialOffsets.x + factorX)));
    const newY = Math.round(Math.max(-50, Math.min(50, initialOffsets.y + factorY)));

    if (newX !== settings.fgOffsetX || newY !== settings.fgOffsetY) {
      onUpdateSettings({ fgOffsetX: newX, fgOffsetY: newY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handleCenterForeground = () => {
    onUpdateSettings({ fgOffsetX: 0, fgOffsetY: 0 });
  };

  const handleRotateQuick = () => {
    const nextRot = (settings.fgRotation + 90) % 360;
    onUpdateSettings({ fgRotation: nextRot });
  };

  const isOffsetShifted = settings.fgOffsetX !== 0 || settings.fgOffsetY !== 0;

  const aspectStyle = {
    aspectRatio: `${targetDims.width} / ${targetDims.height}`,
  };

  const displayTitle =
    hasSecondaryPhoto && secondaryImage
      ? `${image.name} + ${secondaryImage.name}`
      : image.name;

  return (
    <div className="flex flex-col h-full">
      {/* Top Instrument Bar — Single clean row, unboxed metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="font-medium text-[#141413] dark:text-[#F2F2EE] truncate max-w-[180px] sm:max-w-[260px]"
            title={displayTitle}
          >
            {displayTitle}
          </span>
          <span className="text-[#CFCDC6] dark:text-[#33332E]" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[11px] text-[#5C5C57] dark:text-[#A3A39B] whitespace-nowrap">
            {targetDims.width} × {targetDims.height} px
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {/* Layout Mode Quick Switch: 1 Photo vs 2 Photos Side-by-Side */}
          <div
            className="flex items-center p-0.5 border border-[#DEDCD6] dark:border-[#2B2B27] rounded-md bg-[#FFFFFF] dark:bg-[#161614]"
            role="group"
            aria-label={t.layoutModeTitle}
          >
            <button
              type="button"
              onClick={() => onUpdateSettings({ layoutMode: 'single' })}
              className={`inline-flex items-center gap-1 h-6 px-2 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                !isSideBySideMode
                  ? 'bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413]'
                  : 'text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE]'
              }`}
              title={t.layoutSingle}
            >
              <Square className="w-3 h-3" strokeWidth={1.75} />
              <span className="hidden sm:inline">{t.layoutSingle}</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ layoutMode: 'sideBySide' })}
              className={`inline-flex items-center gap-1 h-6 px-2 rounded-[4px] text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isSideBySideMode
                  ? 'bg-[#D44424] dark:bg-[#E55635] text-white'
                  : 'text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE]'
              }`}
              title={t.layoutSideBySide}
            >
              <Columns2 className="w-3 h-3" strokeWidth={1.75} />
              <span>{t.layoutSideBySideShort}</span>
            </button>
          </div>

          {/* Swap Left/Right when Side-by-Side active */}
          {hasSecondaryPhoto && onSwapSideBySide && (
            <button
              type="button"
              onClick={onSwapSideBySide}
              className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-[11px] font-medium border border-[#DEDCD6] dark:border-[#2B2B27] bg-[#FFFFFF] dark:bg-[#161614] hover:bg-[#ECEBE7] dark:hover:bg-[#22221E] text-[#141413] dark:text-[#F2F2EE] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title={t.swapPhotos}
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#D44424] dark:text-[#E55635]" strokeWidth={1.75} />
              <span className="hidden md:inline">{t.swapPhotos}</span>
            </button>
          )}

          {/* Undo / Redo */}
          <div className="flex items-center border border-[#DEDCD6] dark:border-[#2B2B27] rounded-md bg-[#FFFFFF] dark:bg-[#161614] overflow-hidden">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="h-7 w-7 flex items-center justify-center text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#22221E] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title={t.undoTooltip}
              aria-label={t.undo}
            >
              <Undo2 className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
            <div className="w-px h-3.5 bg-[#E6E5E0] dark:bg-[#2B2B27]" />
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              className="h-7 w-7 flex items-center justify-center text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE] hover:bg-[#ECEBE7] dark:hover:bg-[#22221E] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              title={t.redoTooltip}
              aria-label={t.redo}
            >
              <Redo2 className="w-3.5 h-3.5" strokeWidth={1.75} />
            </button>
          </div>

          {/* Compare Original */}
          <button
            type="button"
            onMouseDown={() => setShowOriginal(true)}
            onMouseUp={() => setShowOriginal(false)}
            onMouseLeave={() => setShowOriginal(false)}
            onTouchStart={() => setShowOriginal(true)}
            onTouchEnd={() => setShowOriginal(false)}
            onTouchCancel={() => setShowOriginal(false)}
            className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-medium transition-colors select-none cursor-pointer whitespace-nowrap shrink-0 border ${
              showOriginal
                ? 'bg-[#D44424] dark:bg-[#E55635] text-white border-transparent'
                : 'bg-[#FFFFFF] dark:bg-[#161614] hover:bg-[#ECEBE7] dark:hover:bg-[#22221E] text-[#141413] dark:text-[#F2F2EE] border-[#DEDCD6] dark:border-[#2B2B27]'
            }`}
            title={t.holdOriginal}
          >
            <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">{t.holdOriginal}</span>
          </button>

          {/* Quick Rotate +90° */}
          <button
            type="button"
            onClick={handleRotateQuick}
            className={`inline-flex items-center gap-1 h-7 px-2 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 border ${
              settings.fgRotation !== 0
                ? 'border-[#D44424]/50 dark:border-[#E55635]/50 text-[#D44424] dark:text-[#E55635] bg-[#FFFFFF] dark:bg-[#161614]'
                : 'border-[#DEDCD6] dark:border-[#2B2B27] bg-[#FFFFFF] dark:bg-[#161614] hover:bg-[#ECEBE7] dark:hover:bg-[#22221E] text-[#5C5C57] dark:text-[#A3A39B] hover:text-[#141413] dark:hover:text-[#F2F2EE]'
            }`}
            title={`${t.rotate} +90° (${settings.fgRotation}°)`}
          >
            <RotateCw className="w-3.5 h-3.5" strokeWidth={1.75} />
            {settings.fgRotation !== 0 && (
              <span className="font-mono tabular-nums text-[10px] font-medium">{settings.fgRotation}°</span>
            )}
          </button>

          {/* Reset Position Button in Toolbar when Shifted */}
          {isOffsetShifted && (
            <button
              type="button"
              onClick={handleCenterForeground}
              className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[11px] font-medium bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
              title={t.centerPhotoTooltip}
            >
              <Crosshair className="w-3.5 h-3.5 text-[#E55635] dark:text-[#D44424]" />
              <span>{t.centerPhotoShort}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Darkroom Mat Viewport */}
      <div
        ref={containerRef}
        className="relative flex-1 min-h-[380px] sm:min-h-[500px] lg:min-h-[540px] flex items-center justify-center rounded-lg bg-[#E9E8E3] dark:bg-[#090908] p-5 sm:p-8 overflow-hidden border border-[#DEDCD6] dark:border-[#242421] select-none"
      >
        {/* Prompt Banner if Side-by-Side Mode Active with Only 1 Photo */}
        {isSideBySideMode && !secondaryImage && onAddSecondPhoto && (
          <div className="absolute top-3.5 left-3.5 right-3.5 z-20 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#DEDCD6] dark:border-[#2B2B27] bg-[#FFFFFF]/95 dark:bg-[#161614]/95 px-3.5 py-2 text-xs shadow-md">
            <span className="text-[#464642] dark:text-[#C5C4BE]">
              {t.needSecondPhotoHint}
            </span>
            <button
              type="button"
              onClick={onAddSecondPhoto}
              className="inline-flex items-center gap-1.5 h-7 px-3 rounded-md bg-[#D44424] dark:bg-[#E55635] text-white text-[11px] font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.25} />
              <span>{t.addSecondPhoto}</span>
            </button>
          </div>
        )}

        {/* Floating Return to Center Action on Viewport when shifted */}
        {isOffsetShifted && (
          <div className="absolute top-3.5 right-3.5 z-20">
            <button
              type="button"
              onClick={handleCenterForeground}
              className="group inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium bg-[#141413] dark:bg-[#F2F2EE] text-[#F6F5F2] dark:text-[#141413] hover:bg-[#D44424] dark:hover:bg-[#E55635] dark:hover:text-white shadow-lg transition-colors duration-150 cursor-pointer whitespace-nowrap"
              title={t.centerPhotoTooltip}
            >
              <Crosshair className="w-3.5 h-3.5 text-[#E55635] group-hover:text-white transition-colors" />
              <span>{t.centerPhoto}</span>
              <span className="font-mono tabular-nums text-[10px] opacity-75">
                {settings.fgOffsetX > 0 ? `+${settings.fgOffsetX}` : settings.fgOffsetX}%,{' '}
                {settings.fgOffsetY > 0 ? `+${settings.fgOffsetY}` : settings.fgOffsetY}%
              </span>
            </button>
          </div>
        )}

        {/* The Live Rendered Canvas or Original Image Overlay */}
        <div
          className={`relative max-h-[540px] max-w-full flex items-center justify-center shadow-[0_18px_48px_rgba(0,0,0,0.22)] dark:shadow-[0_22px_60px_rgba(0,0,0,0.75)] overflow-hidden transition-[aspect-ratio] duration-150 ${
            settings.bgMode === 'transparent' ? 'transparency-grid' : ''
          }`}
          style={aspectStyle}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`max-h-[540px] max-w-full block touch-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            title={t.dragHint}
          />

          {showOriginal && (
            <div
              className={`absolute inset-0 z-10 flex items-center justify-center bg-[#E9E8E3] dark:bg-[#090908] pointer-events-none ${
                hasSecondaryPhoto
                  ? settings.sideBySideDirection === 'vertical'
                    ? 'flex-col gap-1 p-1'
                    : 'flex-row gap-1 p-1'
                  : ''
              }`}
            >
              <img
                src={image.previewUrl}
                alt={image.name}
                className={
                  hasSecondaryPhoto
                    ? 'min-w-0 min-h-0 flex-1 w-full h-full object-contain'
                    : 'w-full h-full object-contain'
                }
              />
              {hasSecondaryPhoto && secondaryImage && (
                <img
                  src={secondaryImage.previewUrl}
                  alt={secondaryImage.name}
                  className="min-w-0 min-h-0 flex-1 w-full h-full object-contain"
                />
              )}
            </div>
          )}

          {/* Recoverable Canvas Render Error Overlay */}
          {activeRenderError && (
            <div
              role="alert"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#141413]/92 p-6 text-center text-[#F2F2EE]"
            >
              <AlertTriangle className="w-6 h-6 text-[#E55635]" />
              <p className="text-xs leading-relaxed max-w-xs text-[#D5D4CE]">
                {activeRenderError}
              </p>
              <button
                type="button"
                onClick={handleRetryRender}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#F2F2EE] text-[#141413] px-3.5 py-1.5 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>{t.retryRender}</span>
              </button>
            </div>
          )}

          {/* Subtle bottom-left drag cue */}
          {!activeRenderError && (
            <div className="absolute bottom-2.5 left-2.5 pointer-events-none flex items-center gap-1.5 rounded bg-black/65 px-2 py-0.5 text-[10px] text-[#F2F2EE]/90">
              <Move className="w-3 h-3 opacity-80" />
              <span>{t.dragHint}</span>
            </div>
          )}
        </div>
      </div>

      {/* Clean Unboxed Technical Specification Footer */}
      <div className="pt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6E6E68] dark:text-[#8A8A83]">
        <div className="flex items-center gap-1.5">
          <span>{t.originalPhoto}</span>
          <span className="font-mono tabular-nums text-[#141413] dark:text-[#D5D4CE]">
            {image.naturalWidth} × {image.naturalHeight}
          </span>
          {hasSecondaryPhoto && secondaryImage ? (
            <>
              <span aria-hidden="true">+</span>
              <span className="font-mono tabular-nums text-[#141413] dark:text-[#D5D4CE]">
                {secondaryImage.naturalWidth} × {secondaryImage.naturalHeight}
              </span>
            </>
          ) : (
            <span className="font-mono tabular-nums opacity-70">
              ({image.naturalHeight > 0 ? (image.naturalWidth / image.naturalHeight).toFixed(2) : '0.00'})
            </span>
          )}
          {settings.fgRotation !== 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#D44424] dark:text-[#E55635]">
                {settings.fgRotation}°
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <span>{t.targetRatio}</span>
          <span className="font-mono tabular-nums font-medium text-[#141413] dark:text-[#F2F2EE]">
            {targetDims.width} × {targetDims.height} px
          </span>
          <span className="font-mono tabular-nums opacity-70">
            ({targetDims.height > 0 ? (targetDims.width / targetDims.height).toFixed(2) : '0.00'})
          </span>
        </div>
      </div>
    </div>
  );
};
