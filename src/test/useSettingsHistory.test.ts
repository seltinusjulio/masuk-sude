import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSettingsHistory } from '../hooks/useSettingsHistory';
import { DEFAULT_SETTINGS } from '../utils/constants';

describe('useSettingsHistory', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('records changes and supports undo and redo accurately', () => {
    const { result } = renderHook(() => useSettingsHistory());

    expect(result.current.canUndo).toBe(false);
    expect(result.current.canRedo).toBe(false);

    act(() => {
      result.current.updateSettings({ fgRotation: 90 }, true);
    });
    expect(result.current.settings.fgRotation).toBe(90);
    expect(result.current.canUndo).toBe(true);

    act(() => {
      result.current.undo();
    });
    expect(result.current.settings.fgRotation).toBe(0);
    expect(result.current.canRedo).toBe(true);

    act(() => {
      result.current.redo();
    });
    expect(result.current.settings.fgRotation).toBe(90);
    expect(result.current.canRedo).toBe(false);
  });

  it('ignores no-op updates without polluting undo history', () => {
    const { result } = renderHook(() => useSettingsHistory());

    act(() => {
      result.current.updateSettings({ fgOffsetX: DEFAULT_SETTINGS.fgOffsetX }, true);
    });

    expect(result.current.canUndo).toBe(false);
    expect(result.current.historyDepth).toBe(0);
  });

  it('handles rapid sequential updates in the same tick without losing fields', () => {
    const { result } = renderHook(() => useSettingsHistory());

    act(() => {
      result.current.updateSettings({ fgOffsetX: 15 }, true);
      result.current.updateSettings({ fgOffsetY: -20 });
    });

    expect(result.current.settings.fgOffsetX).toBe(15);
    expect(result.current.settings.fgOffsetY).toBe(-20);
  });

  it('caps history length at 40 entries including resetToDefault', () => {
    const { result } = renderHook(() => useSettingsHistory());

    act(() => {
      for (let i = 1; i <= 50; i++) {
        result.current.updateSettings({ blurIntensity: i }, true);
      }
      result.current.resetToDefault();
    });

    expect(result.current.settings).toEqual(DEFAULT_SETTINGS);
    expect(result.current.historyDepth).toBeLessThanOrEqual(40);
  });
});
