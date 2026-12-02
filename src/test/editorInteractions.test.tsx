import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PreviewCanvas } from '../components/PreviewCanvas';
import { ImageUploader } from '../components/ImageUploader';
import { renderImageToCanvas } from '../utils/canvasRenderer';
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

function createMockImageItem(id = 'img-test-1', name = 'danau-toba.jpg'): ImageItem {
  const img = document.createElement('img');
  Object.defineProperty(img, 'naturalWidth', { value: 1600, configurable: true });
  Object.defineProperty(img, 'naturalHeight', { value: 1200, configurable: true });

  return {
    id,
    file: new File(['mock'], name, { type: 'image/jpeg' }),
    name,
    size: 1024,
    previewUrl: `blob:test-preview-url-${id}`,
    element: img,
    naturalWidth: 1600,
    naturalHeight: 1200,
  };
}

describe('PreviewCanvas stability & interactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(renderImageToCanvas).mockImplementation(() => {});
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

  it('shows recoverable render error overlay when canvas rendering throws and clears it on Retry', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const image = createMockImageItem();
    const t = translations.id;

    vi.mocked(renderImageToCanvas).mockImplementationOnce(() => {
      throw new Error('Canvas GPU context lost');
    });

    render(
      <PreviewCanvas
        image={image}
        settings={DEFAULT_SETTINGS}
        onUpdateSettings={vi.fn()}
        t={t}
      />
    );

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(t.canvasRenderError)).toBeInTheDocument();

    const retryBtn = screen.getByText(t.retryRender);
    fireEvent.click(retryBtn);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(renderImageToCanvas).toHaveBeenCalledTimes(2);
    consoleErrorSpy.mockRestore();
  });

  it('switches to side-by-side mode, prompts for second photo if missing, and triggers swap when two photos exist', () => {
    const onUpdateSettings = vi.fn();
    const onSwapSideBySide = vi.fn();
    const onAddSecondPhoto = vi.fn();
    const primary = createMockImageItem('img-1', 'kiri.jpg');
    const secondary = createMockImageItem('img-2', 'kanan.jpg');
    const t = translations.id;

    const { rerender } = render(
      <PreviewCanvas
        image={primary}
        secondaryImage={null}
        settings={{ ...DEFAULT_SETTINGS, layoutMode: 'sideBySide' }}
        onUpdateSettings={onUpdateSettings}
        onSwapSideBySide={onSwapSideBySide}
        onAddSecondPhoto={onAddSecondPhoto}
        t={t}
      />
    );

    const addSecondBtn = screen.getByText(t.addSecondPhoto);
    fireEvent.click(addSecondBtn);
    expect(onAddSecondPhoto).toHaveBeenCalledTimes(1);

    rerender(
      <PreviewCanvas
        image={primary}
        secondaryImage={secondary}
        settings={{ ...DEFAULT_SETTINGS, layoutMode: 'sideBySide' }}
        onUpdateSettings={onUpdateSettings}
        onSwapSideBySide={onSwapSideBySide}
        onAddSecondPhoto={onAddSecondPhoto}
        t={t}
      />
    );

    expect(screen.queryByText(t.addSecondPhoto)).not.toBeInTheDocument();
    const swapBtn = screen.getByTitle(t.swapPhotos);
    fireEvent.click(swapBtn);
    expect(onSwapSideBySide).toHaveBeenCalledTimes(1);
  });

  it('reports invalid file types via onError callback in ImageUploader', () => {
    const onImagesAdded = vi.fn();
    const onError = vi.fn();
    const t = translations.id;

    const { container } = render(
      <ImageUploader onImagesAdded={onImagesAdded} onError={onError} t={t} />
    );

    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const pdfFile = new File(['%PDF-1.4'], 'dokumen.pdf', { type: 'application/pdf' });

    fireEvent.change(fileInput, { target: { files: [pdfFile] } });

    expect(onImagesAdded).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(t.invalidFileTypeError);
  });
});
