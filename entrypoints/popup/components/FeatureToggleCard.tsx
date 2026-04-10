import type { CaliperState } from '@/lib/types';

interface Props {
  label: string;
  description: string;
  shortcut: string;
  accentColor: string;
  active: boolean;
  onToggle: () => void;
}

export function FeatureToggleCard({ label, description, shortcut, accentColor, active, onToggle }: Props) {
  return (
    <button
      onClick={onToggle}
      className="feature-card"
      style={{
        borderLeftColor: active ? accentColor : 'transparent',
        background: active ? `${accentColor}0A` : undefined,
      }}
    >
      <div className="feature-card-header">
        <span className="feature-dot" style={{ background: active ? accentColor : '#333' }} />
        <span className="feature-label">{label}</span>
      </div>
      <div className="feature-desc">{description}</div>
      <div className="feature-shortcut">{shortcut}</div>
    </button>
  );
}
