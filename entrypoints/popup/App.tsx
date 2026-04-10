import { useEffect, useState, useCallback } from 'react';
import type { CaliperState, CaliperMessage } from '@/lib/types';
import { DEFAULT_GRID, DEFAULT_BASELINE, DEFAULT_GUIDE_COLOR, COLORS } from '@/lib/constants';
import { sendToActiveTab } from '@/lib/messages';
import { FeatureToggleCard } from './components/FeatureToggleCard';
import { GridControls } from './components/GridControls';
import { BaselineControls } from './components/BaselineControls';
import { GuideControls } from './components/GuideControls';
import { ShortcutHints } from './components/ShortcutHints';
import './App.css';

const defaultState: CaliperState = {
  gridVisible: false,
  baselineVisible: false,
  guidesActive: false,
  measureActive: false,
  rulersVisible: false,
  gridColumns: DEFAULT_GRID.columns,
  gridMaxWidth: DEFAULT_GRID.maxWidth,
  gridGutter: DEFAULT_GRID.gutter,
  gridMargin: DEFAULT_GRID.margin,
  gridOpacity: DEFAULT_GRID.opacity,
  gridColor: DEFAULT_GRID.color,
  baselineSize: DEFAULT_BASELINE.size,
  guideColor: DEFAULT_GUIDE_COLOR,
  guideCount: 0,
};

function App() {
  const [state, setState] = useState<CaliperState>(defaultState);
  const [expandGrid, setExpandGrid] = useState(false);
  const [expandBaseline, setExpandBaseline] = useState(false);
  const [expandGuides, setExpandGuides] = useState(false);

  useEffect(() => {
    sendToActiveTab({ action: 'get-state' }).then((res) => {
      if (res) setState(res);
    });
  }, []);

  const send = useCallback(async (msg: CaliperMessage) => {
    const res = await sendToActiveTab(msg);
    if (res) setState(res);
  }, []);

  return (
    <div className="caliper-popup">
      {/* Header */}
      <header className="popup-header">
        <div className="logo">
          <span className="logo-accent">C</span>ALIPER
        </div>
        <span className="version-badge">v1.0.0</span>
      </header>

      {/* Feature toggles */}
      <div className="feature-grid">
        <FeatureToggleCard
          label="Grid"
          description="Column grid overlay"
          shortcut="Alt+G"
          accentColor={COLORS.accentPink}
          active={state.gridVisible}
          onToggle={() => send({ action: 'toggle-grid' })}
        />
        <FeatureToggleCard
          label="Guides"
          description="Place & measure guides"
          shortcut="Alt+H"
          accentColor={COLORS.accentCyan}
          active={state.guidesActive}
          onToggle={() => send({ action: 'toggle-guides' })}
        />
        <FeatureToggleCard
          label="Measure"
          description="Inspect element dimensions"
          shortcut="Alt+M"
          accentColor={COLORS.accentYellow}
          active={state.measureActive}
          onToggle={() => send({ action: 'toggle-measure' })}
        />
        <FeatureToggleCard
          label="Rulers"
          description="Pixel rulers on edges"
          shortcut=""
          accentColor={COLORS.accentGreen}
          active={state.rulersVisible}
          onToggle={() => send({ action: 'toggle-rulers' })}
        />
      </div>

      {/* Collapsible sections */}
      <div className="sections">
        <button className="section-toggle" onClick={() => setExpandGrid(!expandGrid)}>
          <span>{expandGrid ? '▾' : '▸'} Grid Settings</span>
        </button>
        {expandGrid && <GridControls state={state} send={send} />}

        <button className="section-toggle" onClick={() => setExpandBaseline(!expandBaseline)}>
          <span>{expandBaseline ? '▾' : '▸'} Baseline Settings</span>
        </button>
        {expandBaseline && <BaselineControls state={state} send={send} />}

        <button className="section-toggle" onClick={() => setExpandGuides(!expandGuides)}>
          <span>{expandGuides ? '▾' : '▸'} Guides</span>
        </button>
        {expandGuides && <GuideControls state={state} send={send} />}

        <ShortcutHints />
      </div>
    </div>
  );
}

export default App;
