import type { GridConfig, BaselineConfig } from './types';

export const DEFAULT_GRID: GridConfig = {
  columns: 12,
  maxWidth: 1200,
  gutter: 20,
  margin: 0,
  opacity: 0.18,
  color: '#FF3E6C',
};

export const DEFAULT_BASELINE: BaselineConfig = {
  size: 8,
};

export const DEFAULT_GUIDE_COLOR = '#00BFFF';

export const GRID_PRESETS: Record<string, Partial<GridConfig>> = {
  bootstrap: { columns: 12, maxWidth: 1140, gutter: 30, margin: 15 },
  material: { columns: 12, maxWidth: 1280, gutter: 24, margin: 24 },
  tailwind: { columns: 12, maxWidth: 1280, gutter: 16, margin: 16 },
  fluid: { columns: 12, maxWidth: 0, gutter: 16, margin: 24 },
};

export const BASELINE_PRESETS: Record<string, number> = {
  '4pt': 4,
  '8pt': 8,
};

export const COLORS = {
  accentPink: '#FF3E6C',
  accentCyan: '#00BFFF',
  accentYellow: '#FFD600',
  accentGreen: '#34D399',
  background: '#0D0D12',
  surface: '#14141C',
  surfaceRaised: '#1A1A26',
  border: 'rgba(255, 255, 255, 0.06)',
  textPrimary: '#E8E8EC',
  textSecondary: '#888888',
} as const;

export const BREAKPOINTS: [string, number][] = [
  ['2xl', 1536],
  ['xl', 1280],
  ['lg', 1024],
  ['md', 768],
  ['sm', 640],
  ['xs', 0],
];

export const Z_BASE = 2147483600;
