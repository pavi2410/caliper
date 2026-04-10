import type { CaliperState, CaliperMessage } from '@/lib/types';
import { GRID_PRESETS } from '@/lib/constants';

interface Props {
  state: CaliperState;
  send: (msg: CaliperMessage) => void;
}

export function GridControls({ state, send }: Props) {
  return (
    <div className="control-section">
      <div className="section-title">Grid Settings</div>

      <div className="control-row">
        <label>Columns</label>
        <input
          type="number"
          min={1}
          max={24}
          value={state.gridColumns}
          onChange={(e) => send({ action: 'update-grid', columns: Number(e.target.value) })}
        />
      </div>

      <div className="control-row">
        <label>Max Width</label>
        <input
          type="number"
          min={0}
          value={state.gridMaxWidth}
          onChange={(e) => send({ action: 'update-grid', maxWidth: Number(e.target.value) })}
        />
      </div>

      <div className="control-row">
        <label>Gutter</label>
        <input
          type="number"
          min={0}
          value={state.gridGutter}
          onChange={(e) => send({ action: 'update-grid', gutter: Number(e.target.value) })}
        />
      </div>

      <div className="control-row">
        <label>Margin</label>
        <input
          type="number"
          min={0}
          value={state.gridMargin}
          onChange={(e) => send({ action: 'update-grid', margin: Number(e.target.value) })}
        />
      </div>

      <div className="control-row">
        <label>Opacity</label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={state.gridOpacity}
          onChange={(e) => send({ action: 'update-grid', opacity: Number(e.target.value) })}
        />
        <span className="range-value">{state.gridOpacity.toFixed(2)}</span>
      </div>

      <div className="control-row">
        <label>Color</label>
        <input
          type="color"
          value={state.gridColor}
          onChange={(e) => send({ action: 'update-grid', color: e.target.value })}
        />
      </div>

      <PresetButtons send={send} />
    </div>
  );
}

function PresetButtons({ send }: { send: (msg: CaliperMessage) => void }) {
  const presets = ['bootstrap', 'material', 'tailwind', 'fluid'] as const;
  return (
    <div className="preset-row">
      {presets.map((p) => (
        <button key={p} className="preset-btn" onClick={() => send({ action: 'apply-preset', preset: p })}>
          {p.charAt(0).toUpperCase() + p.slice(1)}
        </button>
      ))}
    </div>
  );
}
