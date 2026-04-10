import type { CaliperState, CaliperMessage } from '@/lib/types';

interface Props {
  state: CaliperState;
  send: (msg: CaliperMessage) => void;
}

export function GuideControls({ state, send }: Props) {
  return (
    <div className="control-section">
      <div className="section-title">Guides</div>

      <div className="control-row">
        <label>Color</label>
        <input
          type="color"
          value={state.guideColor}
          onChange={(e) => send({ action: 'update-guide-color', color: e.target.value })}
        />
      </div>

      <div className="control-row">
        <label>Count</label>
        <span className="info-value">{state.guideCount}</span>
      </div>

      <button
        className="danger-btn"
        onClick={() => send({ action: 'clear-guides' })}
      >
        Clear All Guides
      </button>
    </div>
  );
}
