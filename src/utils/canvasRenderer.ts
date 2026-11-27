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
  settings: EditorSettings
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

  // 'original' mode: preserve native pixel density of the ROTATED image
  const isRotated90 = Math.abs((settings.fgRotation || 0) % 180) === 90;
  const effectiveNatW = isRotated90 ? naturalHeight : naturalWidth;
  const effectiveNatH = isRotated90 ? naturalWidth : naturalHeight;

  const safeNaturalWidth = Math.max(1, effectiveNatW || 1080);
  const safeNaturalHeight = Math.max(1, effectiveNatH || 1080);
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

/**
 * Core Canvas 2D render pipeline
 */
export function renderImageToCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  settings: EditorSettings,
  targetDimensions?: RenderDimensions
): void {
  if (!canvas || !img || !img.naturalWidth || !img.naturalHeight) return;

  const { width: targetW, height: targetH } =
    targetDimensions || calculateTargetDimensions(img.naturalWidth, img.naturalHeight, settings);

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

  // Rotated dimensions of the image (applying rotation before fitting to aspect ratio)
  const isRotated90 = Math.abs((settings.fgRotation || 0) % 180) === 90;
  const rotatedWidth = isRotated90 ? img.naturalHeight : img.naturalWidth;
  const rotatedHeight = isRotated90 ? img.naturalWidth : img.naturalHeight;

  // 1. RENDER BACKGROUND
  if (settings.bgMode === 'blur') {
    ctx.save();
    
    // Scale blur relative to canvas resolution (reference baseline: 1080px)
    const resScale = Math.max(targetW, targetH) / 1080;
    const effectiveBlur = Math.max(0, settings.blurIntensity * resScale);
    
    // Background covering scale with zoom factor based on rotated image dimensions
    const coverScale =
      Math.max(targetW / rotatedWidth, targetH / rotatedHeight) *
      (settings.bgZoom || 1.25);
    
    // Overscan margin to prevent edge transparency fade from blur
    const overscan = Math.max(effectiveBlur * 2.5, 40);
    const bgW = img.naturalWidth * coverScale + overscan * 2;
    const bgH = img.naturalHeight * coverScale + overscan * 2;

    // Apply canvas blur filter
    if (effectiveBlur > 0) {
      ctx.filter = `blur(${effectiveBlur.toFixed(1)}px)`;
    }

    ctx.translate(targetW / 2, targetH / 2);
    if (settings.fgRotation !== 0) {
      ctx.rotate((settings.fgRotation * Math.PI) / 180);
    }
    if (settings.fgFlipH || settings.fgFlipV) {
      ctx.scale(settings.fgFlipH ? -1 : 1, settings.fgFlipV ? -1 : 1);
    }

    ctx.drawImage(img, -bgW / 2, -bgH / 2, bgW, bgH);
    ctx.restore();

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

  // 2. RENDER FOREGROUND IMAGE (Masuk Sude: Centered & Fully Visible or Filled)
  ctx.save();
  ctx.filter = 'none';

  // Base fit calculation: applied to ROTATED dimensions so rotated image fits aspect ratio
  let baseScale: number;
  if (settings.fgFitMode === 'cover') {
    baseScale = Math.max(targetW / rotatedWidth, targetH / rotatedHeight);
  } else {
    // 'fit' - contain mode (default "Masuk Sude" core experience)
    baseScale = Math.min(targetW / rotatedWidth, targetH / rotatedHeight);
  }

  // Adjust by user scale slider (e.g. 92% gives elegant breathing room)
  const fgScale = baseScale * (settings.fgScale / 100);
  const fgW = img.naturalWidth * fgScale;
  const fgH = img.naturalHeight * fgScale;

  // Center coordinate + user drag offsets
  const centerX = targetW / 2 + (settings.fgOffsetX / 100) * targetW;
  const centerY = targetH / 2 + (settings.fgOffsetY / 100) * targetH;

  // Corner radius scaled to output resolution
  const minDim = Math.min(targetW, targetH);
  const cornerRadius = (settings.fgBorderRadius / 1000) * minDim;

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

    // Shadow casting shape
    pathRoundedRect(ctx, -fgW / 2, -fgH / 2, fgW, fgH, cornerRadius);
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.restore();
  }

  // Draw foreground photo with transforms & clipping
  ctx.save();
  ctx.translate(centerX, centerY);

  // Rotation
  if (settings.fgRotation !== 0) {
    ctx.rotate((settings.fgRotation * Math.PI) / 180);
  }

  // Flips
  if (settings.fgFlipH || settings.fgFlipV) {
    ctx.scale(settings.fgFlipH ? -1 : 1, settings.fgFlipV ? -1 : 1);
  }

  // Clip rounded corners if radius > 0
  if (cornerRadius > 0) {
    pathRoundedRect(ctx, -fgW / 2, -fgH / 2, fgW, fgH, cornerRadius);
    ctx.clip();
  }

  // Draw the image
  ctx.drawImage(img, -fgW / 2, -fgH / 2, fgW, fgH);

  // Border outline if enabled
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
