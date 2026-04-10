import type { CaliperState, CaliperMessage } from '@/lib/types';

interface Props {
  state: CaliperState;
  send: (msg: CaliperMessage) => void;
}

export function BaselineControls({ state, send }: Props) {
  return (
    <div className="control-section">
      <div className="section-title">Baseline Settings</div>

      <button
        className={`toggle-btn ${state.baselineVisible ? 'toggle-btn-active' : ''}`}
        onClick={() => send({ action: 'toggle-baseline' })}
      >
        {state.baselineVisible ? 'Disable baseline' : 'Enable baseline'}
      </button>

      <div className="control-row">
        <label>Size (px)</label>
        <input
          type="number"
          min={1}
          value={state.baselineSize}
          onChange={(e) => send({ action: 'update-baseline', size: Number(e.target.value) })}
        />
      </div>

      <div className="preset-row">
        <button className="preset-btn" onClick={() => send({ action: 'apply-preset', preset: '4pt' })}>
          4pt
        </button>
        <button className="preset-btn" onClick={() => send({ action: 'apply-preset', preset: '8pt' })}>
          8pt
        </button>
      </div>
    </div>
  );
}
