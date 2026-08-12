export type InputMode = 'webcam' | 'file';

export type CardFormat = 'pfp' | 'idcard';

export type ThemeMode = 'light' | 'dark';

export type ImageFilterStyle = 'normal' | 'grayscale' | 'contrast' | 'warm';

export interface ImageTransform {
  zoom: number;
  offsetX: number;
  offsetY: number;
  filter?: ImageFilterStyle;
}

export interface BuilderMetadata {
  name: string;
  role: string;
  handle: string;
}

export interface RenderOptions {
  format: CardFormat;
  image: HTMLImageElement | HTMLVideoElement | null;
  transform: ImageTransform;
  metadata: BuilderMetadata;
  highResScale?: number;
  qrCanvas?: HTMLCanvasElement | null;
  showOverlay?: boolean;
  theme?: ThemeMode;
}
