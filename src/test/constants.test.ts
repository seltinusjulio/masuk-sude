import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_SETTINGS,
  SETTINGS_STORAGE_KEY,
  clearStoredSettings,
  getStoredSettings,
  saveSettingsToStorage,
} from '../utils/constants';

describe('constants storage validation', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns DEFAULT_SETTINGS when localStorage is empty', () => {
    expect(getStoredSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('recovers gracefully from corrupted JSON in localStorage', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    localStorage.setItem(SETTINGS_STORAGE_KEY, '{not-valid-json');

    expect(getStoredSettings()).toEqual(DEFAULT_SETTINGS);
    warnSpy.mockRestore();
  });

  it('clamps out-of-range numeric values and sanitizes invalid rotation or NaN', () => {
    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        blurIntensity: 9999,
        bgDarkness: -50,
        bgZoom: 100,
        fgScale: Number.NaN,
        fgOffsetX: 250,
        fgOffsetY: -250,
        fgRotation: 45,
        exportQuality: 5,
      })
    );

    const loaded = getStoredSettings();
    expect(loaded.blurIntensity).toBe(100);
    expect(loaded.bgDarkness).toBe(0);
    expect(loaded.bgZoom).toBe(2.5);
    expect(loaded.fgScale).toBe(DEFAULT_SETTINGS.fgScale);
    expect(loaded.fgOffsetX).toBe(50);
    expect(loaded.fgOffsetY).toBe(-50);
    expect(loaded.fgRotation).toBe(0);
    expect(loaded.exportQuality).toBe(1.0);
  });

  it('persists and clears valid settings cleanly', () => {
    const updated = { ...DEFAULT_SETTINGS, fgRotation: 180, blurIntensity: 60 };
    saveSettingsToStorage(updated);
    expect(getStoredSettings().fgRotation).toBe(180);
    expect(getStoredSettings().blurIntensity).toBe(60);

    clearStoredSettings();
    expect(getStoredSettings()).toEqual(DEFAULT_SETTINGS);
  });
});
