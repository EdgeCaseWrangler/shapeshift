import { useEffect, useState } from 'react';

const OPTIONS = [
  { key: 'calm', label: 'Calm', hint: 'Softer colors and the easiest-to-read font' },
  { key: 'cbs', label: 'Color-blind safe', hint: 'Colors that stay distinct for every kind of color vision' },
  { key: 'hc', label: 'High contrast', hint: 'Black on white with strong outlines' },
  { key: 'big', label: 'Large text', hint: 'Bigger text and more space between lines' },
];

const STORE = 'shapeshift-display';

// localStorage can throw (private windows, strict frames), so every access
// is wrapped. If it fails, your choices still work, they just aren't remembered.
function load() {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || {};
  } catch {
    return {};
  }
}

export function useDisplayOptions(initial) {
  const [on, setOn] = useState(() => initial ?? load());
  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(on));
    } catch {
      /* not remembered, still works */
    }
  }, [on]);
  const toggle = (key) => setOn((o) => ({ ...o, [key]: !o[key] }));
  const className = OPTIONS.filter((o) => on[o.key]).map((o) => o.key).join(' ');
  return { on, toggle, className };
}

/**
 * Toggle buttons use aria-pressed, so a screen reader says
 * "Calm, toggle button, pressed" instead of just "Calm, button".
 * Each also shows a check mark, because color alone must never be the only sign.
 */
export default function DisplayOptions({ on, toggle }) {
  return (
    <div className="display-options" role="group" aria-labelledby="display-label">
      <p id="display-label" className="display-label">Display</p>
      <div className="chips">
        {OPTIONS.map((o) => (
          <button
            key={o.key}
            type="button"
            className="chip"
            aria-pressed={!!on[o.key]}
            title={o.hint}
            onClick={() => toggle(o.key)}
          >
            <span className="chip-mark" aria-hidden="true">{on[o.key] ? '✓' : '+'}</span>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
