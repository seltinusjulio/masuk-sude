import { useState, useCallback, useRef } from 'react';
import { EditorSettings } from '../types';
import {
  DEFAULT_SETTINGS,
  getStoredSettings,
  saveSettingsToStorage,
} from '../utils/constants';

const MAX_HISTORY_LENGTH = 40;
const SLIDER_DEBOUNCE_MS = 500;

export function useSettingsHistory() {
  const [past, setPast] = useState<EditorSettings[]>([]);
  const [present, setPresent] = useState<EditorSettings>(getStoredSettings);
  const [future, setFuture] = useState<EditorSettings[]>([]);

  // Ref to track last recorded timestamp for grouping rapid slider changes
  const lastRecordTimeRef = useRef<number>(0);
  const presentRef = useRef<EditorSettings>(present);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  // Commit changes to history
  const updateSettings = useCallback(
    (newSettings: Partial<EditorSettings>, forceNewEntry = false) => {
      const current = presentRef.current;

      // Skip no-op updates so boundary drags don't pollute history or re-render canvas
      const hasChange = (Object.keys(newSettings) as Array<keyof EditorSettings>).some(
        (key) => newSettings[key] !== undefined && current[key] !== newSettings[key]
      );
      if (!hasChange) return;

      const now = Date.now();
      const updated: EditorSettings = { ...current, ...newSettings };

      // Determine if this should create a new history snapshot
      const shouldPushHistory =
        forceNewEntry || now - lastRecordTimeRef.current > SLIDER_DEBOUNCE_MS;

      if (shouldPushHistory) {
        setPast((prevPast) => {
          const nextPast = [...prevPast, current];
          if (nextPast.length > MAX_HISTORY_LENGTH) {
            return nextPast.slice(nextPast.length - MAX_HISTORY_LENGTH);
          }
          return nextPast;
        });
        setFuture([]); // Clear redo stack on new action
        lastRecordTimeRef.current = now;
      }

      presentRef.current = updated;
      setPresent(updated);
      saveSettingsToStorage(updated);
    },
    []
  );

  // Undo action
  const undo = useCallback(() => {
    if (past.length === 0) return null;

    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);
    const current = presentRef.current;

    presentRef.current = previous;
    setPast(newPast);
    setFuture((prevFuture) => [current, ...prevFuture]);
    setPresent(previous);
    saveSettingsToStorage(previous);
    lastRecordTimeRef.current = 0; // Reset debounce timer
    return previous;
  }, [past]);

  // Redo action
  const redo = useCallback(() => {
    if (future.length === 0) return null;

    const next = future[0];
    const newFuture = future.slice(1);
    const current = presentRef.current;

    presentRef.current = next;
    setPast((prevPast) => [...prevPast, current]);
    setFuture(newFuture);
    setPresent(next);
    saveSettingsToStorage(next);
    lastRecordTimeRef.current = 0;
    return next;
  }, [future]);

  // Reset to default
  const resetToDefault = useCallback(() => {
    const current = presentRef.current;
    presentRef.current = DEFAULT_SETTINGS;
    setPast((prevPast) => {
      const nextPast = [...prevPast, current];
      return nextPast.length > MAX_HISTORY_LENGTH
        ? nextPast.slice(nextPast.length - MAX_HISTORY_LENGTH)
        : nextPast;
    });
    setFuture([]);
    setPresent(DEFAULT_SETTINGS);
    saveSettingsToStorage(DEFAULT_SETTINGS);
    lastRecordTimeRef.current = 0;
  }, []);

  return {
    settings: present,
    updateSettings,
    undo,
    redo,
    resetToDefault,
    canUndo,
    canRedo,
    historyDepth: past.length,
    futureDepth: future.length,
  };
}
