import { AspectRatioOption, EditorSettings } from '../types';

export const ASPECT_RATIOS: AspectRatioOption[] = [
  {
    id: '1:1',
    label: '1:1 Persegi',
    sublabel: 'Instagram Feed, Profil',
    widthRatio: 1,
    heightRatio: 1,
    category: 'Sosial Media',
    iconType: 'square',
  },
  {
    id: '4:5',
    label: '4:5 Potret',
    sublabel: 'Instagram Feed Vertikal',
    widthRatio: 4,
    heightRatio: 5,
    category: 'Sosial Media',
    iconType: 'portrait',
  },
  {
    id: '9:16',
    label: '9:16 Story / Reels',
    sublabel: 'TikTok, IG Story, WA Status',
    widthRatio: 9,
    heightRatio: 16,
    category: 'Sosial Media',
    iconType: 'story',
  },
  {
    id: '16:9',
    label: '16:9 Lanskap',
    sublabel: 'YouTube, Banner, TV',
    widthRatio: 16,
    heightRatio: 9,
    category: 'Layar',
    iconType: 'landscape',
  },
  {
    id: '3:4',
    label: '3:4 Standar',
    sublabel: 'Kamera HP Potret',
    widthRatio: 3,
    heightRatio: 4,
    category: 'Fotografi',
    iconType: 'portrait',
  },
  {
    id: '4:3',
    label: '4:3 Klasik',
    sublabel: 'Foto Cetak, Presentasi',
    widthRatio: 4,
    heightRatio: 3,
    category: 'Fotografi',
    iconType: 'landscape',
  },
  {
    id: '2:3',
    label: '2:3 DSLR Potret',
    sublabel: 'Kamera 35mm Potret, Cetak 4R',
    widthRatio: 2,
    heightRatio: 3,
    category: 'Fotografi',
    iconType: 'portrait',
  },
  {
    id: '3:2',
    label: '3:2 DSLR Lanskap',
    sublabel: 'Kamera 35mm Lanskap',
    widthRatio: 3,
    heightRatio: 2,
    category: 'Fotografi',
    iconType: 'landscape',
  },
  {
    id: '21:9',
    label: '21:9 Sinematik',
    sublabel: 'Ultrawide, Film',
    widthRatio: 21,
    heightRatio: 9,
    category: 'Layar',
    iconType: 'wide',
  },
  {
    id: 'custom',
    label: 'Kustom',
    sublabel: 'Tentukan Rasio Bebas',
    widthRatio: 1,
    heightRatio: 1,
    category: 'Populer',
    iconType: 'custom',
  },
];

export const DEFAULT_SETTINGS: EditorSettings = {
  layoutMode: 'single',
  sideBySideDirection: 'horizontal',
  sideBySideGap: 16,
  sideBySideSplit: 50,

  aspectRatioId: '4:5',
  customWidthRatio: 4,
  customHeightRatio: 5,

  // Background defaults
  bgMode: 'blur',
  blurIntensity: 35,
  bgDarkness: 25,
  bgZoom: 1.25,
  bgSolidColor: '#0f172a',
  bgGradientColor1: '#1e1b4b',
  bgGradientColor2: '#0f172a',

  // Foreground defaults (Fit mode - "Masuk Sude")
  fgFitMode: 'fit',
  fgScale: 92,
  fgOffsetX: 0,
  fgOffsetY: 0,
  fgBorderRadius: 16,
  fgShadow: true,
  fgShadowBlur: 28,
  fgShadowOpacity: 45,
  fgBorder: false,
  fgBorderWidth: 4,
  fgBorderColor: '#ffffff',
  fgRotation: 0,
  fgFlipH: false,
  fgFlipV: false,

  // Export defaults
  exportResolution: 'original',
  customExportWidth: 1080,
  customExportHeight: 1350,
  exportFormat: 'image/jpeg',
  exportQuality: 0.92,
};

export const SETTINGS_STORAGE_KEY = 'masuk_sude_user_settings_v1';

function clampFinite(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, value));
}

export function getStoredSettings(): EditorSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return DEFAULT_SETTINGS;

    const validRotations = [0, 90, 180, 270];
    const fgRotation = validRotations.includes(parsed.fgRotation)
      ? parsed.fgRotation
      : DEFAULT_SETTINGS.fgRotation;

    const layoutMode =
      parsed.layoutMode === 'single' || parsed.layoutMode === 'sideBySide'
        ? parsed.layoutMode
        : DEFAULT_SETTINGS.layoutMode;

    const sideBySideDirection =
      parsed.sideBySideDirection === 'horizontal' || parsed.sideBySideDirection === 'vertical'
        ? parsed.sideBySideDirection
        : DEFAULT_SETTINGS.sideBySideDirection;

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      layoutMode,
      sideBySideDirection,
      sideBySideGap: clampFinite(parsed.sideBySideGap, 0, 60, DEFAULT_SETTINGS.sideBySideGap),
      sideBySideSplit: clampFinite(parsed.sideBySideSplit, 30, 70, DEFAULT_SETTINGS.sideBySideSplit),
      customWidthRatio: clampFinite(parsed.customWidthRatio, 1, 100, DEFAULT_SETTINGS.customWidthRatio),
      customHeightRatio: clampFinite(parsed.customHeightRatio, 1, 100, DEFAULT_SETTINGS.customHeightRatio),
      blurIntensity: clampFinite(parsed.blurIntensity, 0, 100, DEFAULT_SETTINGS.blurIntensity),
      bgDarkness: clampFinite(parsed.bgDarkness, 0, 100, DEFAULT_SETTINGS.bgDarkness),
      bgZoom: clampFinite(parsed.bgZoom, 1.0, 2.5, DEFAULT_SETTINGS.bgZoom),
      fgScale: clampFinite(parsed.fgScale, 10, 300, DEFAULT_SETTINGS.fgScale),
      fgOffsetX: clampFinite(parsed.fgOffsetX, -50, 50, DEFAULT_SETTINGS.fgOffsetX),
      fgOffsetY: clampFinite(parsed.fgOffsetY, -50, 50, DEFAULT_SETTINGS.fgOffsetY),
      fgBorderRadius: clampFinite(parsed.fgBorderRadius, 0, 80, DEFAULT_SETTINGS.fgBorderRadius),
      fgShadowBlur: clampFinite(parsed.fgShadowBlur, 0, 60, DEFAULT_SETTINGS.fgShadowBlur),
      fgShadowOpacity: clampFinite(parsed.fgShadowOpacity, 0, 100, DEFAULT_SETTINGS.fgShadowOpacity),
      fgBorderWidth: clampFinite(parsed.fgBorderWidth, 1, 20, DEFAULT_SETTINGS.fgBorderWidth),
      fgRotation,
      exportQuality: clampFinite(parsed.exportQuality, 0.6, 1.0, DEFAULT_SETTINGS.exportQuality),
    };
  } catch (e) {
    console.warn('Gagal membaca pengaturan dari localStorage:', e);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettingsToStorage(settings: EditorSettings): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Gagal menyimpan pengaturan ke localStorage:', e);
  }
}

export function clearStoredSettings(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(SETTINGS_STORAGE_KEY);
  } catch (e) {
    console.warn('Gagal menghapus pengaturan dari localStorage:', e);
  }
}

