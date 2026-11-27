import { describe, expect, it, vi } from 'vitest';
import { calculateTargetDimensions, renderImageToCanvas } from '../utils/canvasRenderer';
import { DEFAULT_SETTINGS } from '../utils/constants';
import type { BackgroundMode, EditorSettings } from '../types';

function createMockContext() {
  let saveDepth = 0;
  let maxDepth = 0;
  let minDepth = 0;

  const ctx = {
    imageSmoothingEnabled: false,
    imageSmoothingQuality: 'low',
    filter: 'none',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    shadowColor: '',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    save: vi.fn(() => {
      saveDepth += 1;
      maxDepth = Math.max(maxDepth, saveDepth);
    }),
    restore: vi.fn(() => {
      saveDepth -= 1;
      minDepth = Math.min(minDepth, saveDepth);
    }),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    roundRect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arcTo: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    clip: vi.fn(),
    createLinearGradient: vi.fn(() => ({
      addColorStop: vi.fn(),
    })),
  };

  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    getSaveDepth: () => saveDepth,
    getMinDepth: () => minDepth,
    getMaxDepth: () => maxDepth,
  };
}

function createMockCanvas(ctx: CanvasRenderingContext2D) {
  const canvas = document.createElement('canvas');
  vi.spyOn(canvas, 'getContext').mockReturnValue(ctx);
  return canvas;
}

function createMockImage(naturalWidth: number, naturalHeight: number) {
  const img = document.createElement('img');
  Object.defineProperty(img, 'naturalWidth', { value: naturalWidth, configurable: true });
  Object.defineProperty(img, 'naturalHeight', { value: naturalHeight, configurable: true });
  return img;
}

describe('calculateTargetDimensions', () => {
  it('computes standard 1080p portrait and landscape dimensions accurately', () => {
    const portrait = calculateTargetDimensions(2000, 1000, {
      ...DEFAULT_SETTINGS,
      aspectRatioId: '4:5',
      exportResolution: '1080p',
    });
    expect(portrait).toEqual({ width: 1080, height: 1350 });

    const landscape = calculateTargetDimensions(1000, 2000, {
      ...DEFAULT_SETTINGS,
      aspectRatioId: '16:9',
      exportResolution: '1080p',
    });
    expect(landscape).toEqual({ width: 1920, height: 1080 });
  });

  it('swaps effective image dimensions when rotated by 90 or 270 degrees in original mode', () => {
    const unrotated = calculateTargetDimensions(2000, 1000, {
      ...DEFAULT_SETTINGS,
      aspectRatioId: '4:5',
      exportResolution: 'original',
      fgRotation: 0,
    });
    expect(unrotated).toEqual({ width: 2000, height: 2500 });

    const rotated90 = calculateTargetDimensions(2000, 1000, {
      ...DEFAULT_SETTINGS,
      aspectRatioId: '4:5',
      exportResolution: 'original',
      fgRotation: 90,
    });
    // Effective image becomes 1000x2000 (ratio 0.5), fitted into 4:5 (0.8) -> height 2000, width 1600
    expect(rotated90).toEqual({ width: 1600, height: 2000 });
  });

  it('enforces minimum 1080px short edge and 4096px maximum edge in original mode', () => {
    const tiny = calculateTargetDimensions(200, 100, {
      ...DEFAULT_SETTINGS,
      aspectRatioId: '1:1',
      exportResolution: 'original',
    });
    expect(Math.min(tiny.width, tiny.height)).toBeGreaterThanOrEqual(1080);

    const huge = calculateTargetDimensions(12000, 8000, {
      ...DEFAULT_SETTINGS,
      aspectRatioId: '4:5',
      exportResolution: 'original',
    });
    expect(Math.max(huge.width, huge.height)).toBeLessThanOrEqual(4096);
  });

  it('handles invalid custom ratio numbers safely without NaN or zero', () => {
    const dims = calculateTargetDimensions(1500, 1000, {
      ...DEFAULT_SETTINGS,
      aspectRatioId: 'custom',
      customWidthRatio: 0,
      customHeightRatio: -5,
    });
    expect(Number.isFinite(dims.width)).toBe(true);
    expect(Number.isFinite(dims.height)).toBe(true);
    expect(dims.width).toBeGreaterThan(0);
    expect(dims.height).toBeGreaterThan(0);
  });
});

describe('renderImageToCanvas', () => {
  const bgModes: BackgroundMode[] = [
    'blur',
    'white',
    'black',
    'customColor',
    'gradient',
    'transparent',
  ];

  it.each(bgModes)(
    'keeps CanvasRenderingContext2D save/restore stack balanced for bgMode=%s',
    (bgMode) => {
      const mock = createMockContext();
      const canvas = createMockCanvas(mock.ctx);
      const img = createMockImage(1600, 1200);

      const settings: EditorSettings = {
        ...DEFAULT_SETTINGS,
        bgMode,
        fgShadow: true,
        fgBorder: true,
        fgBorderRadius: 24,
        fgRotation: 90,
        fgFlipH: true,
        fgFlipV: true,
      };

      renderImageToCanvas(canvas, img, settings);

      expect(mock.getSaveDepth()).toBe(0);
      expect(mock.getMinDepth()).toBe(0);
      expect(mock.getMaxDepth()).toBeGreaterThan(0);
    }
  );

  it('applies rotation before fitting foreground to canvas aspect ratio', () => {
    const mock = createMockContext();
    const canvas = createMockCanvas(mock.ctx);
    const img = createMockImage(2000, 1000);

    renderImageToCanvas(
      canvas,
      img,
      {
        ...DEFAULT_SETTINGS,
        bgMode: 'black',
        fgFitMode: 'fit',
        fgScale: 100,
        fgRotation: 90,
        fgShadow: false,
        fgBorderRadius: 0,
      },
      { width: 1000, height: 1000 }
    );

    // Rotated 2000x1000 -> bounding 1000x2000 fits into 1000x1000 with scale 0.5 -> drawn as 1000x500 before rotate
    expect(mock.ctx.rotate).toHaveBeenCalledWith(Math.PI / 2);
    expect(mock.ctx.drawImage).toHaveBeenCalledWith(img, -500, -250, 1000, 500);
    expect(mock.getSaveDepth()).toBe(0);
  });

  it('exits safely when image has zero dimensions', () => {
    const mock = createMockContext();
    const canvas = createMockCanvas(mock.ctx);
    const brokenImg = createMockImage(0, 0);

    expect(() => renderImageToCanvas(canvas, brokenImg, DEFAULT_SETTINGS)).not.toThrow();
    expect(mock.ctx.drawImage).not.toHaveBeenCalled();
  });
});
