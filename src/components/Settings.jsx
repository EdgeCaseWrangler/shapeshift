import { FORMATS } from '../lib/convert.js';

/**
 * Format is a real radio group inside a fieldset: arrow keys move between
 * JPG and PNG, and the legend is read out as the question.
 * The slider is a native <input type="range">, which every screen reader
 * already understands. Custom sliders built from divs usually aren't.
 */
export default function Settings({ value, onChange }) {
  const { format, quality } = value;
  const isPng = format === 'png';
  return (
    <div className="settings">
      <fieldset className="formats">
        <legend>Turn them into</legend>
        {Object.entries(FORMATS).map(([key, f]) => (
          <label key={key} className={`format ${format === key ? 'is-on' : ''}`}>
            <input
              type="radio"
              name="format"
              value={key}
              checked={format === key}
              onChange={() => onChange({ ...value, format: key })}
            />
            <span className="format-name">{f.label}</span>
            <span className="format-note">{key === 'jpg' ? 'Small files, opens everywhere' : 'Exact pixels, bigger files'}</span>
          </label>
        ))}
      </fieldset>

      <div className={`quality ${isPng ? 'is-off' : ''}`}>
        <label htmlFor="quality">
          JPG quality <output htmlFor="quality" className="quality-num">{quality}</output>
        </label>
        <input
          id="quality"
          type="range"
          min="40"
          max="100"
          step="1"
          value={quality}
          disabled={isPng}
          aria-describedby="quality-help"
          onChange={(e) => onChange({ ...value, quality: Number(e.target.value) })}
        />
        <p id="quality-help" className="hint">
          {isPng
            ? 'PNG keeps every pixel exactly, so it has no quality setting.'
            : '90 looks the same as the original for most photos. Lower numbers make smaller files.'}
        </p>
      </div>

      <p className="privacy-note">
        <span aria-hidden="true">🔒</span> Every detail is removed: location, date, and camera info.
      </p>
    </div>
  );
}
