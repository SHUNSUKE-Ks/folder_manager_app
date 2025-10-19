import React from 'react';

export default function ShortcutHint({ mapping }) {
  return (
    <div className="shortcut-hint">
      {Object.entries(mapping).map(([k, v]) => (
        <span key={k} className="hint-item"><strong>{k}</strong>：{v}</span>
      ))}
    </div>
  );
}