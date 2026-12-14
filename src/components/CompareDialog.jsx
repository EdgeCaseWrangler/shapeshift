import { useEffect, useRef, useState } from 'react';
import { cropFromOutput } from '../lib/convert.js';

/**
 * Uses the native <dialog> with showModal(). The browser then traps focus
 * inside, closes on Escape, and hides the rest of the page from screen
 * readers. Building that by hand is where most custom modals go wrong.
 *
 * Both sides show the same square from the middle of the photo at 100%
 * zoom. Shrunk-down thumbnails would hide exactly the blur and blockiness
 * a low quality setting causes, so the compare would lie.
 */
export default function CompareDialog({ item, onClose }) {
  const ref = useRef(null);
  const [urls, setUrls] = useState(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (item && !d.open) d.showModal();
    if (!item && d.open) d.close();
  }, [item]);

  useEffect(() => {
    if (!item?.result) return undefined;
    let cancelled = false;
    let made = [];
    (async () => {
      const after = await cropFromOutput(item.result.blob, item.result.crop);
      if (cancelled) return;
      made = [URL.createObjectURL(item.result.beforeCrop), URL.createObjectURL(after)];
      setUrls({ before: made[0], after: made[1] });
    })().catch(() => setUrls({ failed: true }));
    return () => {
      cancelled = true;
      made.forEach((u) => URL.revokeObjectURL(u));
      setUrls(null);
    };
  }, [item]);

  const used = item?.used;
  return (
    <dialog ref={ref} className="compare" aria-labelledby="compare-title" onClose={onClose}>
      {item && (
        <>
          <h2 id="compare-title">Before and after</h2>
          <p className="hint">
            The middle of {item.file.name} at full size. Before is the original pixels. After is your{' '}
            {used.format === 'jpg' ? `JPG at quality ${used.quality}` : 'PNG'}.
          </p>
          {urls?.failed && <p className="meta-error">The preview could not be made, but your converted photo is fine.</p>}
          {urls && !urls.failed && (
            <div className="compare-grid">
              <figure>
                <img src={urls.before} alt="Before: original pixels from the middle of the photo" />
                <figcaption>Before</figcaption>
              </figure>
              <figure>
                <img src={urls.after} alt="After: the same spot in the converted photo" />
                <figcaption>After</figcaption>
              </figure>
            </div>
          )}
          {!urls && <p className="hint">Making the preview…</p>}
          <form method="dialog">
            <button className="btn btn-primary" autoFocus>
              Close
            </button>
          </form>
        </>
      )}
    </dialog>
  );
}
