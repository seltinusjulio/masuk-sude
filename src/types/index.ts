export type AspectRatioId =
  | '1:1'
  | '4:5'
  | '9:16'
  | '16:9'
  | '3:4'
  | '4:3'
  | '2:3'
  | '3:2'
  | '21:9'
  | 'custom';

export interface AspectRatioOption {
  id: AspectRatioId;
  label: string;
  sublabel: string;
  widthRatio: number;
  heightRatio: number;
  category: 'Populer' | 'Sosial Media' | 'Fotografi' | 'Layar';
  iconType: 'square' | 'portrait' | 'story' | 'landscape' | 'wide' | 'custom';
}

export type BackgroundMode =
  | 'blur'
  | 'transparent'
  | 'white'
  | 'black'
  | 'customColor'
  | 'gradient';

export type FitMode = 'fit' | 'cover';

export type LayoutMode = 'single' | 'sideBySide';

export type SideBySideDirection = 'horizontal' | 'vertical';

export type ExportFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export type ResolutionPreset = 'original' | '1080p' | '2k' | '4k' | 'custom';

export interface EditorSettings {
  layoutMode: LayoutMode;
  sideBySideDirection: SideBySideDirection;
  sideBySideGap: number; // 0 to 60 (scaled to canvas minDim)
  sideBySideSplit: number; // 30 to 70 (% allocated to first photo)

  aspectRatioId: AspectRatioId;
  customWidthRatio: number;
  customHeightRatio: number;
  
  // Background
  bgMode: BackgroundMode;
  blurIntensity: number; // 0 to 100 px
  bgDarkness: number;    // 0 to 100 % (dim overlay)
  bgZoom: number;        // 1.0 to 2.5
  bgSolidColor: string;  // hex or rgb
  bgGradientColor1: string;
  bgGradientColor2: string;

  // Foreground
  fgFitMode: FitMode;
  fgScale: number;        // 20% to 300% (bisa lebih dari 100% / 110% untuk zoom besar)
  fgOffsetX: number;      // -50% to +50%
  fgOffsetY: number;      // -50% to +50%
  fgBorderRadius: number; // 0 to 80 px (scaled to canvas size)
  fgShadow: boolean;
  fgShadowBlur: number;   // 0 to 60
  fgShadowOpacity: number;// 0 to 100
  fgBorder: boolean;
  fgBorderWidth: number;  // 1 to 20 px
  fgBorderColor: string;
  fgRotation: number;     // 0, 90, 180, 270
  fgFlipH: boolean;
  fgFlipV: boolean;

  // Export
  exportResolution: ResolutionPreset;
  customExportWidth: number;
  customExportHeight: number;
  exportFormat: ExportFormat;
  exportQuality: number; // 0.6 to 1.0
}

export interface ImageItem {
  id: string;
  file: File;
  name: string;
  size: number;
  previewUrl: string;
  element: HTMLImageElement;
  naturalWidth: number;
  naturalHeight: number;
  customSettings?: Partial<EditorSettings>;
}

export interface ExportProgress {
  total: number;
  current: number;
  currentName: string;
  isProcessing: boolean;
}
