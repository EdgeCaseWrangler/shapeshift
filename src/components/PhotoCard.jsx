import { formatBytes } from '../lib/format.js';

// Each status gets a word AND an icon, so it never relies on color alone.
const STATUS = {
  waiting: { icon: '⏳', text: 'Waiting' },
  working: { icon: '✨', text: 'Shapeshifting…' },
  done: { icon: '✓', text: 'Ready' },
  skipped: { icon: '↷', text: 'Skipped' },
  error: { icon: '!', text: 'Could not convert' },
};

export default function PhotoCard({ item, onDownload, onRemove, onCompare }) {
  const { file, status, result, error, used } = item;
  const s = STATUS[status];
  const ready = status === 'done';
  return (
    <li className={`card status-${status}`}>
      <div className="thumb">
        {ready ? (
          // alt names the file, because the picture itself is the user's own photo.
          <img src={result.urls.thumb} alt={`Preview of ${file.name}`} />
        ) : (
          <span className="thumb-empty" aria-hidden="true">{s.icon}</span>
        )}
      </div>
      <div className="card-body">
        <h3 className="card-name" title={file.name}>{file.name}</h3>
        <p className={`badge badge-${status}`}>
          <span aria-hidden="true">{s.icon}</span> {s.text}
        </p>
        {ready && (
          <p className="meta">
            {result.name} · {result.width}×{result.height} · {formatBytes(file.size)} → {formatBytes(result.blob.size)}
            {used.format === 'jpg' ? ` · quality ${used.quality}` : ''}
          </p>
        )}
        {error && <p className="meta meta-error">{error}</p>}
        <div className="card-actions">
          {ready && (
            <>
              {/* aria-label adds the file name, so a list of ten "Download" buttons is still clear. */}
              <button type="button" className="btn btn-soft" onClick={() => onDownload(item)} aria-label={`Download ${result.name}`}>
                Download
              </button>
              <button type="button" className="btn btn-quiet" onClick={() => onCompare(item.id)} aria-label={`Compare before and after for ${file.name}`}>
                Before and after
              </button>
            </>
          )}
          {status !== 'working' && (
            <button type="button" className="btn btn-quiet" onClick={() => onRemove(item.id)} aria-label={`Remove ${file.name}`}>
              Remove
            </button>
          )}
        </div>
      </div>
    </li>
  );
}
