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

  it('validates and clamps side-by-side layout settings from localStorage', () => {
    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        layoutMode: 'invalid-mode',
        sideBySideDirection: 'diagonal',
        sideBySideGap: 250,
        sideBySideSplit: 10,
      })
    );

    const sanitized = getStoredSettings();
    expect(sanitized.layoutMode).toBe('single');
    expect(sanitized.sideBySideDirection).toBe('horizontal');
    expect(sanitized.sideBySideGap).toBe(60);
    expect(sanitized.sideBySideSplit).toBe(30);

    localStorage.setItem(
      SETTINGS_STORAGE_KEY,
      JSON.stringify({
        layoutMode: 'sideBySide',
        sideBySideDirection: 'vertical',
        sideBySideGap: 24,
        sideBySideSplit: 62,
      })
    );

    const valid = getStoredSettings();
    expect(valid.layoutMode).toBe('sideBySide');
    expect(valid.sideBySideDirection).toBe('vertical');
    expect(valid.sideBySideGap).toBe(24);
    expect(valid.sideBySideSplit).toBe(62);
  });
});
