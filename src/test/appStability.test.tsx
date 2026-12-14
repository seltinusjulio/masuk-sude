import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { translations } from '../i18n/translations';
import type { ImageItem } from '../types';

vi.mock('../utils/canvasRenderer', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../utils/canvasRenderer')>();
  return {
    ...actual,
    renderImageToCanvas: vi.fn(),
    canvasToBlob: vi.fn(async () => new Blob(['rendered'], { type: 'image/jpeg' })),
  };
});

vi.mock('../utils/platform', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../utils/platform')>();
  return {
    ...actual,
    saveBlobToDevice: vi.fn(async () => 'saved' as const),
  };
});

function makeMockSample(id: string, name: string): ImageItem {
  const img = document.createElement('img');
  Object.defineProperty(img, 'naturalWidth', { value: 1200, configurable: true });
  Object.defineProperty(img, 'naturalHeight', { value: 900, configurable: true });
  return {
    id,
    file: new File(['img'], name, { type: 'image/jpeg' }),
    name,
    size: 2048,
    previewUrl: `blob:${id}`,
    element: img,
    naturalWidth: 1200,
    naturalHeight: 900,
  };
}

vi.mock('../utils/sampleImages', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../utils/sampleImages')>();
  return {
    ...actual,
    loadDefaultSampleImages: vi.fn(async () => [
      makeMockSample('sample-1', 'toba.jpg'),
      makeMockSample('sample-2', 'coast.jpg'),
    ]),
  };
});

describe('App integration & stability flows', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('opens samples, supports Delete shortcut, and confirms Clear All via in-app modal', async () => {
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const t = translations.id;

    render(<App />);

    // Open sample photos into editor
    fireEvent.click(screen.getByText('Buka di editor'));

    await waitFor(() => {
      expect(screen.getByText(t.clearAll)).toBeInTheDocument();
    });

    // Delete active photo via keyboard shortcut
    fireEvent.keyDown(window, { key: 'Delete' });
    await waitFor(() => {
      expect(revokeSpy).toHaveBeenCalledTimes(1);
    });

    // Click Clear All -> opens in-app confirmation modal
    fireEvent.click(screen.getByText(t.clearAll));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(t.clearConfirm)).toBeInTheDocument();

    // Pressing Escape dismisses confirmation modal without clearing
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Confirm Clear All -> revokes remaining ObjectURL and returns to landing screen
    fireEvent.click(screen.getByText(t.clearAll));
    const dialogButtons = screen.getAllByRole('button', { name: t.clearAll });
    fireEvent.click(dialogButtons[dialogButtons.length - 1]);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByText('Buka di editor')).toBeInTheDocument();
    });
    expect(revokeSpy).toHaveBeenCalledTimes(2);
  });

  it('activates side-by-side merge mode with two sample photos and supports swapping slots', async () => {
    const t = translations.id;
    render(<App />);

    fireEvent.click(screen.getByText('Buka di editor'));
    await waitFor(() => {
      expect(screen.getByText(t.layoutSideBySide)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(t.layoutSideBySide));

    await waitFor(() => {
      expect(screen.getByText(t.sideBySideDirectionHorizontal)).toBeInTheDocument();
      expect(screen.getByText(t.sideBySideDirectionVertical)).toBeInTheDocument();
      expect(screen.getByText(`${t.mergedLabel}: coast.jpg + toba.jpg`)).toBeInTheDocument();
    });

    const swapButtons = screen.getAllByTitle(t.swapPhotos);
    expect(swapButtons.length).toBeGreaterThan(0);
    fireEvent.click(swapButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(`${t.mergedLabel}: toba.jpg + coast.jpg`)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(t.tabExport));
    expect(await screen.findByText(new RegExp(t.downloadMergedPhoto))).toBeInTheDocument();
  });

  it('surfaces unexpected global runtime errors as a toast notification', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const t = translations.id;
    render(<App />);

    window.dispatchEvent(new ErrorEvent('error', { message: 'Synthetic background failure' }));

    expect(await screen.findByText(t.unexpectedAsyncError)).toBeInTheDocument();
    consoleErrorSpy.mockRestore();
  });

  it('exports multiple photos via lazy-loaded JSZip batch archive', async () => {
    const t = translations.id;
    const { saveBlobToDevice } = await import('../utils/platform');
    render(<App />);

    fireEvent.click(screen.getByText('Buka di editor'));
    await waitFor(() => {
      expect(screen.getByText(t.tabExport)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(t.tabExport));
    const batchButton = await screen.findByRole('button', { name: /Unduh Semua/i });
    fireEvent.click(batchButton);

    await waitFor(() => {
      expect(saveBlobToDevice).toHaveBeenCalledWith(
        expect.any(Blob),
        expect.stringMatching(/^masuk_sude_batch_.*\.zip$/)
      );
    });
  });
});
