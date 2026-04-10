const shortcuts = [
  { keys: 'Alt+G', desc: 'Toggle grid' },
  { keys: 'Alt+H', desc: 'Toggle guides' },
  { keys: 'Alt+M', desc: 'Toggle measure' },
  { keys: 'C', desc: 'Cursor coords' },
  { keys: 'Esc', desc: 'Dismiss mode' },
];

export function ShortcutHints() {
  return (
    <div className="control-section">
      <div className="section-title">Keyboard Shortcuts</div>
      <div className="shortcut-list">
        {shortcuts.map((s) => (
          <div key={s.keys} className="shortcut-row">
            <kbd>{s.keys}</kbd>
            <span>{s.desc}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
