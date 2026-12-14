import { useRef, useState } from 'react';

/**
 * Drag and drop is nice with a mouse, but impossible with a keyboard or a
 * screen reader. So the drop area also holds a real <button> that opens
 * the file picker. Both paths end in the same onFiles call.
 */
export default function DropZone({ onFiles }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);

  const onDrop = (e) => {
    e.preventDefault();
    setOver(false);
    if (e.dataTransfer?.files?.length) onFiles(e.dataTransfer.files);
  };

  return (
    <div
      className={`drop ${over ? 'is-over' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
    >
      <p className="drop-title">
        <span aria-hidden="true">🦄</span> Drop HEIC photos here
      </p>
      <p className="drop-or">or</p>
      <button type="button" className="btn btn-primary" onClick={() => input.current?.click()}>
        Choose photos
      </button>
      <p className="hint">You can pick as many as you like. .heic and .heif files work.</p>
      <input
        ref={input}
        type="file"
        multiple
        accept=".heic,.heif,image/heic,image/heif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          onFiles(e.target.files);
          // Reset, so choosing the same photo again still fires onChange.
          e.target.value = '';
        }}
      />
    </div>
  );
}
