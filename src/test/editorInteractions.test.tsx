import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PreviewCanvas } from '../components/PreviewCanvas';
import { DEFAULT_SETTINGS } from '../utils/constants';
import { translations } from '../i18n/translations';
import type { ImageItem } from '../types';

vi.mock('../utils/canvasRenderer', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../utils/canvasRenderer')>();
  return {
    ...actual,
    renderImageToCanvas: vi.fn(),
  };
});

function createMockImageItem(): ImageItem {
  const img = document.createElement('img');
  Object.defineProperty(img, 'naturalWidth', { value: 1600, configurable: true });
  Object.defineProperty(img, 'naturalHeight', { value: 1200, configurable: true });

  return {
    id: 'img-test-1',
    file: new File(['mock'], 'danau-toba.jpg', { type: 'image/jpeg' }),
    name: 'danau-toba.jpg',
    size: 1024,
    previewUrl: 'blob:test-preview-url',
    element: img,
    naturalWidth: 1600,
    naturalHeight: 1200,
  };
}

describe('PreviewCanvas stability & interactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('hides reset-to-center buttons when centered and shows them when offset changes', () => {
    const onUpdateSettings = vi.fn();
    const image = createMockImageItem();
    const t = translations.id;

    const { rerender } = render(
      <PreviewCanvas
        image={image}
        settings={{ ...DEFAULT_SETTINGS, fgOffsetX: 0, fgOffsetY: 0 }}
        onUpdateSettings={onUpdateSettings}
        t={t}
      />
    );

    expect(screen.queryByText(t.centerPhoto)).not.toBeInTheDocument();

    rerender(
      <PreviewCanvas
        image={image}
        settings={{ ...DEFAULT_SETTINGS, fgOffsetX: 12, fgOffsetY: -8 }}
        onUpdateSettings={onUpdateSettings}
        t={t}
      />
    );

    const resetBtn = screen.getByText(t.centerPhoto);
    expect(resetBtn).toBeInTheDocument();

    fireEvent.click(resetBtn);
    expect(onUpdateSettings).toHaveBeenCalledWith({ fgOffsetX: 0, fgOffsetY: 0 });
  });

  it('keeps the canvas mounted while holding Compare Original overlay', () => {
    const image = createMockImageItem();
    const t = translations.id;

    const { container } = render(
      <PreviewCanvas
        image={image}
        settings={DEFAULT_SETTINGS}
        onUpdateSettings={vi.fn()}
        t={t}
      />
    );

    const canvasBefore = container.querySelector('canvas');
    expect(canvasBefore).toBeInTheDocument();

    const compareBtn = screen.getByTitle(t.holdOriginal);
    fireEvent.mouseDown(compareBtn);

    expect(container.querySelector('canvas')).toBe(canvasBefore);
    expect(screen.getByAltText(image.name)).toBeInTheDocument();

    fireEvent.mouseUp(compareBtn);
    expect(container.querySelector('canvas')).toBe(canvasBefore);
    expect(screen.queryByAltText(image.name)).not.toBeInTheDocument();
  });

  it('rotates photo in 90-degree increments via quick rotate button', () => {
    const onUpdateSettings = vi.fn();
    const image = createMockImageItem();
    const t = translations.id;

    render(
      <PreviewCanvas
        image={image}
        settings={{ ...DEFAULT_SETTINGS, fgRotation: 270 }}
        onUpdateSettings={onUpdateSettings}
        t={t}
      />
    );

    const rotateBtn = screen.getByTitle(`${t.rotate} +90° (270°)`);
    fireEvent.click(rotateBtn);
    expect(onUpdateSettings).toHaveBeenCalledWith({ fgRotation: 0 });
  });
});
