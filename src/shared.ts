export type PresetId = "sharp" | "balanced" | "tiny";

export type Preset = {
  id: PresetId;
  label: string;
  quality: number;
  description: string;
};

export const PRESETS: Preset[] = [
  {
    id: "sharp",
    label: "Sharp",
    quality: 0.9,
    description: "High quality",
  },
  {
    id: "balanced",
    label: "Balanced",
    quality: 0.75,
    description: "Recommended",
  },
  {
    id: "tiny",
    label: "Tiny",
    quality: 0.55,
    description: "Smallest files",
  },
];

export const DEFAULT_PRESET: PresetId = "balanced";
export const MAX_FILES = 50;
export const DISPLAY_WIDTH = 375;
export const GRID_COLUMNS = 25;
export const GRID_GAP = 80;
export const SECTION_PADDING = 100;
export const SECTION_GAP = 200;
export const SECONDS_SAVED_PER_IMAGE = 20;

export type GlobalStats = {
  totalImagesProcessed: number;
  totalUsers: number;
  totalBatchesProcessed: number;
  totalTimeSavedSeconds: number;
};

export type AnalyticsEvent =
  | { event: "install_registered" }
  | { event: "batch_processed"; imageCount: number };

export type CompressedImagePayload = {
  name: string;
  width: number;
  height: number;
  originalBytes: number;
  compressedBytes: number;
  bytes: Uint8Array;
};

export type UiToMainMessage =
  | { type: "ui-ready" }
  | { type: "save-preset"; preset: PresetId }
  | {
      type: "place-images";
      preset: PresetId;
      images: CompressedImagePayload[];
      originalBytes: number;
      compressedBytes: number;
    };

export type MainToUiMessage =
  | {
      type: "preferences";
      preset: PresetId;
      stats: GlobalStats;
    }
  | {
      type: "placement-complete";
      imageCount: number;
      originalBytes: number;
      compressedBytes: number;
      stats: GlobalStats;
    }
  | { type: "placement-error"; message: string };
