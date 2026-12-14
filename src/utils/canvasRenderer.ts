import { EditorSettings } from '../types';
import { ASPECT_RATIOS } from './constants';

export interface RenderDimensions {
  width: number;
  height: number;
}

/**
 * Calculates target output dimensions given an image and editor settings
 */
export function calculateTargetDimensions(
  naturalWidth: number,
  naturalHeight: number,
  settings: EditorSettings,
  secondaryDimensions?: RenderDimensions | null
): RenderDimensions {
  let targetRatio = 1;

  if (settings.aspectRatioId === 'custom') {
    const w = Math.max(1, settings.customWidthRatio || 1);
    const h = Math.max(1, settings.customHeightRatio || 1);
    targetRatio = w / h;
  } else {
    const found = ASPECT_RATIOS.find((r) => r.id === settings.aspectRatioId);
    if (found) {
      targetRatio = found.widthRatio / found.heightRatio;
    }
  }

  if (settings.exportResolution === 'custom') {
    return {
      width: Math.max(100, Math.min(8192, settings.customExportWidth || 1080)),
      height: Math.max(100, Math.min(8192, settings.customExportHeight || 1080)),
    };
  }

  if (settings.exportResolution === '1080p') {
    // 1080p preset based on orientation
    if (targetRatio >= 1) {
      // Landscape or square
      const width = 1920;
      const height = Math.round(1920 / targetRatio);
      return { width, height };
    } else {
      // Portrait (e.g. 4:5 -> 1080x1350, 9:16 -> 1080x1920)
      const width = 1080;
      const height = Math.round(1080 / targetRatio);
      return { width, height };
    }
  }

  if (settings.exportResolution === '2k') {
    if (targetRatio >= 1) {
      const width = 2560;
      const height = Math.round(2560 / targetRatio);
      return { width, height };
    } else {
      const width = 1440;
      const height = Math.round(1440 / targetRatio);
      return { width, height };
    }
  }

  if (settings.exportResolution === '4k') {
    if (targetRatio >= 1) {
      const width = 3840;
      const height = Math.round(3840 / targetRatio);
      return { width, height };
    } else {
      const width = 2160;
      const height = Math.round(2160 / targetRatio);
      return { width, height };
    }
  }

  // 'original' mode: preserve native pixel density of the ROTATED image(s)
  const isRotated90 = Math.abs((settings.fgRotation || 0) % 180) === 90;
  const effW1 = Math.max(1, (isRotated90 ? naturalHeight : naturalWidth) || 1080);
  const effH1 = Math.max(1, (isRotated90 ? naturalWidth : naturalHeight) || 1080);

  let safeNaturalWidth = effW1;
  let safeNaturalHeight = effH1;

  if (
    settings.layoutMode === 'sideBySide' &&
    secondaryDimensions &&
    secondaryDimensions.width > 0 &&
    secondaryDimensions.height > 0
  ) {
    const effW2 = Math.max(
      1,
      isRotated90 ? secondaryDimensions.height : secondaryDimensions.width
    );
    const effH2 = Math.max(
      1,
      isRotated90 ? secondaryDimensions.width : secondaryDimensions.height
    );

    if (settings.sideBySideDirection === 'vertical') {
      safeNaturalWidth = Math.max(effW1, effW2);
      safeNaturalHeight = effH1 + effH2;
    } else {
      safeNaturalWidth = effW1 + effW2;
      safeNaturalHeight = Math.max(effH1, effH2);
    }
  }

  const sourceRatio = safeNaturalWidth / safeNaturalHeight;
  let targetWidth: number;
  let targetHeight: number;

  if (targetRatio > sourceRatio) {
    // Target is wider than source -> height stays at naturalHeight, width expands
    targetHeight = safeNaturalHeight;
    targetWidth = Math.round(safeNaturalHeight * targetRatio);
  } else {
    // Target is taller than source -> width stays at naturalWidth, height expands
    targetWidth = safeNaturalWidth;
    targetHeight = Math.round(safeNaturalWidth / targetRatio);
  }

  // Ensure minimum 1080px on shortest side for optimal social media crispness
  const minDimension = 1080;
  if (Math.min(targetWidth, targetHeight) < minDimension) {
    const scaleUp = minDimension / Math.min(targetWidth, targetHeight);
    targetWidth = Math.round(targetWidth * scaleUp);
    targetHeight = Math.round(targetHeight * scaleUp);
  }

  // Cap maximum dimension to avoid canvas memory limits on mobile
  const maxDimension = 4096;
  if (Math.max(targetWidth, targetHeight) > maxDimension) {
    const scaleDown = maxDimension / Math.max(targetWidth, targetHeight);
    targetWidth = Math.round(targetWidth * scaleDown);
    targetHeight = Math.round(targetHeight * scaleDown);
  }

  return { width: targetWidth, height: targetHeight };
}

/**
 * Draws rounded rect path with backward compatibility fallback
 */
function pathRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
  } else {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.arcTo(x + w, y, x + w, y + radius, radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.arcTo(x + w, y + h, x + w - radius, y + h, radius);
    ctx.lineTo(x + radius, y + h);
    ctx.arcTo(x, y + h, x, y + h - radius, radius);
    ctx.lineTo(x, y + radius);
    ctx.arcTo(x, y, x + radius, y, radius);
    ctx.closePath();
  }
}

interface DrawBox {
  x: number;
  y: number;
  w: number;
  h: number;
  drawW: number;
  drawH: number;
}

/**
 * Detects whether the current CanvasRenderingContext2D supports CSS filter strings (e.g. blur).
 * Older WebKit / iOS Safari versions ignore or omit `ctx.filter`.
 */
export function supportsCanvasFilter(ctx: CanvasRenderingContext2D): boolean {
  if (!ctx || !('filter' in ctx) || typeof ctx.filter !== 'string') {
    return false;
  }
  const previous = ctx.filter;
  try {
    ctx.filter = 'blur(1px)';
    const supported = ctx.filter !== 'none' && ctx.filter.includes('blur');
    ctx.filter = previous || 'none';
    return supported;
  } catch {
    return false;
  }
}

function drawFallbackBlurredRegion(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  regionX: number,
  regionY: number,
  regionW: number,
  regionH: number,
  bgW: number,
  bgH: number,
  settings: EditorSettings,
  effectiveBlur: number
): boolean {
  if (typeof document === 'undefined' || regionW <= 0 || regionH <= 0) {
    return false;
  }

  let smallCanvas: HTMLCanvasElement | null = null;
  let softCanvas: HTMLCanvasElement | null = null;

  try {
    const downscale = Math.max(0.035, Math.min(0.45, 1 / (1 + effectiveBlur * 0.16)));
    const smallW = Math.max(12, Math.round(regionW * downscale));
    const smallH = Math.max(12, Math.round(regionH * downscale));

    smallCanvas = document.createElement('canvas');
    smallCanvas.width = smallW;
    smallCanvas.height = smallH;
    const smallCtx = smallCanvas.getContext('2d', { alpha: true });
    if (!smallCtx) return false;

    smallCtx.imageSmoothingEnabled = true;
    smallCtx.imageSmoothingQuality = 'high';
    smallCtx.save();
    smallCtx.translate(smallW / 2, smallH / 2);
    if (settings.fgRotation !== 0) {
      smallCtx.rotate((settings.fgRotation * Math.PI) / 180);
    }
    if (settings.fgFlipH || settings.fgFlipV) {
      smallCtx.scale(settings.fgFlipH ? -1 : 1, settings.fgFlipV ? -1 : 1);
    }
    const drawW = bgW * (smallW / regionW);
    const drawH = bgH * (smallH / regionH);
    smallCtx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    smallCtx.restore();

    // Soften pixelated downscale edges with a lightweight 4-tap offset blend pass
    softCanvas = document.createElement('canvas');
    softCanvas.width = smallW;
    softCanvas.height = smallH;
    const softCtx = softCanvas.getContext('2d', { alpha: true });

    let sourceForUpscale: HTMLCanvasElement = smallCanvas;
    if (softCtx) {
      softCtx.imageSmoothingEnabled = true;
      softCtx.imageSmoothingQuality = 'high';
      softCtx.drawImage(smallCanvas, 0, 0);
      softCtx.globalAlpha = 0.35;
      const offset = Math.max(1, Math.min(3, effectiveBlur * 0.04));
      softCtx.drawImage(smallCanvas, -offset, 0);
      softCtx.drawImage(smallCanvas, offset, 0);
      softCtx.drawImage(smallCanvas, 0, -offset);
      softCtx.drawImage(smallCanvas, 0, offset);
      softCtx.globalAlpha = 1;
      sourceForUpscale = softCanvas;
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(regionX, regionY, regionW, regionH);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(sourceForUpscale, regionX, regionY, regionW, regionH);
    ctx.restore();
    return true;
  } catch {
    return false;
  } finally {
    if (smallCanvas) {
      smallCanvas.width = 0;
      smallCanvas.height = 0;
    }
    if (softCanvas) {
      softCanvas.width = 0;
      softCanvas.height = 0;
    }
  }
}

function drawBlurredRegion(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  regionX: number,
  regionY: number,
  regionW: number,
  regionH: number,
  settings: EditorSettings,
  effectiveBlur: number
) {
  const isRotated90 = Math.abs((settings.fgRotation || 0) % 180) === 90;
  const rotatedW = isRotated90 ? img.naturalHeight : img.naturalWidth;
  const rotatedH = isRotated90 ? img.naturalWidth : img.naturalHeight;

  const coverScale =
    Math.max(regionW / rotatedW, regionH / rotatedH) * (settings.bgZoom || 1.25);
  const overscan = Math.max(effectiveBlur * 2.5, 40);
  const bgW = img.naturalWidth * coverScale + overscan * 2;
  const bgH = img.naturalHeight * coverScale + overscan * 2;

  if (effectiveBlur > 0 && !supportsCanvasFilter(ctx)) {
    const renderedFallback = drawFallbackBlurredRegion(
      ctx,
      img,
      regionX,
      regionY,
      regionW,
      regionH,
      bgW,
      bgH,
      settings,
      effectiveBlur
    );
    if (renderedFallback) {
      return;
    }
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(regionX, regionY, regionW, regionH);
  ctx.clip();

  if (effectiveBlur > 0) {
    ctx.filter = `blur(${effectiveBlur.toFixed(1)}px)`;
  }

  ctx.translate(regionX + regionW / 2, regionY + regionH / 2);
  if (settings.fgRotation !== 0) {
    ctx.rotate((settings.fgRotation * Math.PI) / 180);
  }
  if (settings.fgFlipH || settings.fgFlipV) {
    ctx.scale(settings.fgFlipH ? -1 : 1, settings.fgFlipV ? -1 : 1);
  }

  ctx.drawImage(img, -bgW / 2, -bgH / 2, bgW, bgH);
  ctx.restore();
}

function drawFramedPhotoBox(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  box: DrawBox,
  settings: EditorSettings,
  minDim: number,
  cornerRadius: number
) {
  if (box.w <= 0 || box.h <= 0) return;

  // Drop shadow behind photo frame
  if (settings.fgShadow && settings.fgShadowOpacity > 0) {
    ctx.save();
    const shadowBlur = (settings.fgShadowBlur / 1000) * minDim * 1.5;
    const shadowOffset = (settings.fgShadowBlur / 2000) * minDim;

    ctx.shadowColor = `rgba(0, 0, 0, ${(settings.fgShadowOpacity / 100).toFixed(2)})`;
    ctx.shadowBlur = Math.max(1, shadowBlur);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(2, shadowOffset);

    pathRoundedRect(ctx, box.x, box.y, box.w, box.h, cornerRadius);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.restore();
  }

  // Clipped image inside rounded frame
  ctx.save();
  pathRoundedRect(ctx, box.x, box.y, box.w, box.h, cornerRadius);
  ctx.clip();

  ctx.translate(box.x + box.w / 2, box.y + box.h / 2);
  if (settings.fgRotation !== 0) {
    ctx.rotate((settings.fgRotation * Math.PI) / 180);
  }
  if (settings.fgFlipH || settings.fgFlipV) {
    ctx.scale(settings.fgFlipH ? -1 : 1, settings.fgFlipV ? -1 : 1);
  }

  ctx.drawImage(img, -box.drawW / 2, -box.drawH / 2, box.drawW, box.drawH);
  ctx.restore();

  // Crisp border outline on top of clipped image
  if (settings.fgBorder && settings.fgBorderWidth > 0) {
    ctx.save();
    const borderWidth = Math.max(1, (settings.fgBorderWidth / 1000) * minDim);
    pathRoundedRect(ctx, box.x, box.y, box.w, box.h, cornerRadius);
    ctx.lineWidth = borderWidth;
    ctx.strokeStyle = settings.fgBorderColor || '#ffffff';
    ctx.stroke();
    ctx.restore();
  }
}

function computeSlotBox(
  img: HTMLImageElement,
  slotX: number,
  slotY: number,
  slotW: number,
  slotH: number,
  settings: EditorSettings,
  alignToSeam: 'end' | 'start',
  isVertical: boolean
): DrawBox {
  const isRotated90 = Math.abs((settings.fgRotation || 0) % 180) === 90;
  const rotatedW = isRotated90 ? img.naturalHeight : img.naturalWidth;
  const rotatedH = isRotated90 ? img.naturalWidth : img.naturalHeight;

  if (settings.fgFitMode === 'cover') {
    const scale = Math.max(slotW / rotatedW, slotH / rotatedH);
    return {
      x: slotX,
      y: slotY,
      w: slotW,
      h: slotH,
      drawW: img.naturalWidth * scale,
      drawH: img.naturalHeight * scale,
    };
  }

  // 'fit' mode: keep entire photo uncropped and align toward the center seam
  const scale = Math.min(slotW / rotatedW, slotH / rotatedH);
  const boxW = rotatedW * scale;
  const boxH = rotatedH * scale;

  let x = slotX + (slotW - boxW) / 2;
  let y = slotY + (slotH - boxH) / 2;

  if (isVertical) {
    y = alignToSeam === 'end' ? slotY + slotH - boxH : slotY;
  } else {
    x = alignToSeam === 'end' ? slotX + slotW - boxW : slotX;
  }

  return {
    x,
    y,
    w: boxW,
    h: boxH,
    drawW: img.naturalWidth * scale,
    drawH: img.naturalHeight * scale,
  };
}

/**
 * Core Canvas 2D render pipeline (Single photo & Side-by-Side Diptych)
 */
export function renderImageToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  settings: EditorSettings,
  targetDimensions?: RenderDimensions,
  secondaryImg?: HTMLImageElement | null
): void {
  if (!canvas || !img || !img.naturalWidth || !img.naturalHeight) return;

  const hasSecondary = Boolean(
    settings.layoutMode === 'sideBySide' &&
      secondaryImg &&
      secondaryImg.naturalWidth > 0 &&
      secondaryImg.naturalHeight > 0
  );

  const { width: targetW, height: targetH } =
    targetDimensions ||
    calculateTargetDimensions(
      img.naturalWidth,
      img.naturalHeight,
      settings,
      hasSecondary && secondaryImg
        ? { width: secondaryImg.naturalWidth, height: secondaryImg.naturalHeight }
        : null
    );

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  // Clear canvas
  ctx.clearRect(0, 0, targetW, targetH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const splitRatio = Math.max(0.3, Math.min(0.7, (settings.sideBySideSplit || 50) / 100));
  const isVerticalSplit = settings.sideBySideDirection === 'vertical';

  // 1. RENDER BACKGROUND
  if (settings.bgMode === 'blur') {
    const resScale = Math.max(targetW, targetH) / 1080;
    const effectiveBlur = Math.max(0, settings.blurIntensity * resScale);

    if (hasSecondary && secondaryImg) {
      if (isVerticalSplit) {
        const splitH = targetH * splitRatio;
        drawBlurredRegion(ctx, img, 0, 0, targetW, splitH, settings, effectiveBlur);
        drawBlurredRegion(ctx, secondaryImg, 0, splitH, targetW, targetH - splitH, settings, effectiveBlur);
      } else {
        const splitW = targetW * splitRatio;
        drawBlurredRegion(ctx, img, 0, 0, splitW, targetH, settings, effectiveBlur);
        drawBlurredRegion(ctx, secondaryImg, splitW, 0, targetW - splitW, targetH, settings, effectiveBlur);
      }
    } else {
      drawBlurredRegion(ctx, img, 0, 0, targetW, targetH, settings, effectiveBlur);
    }

    // Background darkness / dim overlay
    if (settings.bgDarkness > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(0, 0, 0, ${(settings.bgDarkness / 100).toFixed(2)})`;
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.restore();
    }
  } else if (settings.bgMode === 'white') {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.restore();
  } else if (settings.bgMode === 'black') {
    ctx.save();
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.restore();
  } else if (settings.bgMode === 'customColor') {
    ctx.save();
    ctx.fillStyle = settings.bgSolidColor || '#0f172a';
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.restore();
  } else if (settings.bgMode === 'gradient') {
    ctx.save();
    const grad = ctx.createLinearGradient(0, 0, targetW, targetH);
    grad.addColorStop(0, settings.bgGradientColor1 || '#1e1b4b');
    grad.addColorStop(1, settings.bgGradientColor2 || '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.restore();
  } else if (settings.bgMode === 'transparent') {
    // Keep transparent background (ideal for PNG stickers or overlays)
  }

  // 2. RENDER FOREGROUND (Side-by-Side Diptych OR Single Photo)
  ctx.save();
  ctx.filter = 'none';

  const minDim = Math.min(targetW, targetH);
  const cornerRadius = (settings.fgBorderRadius / 1000) * minDim;
  const centerX = targetW / 2 + (settings.fgOffsetX / 100) * targetW;
  const centerY = targetH / 2 + (settings.fgOffsetY / 100) * targetH;

  if (hasSecondary && secondaryImg) {
    const scaleFactor = Math.max(0.1, (settings.fgScale || 92) / 100);
    const frameW = targetW * scaleFactor;
    const frameH = targetH * scaleFactor;
    const frameLeft = centerX - frameW / 2;
    const frameTop = centerY - frameH / 2;
    const gapPx = Math.max(0, ((settings.sideBySideGap ?? 16) / 1000) * minDim);

    let box1: DrawBox;
    let box2: DrawBox;

    if (isVerticalSplit) {
      const availH = Math.max(2, frameH - gapPx);
      const slot1H = availH * splitRatio;
      const slot2H = availH - slot1H;

      box1 = computeSlotBox(img, frameLeft, frameTop, frameW, slot1H, settings, 'end', true);
      box2 = computeSlotBox(
        secondaryImg,
        frameLeft,
        frameTop + slot1H + gapPx,
        frameW,
        slot2H,
        settings,
        'start',
        true
      );
    } else {
      const availW = Math.max(2, frameW - gapPx);
      const slot1W = availW * splitRatio;
      const slot2W = availW - slot1W;

      box1 = computeSlotBox(img, frameLeft, frameTop, slot1W, frameH, settings, 'end', false);
      box2 = computeSlotBox(
        secondaryImg,
        frameLeft + slot1W + gapPx,
        frameTop,
        slot2W,
        frameH,
        settings,
        'start',
        false
      );
    }

    // Optically center the combined pair in 'fit' mode when photos have different aspect ratios
    if (settings.fgFitMode === 'fit') {
      const combinedLeft = Math.min(box1.x, box2.x);
      const combinedRight = Math.max(box1.x + box1.w, box2.x + box2.w);
      const combinedTop = Math.min(box1.y, box2.y);
      const combinedBottom = Math.max(box1.y + box1.h, box2.y + box2.h);

      const shiftX = centerX - (combinedLeft + combinedRight) / 2;
      const shiftY = centerY - (combinedTop + combinedBottom) / 2;

      box1 = { ...box1, x: box1.x + shiftX, y: box1.y + shiftY };
      box2 = { ...box2, x: box2.x + shiftX, y: box2.y + shiftY };
    }

    drawFramedPhotoBox(ctx, img, box1, settings, minDim, cornerRadius);
    drawFramedPhotoBox(ctx, secondaryImg, box2, settings, minDim, cornerRadius);
    ctx.restore();
    return;
  }

  // Single photo mode: Rotated dimensions applied before fitting to aspect ratio
  const isRotated90 = Math.abs((settings.fgRotation || 0) % 180) === 90;
  const rotatedWidth = isRotated90 ? img.naturalHeight : img.naturalWidth;
  const rotatedHeight = isRotated90 ? img.naturalWidth : img.naturalHeight;

  let baseScale: number;
  if (settings.fgFitMode === 'cover') {
    baseScale = Math.max(targetW / rotatedWidth, targetH / rotatedHeight);
  } else {
    baseScale = Math.min(targetW / rotatedWidth, targetH / rotatedHeight);
  }

  const fgScale = baseScale * (settings.fgScale / 100);
  const fgW = img.naturalWidth * fgScale;
  const fgH = img.naturalHeight * fgScale;

  // Draw drop shadow behind foreground if enabled
  if (settings.fgShadow && settings.fgShadowOpacity > 0) {
    ctx.save();
    ctx.translate(centerX, centerY);
    if (settings.fgRotation !== 0) {
      ctx.rotate((settings.fgRotation * Math.PI) / 180);
    }
    const shadowBlur = (settings.fgShadowBlur / 1000) * minDim * 1.5;
    const shadowOffset = (settings.fgShadowBlur / 2000) * minDim;

    ctx.shadowColor = `rgba(0, 0, 0, ${(settings.fgShadowOpacity / 100).toFixed(2)})`;
    ctx.shadowBlur = Math.max(1, shadowBlur);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(2, shadowOffset);

    pathRoundedRect(ctx, -fgW / 2, -fgH / 2, fgW, fgH, cornerRadius);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.restore();
  }

  // Draw foreground photo with transforms & clipping
  ctx.save();
  ctx.translate(centerX, centerY);

  if (settings.fgRotation !== 0) {
    ctx.rotate((settings.fgRotation * Math.PI) / 180);
  }

  if (settings.fgFlipH || settings.fgFlipV) {
    ctx.scale(settings.fgFlipH ? -1 : 1, settings.fgFlipV ? -1 : 1);
  }

  if (cornerRadius > 0) {
    pathRoundedRect(ctx, -fgW / 2, -fgH / 2, fgW, fgH, cornerRadius);
    ctx.clip();
  }

  ctx.drawImage(img, -fgW / 2, -fgH / 2, fgW, fgH);

  if (settings.fgBorder && settings.fgBorderWidth > 0) {
    const borderWidth = Math.max(1, (settings.fgBorderWidth / 1000) * minDim);
    pathRoundedRect(ctx, -fgW / 2, -fgH / 2, fgW, fgH, cornerRadius);
    ctx.lineWidth = borderWidth;
    ctx.strokeStyle = settings.fgBorderColor || '#ffffff';
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * Converts a rendered canvas to a downloadable Blob
 */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: 'image/jpeg' | 'image/png' | 'image/webp' = 'image/jpeg',
  quality: number = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Gagal mengonversi kanvas ke berkas foto.'));
        }
      },
      format,
      quality
    );
  });
}

/**
 * Triggers a direct client-side browser download for a Blob
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
