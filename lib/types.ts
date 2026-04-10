export interface Guide {
  id: number;
  type: 'h' | 'v';
  position: number;
  name: string;
}

export interface GridConfig {
  columns: number;
  maxWidth: number;
  gutter: number;
  margin: number;
  opacity: number;
  color: string;
}

export interface BaselineConfig {
  size: number;
}

export type CaliperMessage =
  | { action: 'toggle-grid'; value?: boolean }
  | { action: 'toggle-baseline'; value?: boolean }
  | { action: 'toggle-guides'; value?: boolean }
  | { action: 'toggle-measure'; value?: boolean }
  | { action: 'toggle-rulers'; value?: boolean }
  | {
      action: 'update-grid';
      columns?: number;
      maxWidth?: number;
      gutter?: number;
      margin?: number;
      opacity?: number;
      color?: string;
    }
  | { action: 'update-baseline'; size?: number }
  | { action: 'update-guide-color'; color?: string }
  | { action: 'clear-guides' }
  | {
      action: 'apply-preset';
      preset: 'bootstrap' | 'material' | 'tailwind' | '8pt' | '4pt' | 'fluid';
    }
  | { action: 'get-state' };

export interface CaliperState {
  gridVisible: boolean;
  baselineVisible: boolean;
  guidesActive: boolean;
  measureActive: boolean;
  rulersVisible: boolean;
  gridColumns: number;
  gridMaxWidth: number;
  gridGutter: number;
  gridMargin: number;
  gridOpacity: number;
  gridColor: string;
  baselineSize: number;
  guideColor: string;
  guideCount: number;
}
