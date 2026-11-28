import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OfflineIndicator } from '../components/OfflineIndicator';
import { isTauri, saveBlobToDevice } from '../utils/platform';

const TAURI_GLOBAL_KEY = '__TAURI_INTERNALS__';

describe('platform desktop/web adaptation', () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>)[TAURI_GLOBAL_KEY];
    vi.restoreAllMocks();
  });

  it('detects web vs Tauri desktop runtime accurately', () => {
    expect(isTauri()).toBe(false);
    (window as unknown as Record<string, unknown>)[TAURI_GLOBAL_KEY] = {};
    expect(isTauri()).toBe(true);
  });

  it('hides OfflineIndicator when running inside Tauri desktop shell', () => {
    (window as unknown as Record<string, unknown>)[TAURI_GLOBAL_KEY] = {};
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

    const { container } = render(<OfflineIndicator />);
    expect(container.firstChild).toBeNull();
  });

  it('falls back to browser download on web runtime', async () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const createUrlSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test-download');

    const blob = new Blob(['test'], { type: 'image/jpeg' });
    const status = await saveBlobToDevice(blob, 'photo.jpg');

    expect(status).toBe('saved');
    expect(createUrlSpy).toHaveBeenCalledWith(blob);
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });
});
