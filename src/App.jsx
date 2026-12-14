import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import DisplayOptions, { useDisplayOptions } from './components/DisplayOptions.jsx';
import DropZone from './components/DropZone.jsx';
import Settings from './components/Settings.jsx';
import PhotoList from './components/PhotoList.jsx';
import CompareDialog from './components/CompareDialog.jsx';
import Footer from './components/Footer.jsx';
import { convertFile, FORMATS, looksLikeHeic } from './lib/convert.js';
import { saveFile } from './lib/saveFile.js';
import { makeZip } from './lib/zip.js';

let nextId = 1;

// One reducer holds the whole list, so every change goes through one place.
// That makes "what state can a photo be in?" easy to answer: waiting,
// working, done, skipped or error. Nothing else.
function reducer(items, action) {
  switch (action.type) {
    case 'add':
      return [...items, ...action.files.map((file) => ({ id: nextId++, file, status: 'waiting' }))];
    case 'start':
      return items.map((it) => (it.id === action.id ? { ...it, status: 'working' } : it));
    case 'done':
      return items.map((it) => (it.id === action.id ? { ...it, status: 'done', result: action.result, used: action.used } : it));
    case 'fail':
      return items.map((it) =>
        it.id === action.id ? { ...it, status: action.skipped ? 'skipped' : 'error', error: action.message } : it,
      );
    case 'remove':
      return items.filter((it) => it.id !== action.id);
    case 'requeue':
      return items.map((it) => (it.status === 'done' || it.status === 'error' ? { ...it, status: 'waiting', result: undefined, error: undefined } : it));
    case 'clear':
      return [];
    default:
      return items;
  }
}

export default function App() {
  const [items, dispatch] = useReducer(reducer, []);
  const [settings, setSettings] = useState({ format: 'jpg', quality: 90 });
  const [message, setMessage] = useState('');
  const [busyZip, setBusyZip] = useState(false);
  const [compareId, setCompareId] = useState(null);
  const display = useDisplayOptions();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Screen readers hear changes through one polite live region. We clear it
  // first so the same sentence twice in a row is still read out.
  const announce = useCallback((text) => {
    setMessage('');
    requestAnimationFrame(() => setMessage(text));
  }, []);

  // Object URLs (blob:...) hold memory until revoked. We revoke a photo's
  // URLs when it leaves the list (removeItem, clearAll, redoAll) and when the
  // page closes, or memory slowly fills up as you work. The ref lets the
  // close-time cleanup see the latest list instead of the empty first one.
  const itemsRef = useRef(items);
  itemsRef.current = items;
  useEffect(() => () => itemsRef.current.forEach((it) => freeUrls(it)), []);

  function freeUrls(it) {
    if (it?.result?.urls) Object.values(it.result.urls).forEach((u) => URL.revokeObjectURL(u));
  }

  // The queue: convert one photo at a time. Doing all 40 at once would decode
  // 40 big photos into memory together and can crash a phone browser.
  const working = items.some((it) => it.status === 'working');
  // activeRef guards against starting the same photo twice: React's
  // development mode runs effects twice on purpose to catch exactly that bug.
  const activeRef = useRef(null);
  useEffect(() => {
    if (working || activeRef.current) return;
    const next = items.find((it) => it.status === 'waiting');
    if (!next) return;
    activeRef.current = next.id;
    const used = { ...settingsRef.current };
    dispatch({ type: 'start', id: next.id });
    convertFile(next.file, used)
      .then((r) => {
        activeRef.current = null;
        const urls = { out: URL.createObjectURL(r.blob), thumb: URL.createObjectURL(r.thumb) };
        dispatch({ type: 'done', id: next.id, used, result: { ...r, urls } });
        const left = items.filter((it) => it.status === 'waiting').length - 1;
        announce(`${r.name} is ready.${left > 0 ? ` ${left} to go.` : ' All done.'}`);
      })
      .catch((e) => {
        activeRef.current = null;
        const skipped = e?.code === 'not-heic';
        const msg = skipped ? e.message : 'I could not read this photo. It may be damaged or use a HEIC feature the decoder does not support.';
        dispatch({ type: 'fail', id: next.id, skipped, message: msg });
        announce(`${next.file.name}: ${msg}`);
      });
  }, [items, working, announce]);

  const addFiles = (fileList) => {
    const files = Array.from(fileList);
    if (!files.length) return;
    // Light filter by name first; convertFile double-checks the real bytes.
    const heic = files.filter(looksLikeHeic);
    const other = files.length - heic.length;
    // Files with an odd name still go in the list, so you can see why they were skipped.
    dispatch({ type: 'add', files });
    announce(
      `Added ${files.length} file${files.length === 1 ? '' : 's'}.` +
        (other ? ` ${other} ${other === 1 ? 'does' : 'do'} not look like HEIC and may be skipped.` : ' Converting now.'),
    );
  };

  const removeItem = (id) => {
    const it = items.find((x) => x.id === id);
    freeUrls(it);
    dispatch({ type: 'remove', id });
    announce(`Removed ${it?.file.name ?? 'photo'}.`);
  };

  const clearAll = () => {
    items.forEach(freeUrls);
    dispatch({ type: 'clear' });
    announce('Cleared the list.');
  };

  const done = items.filter((it) => it.status === 'done');
  const stale = done.filter((it) => it.used.format !== settings.format || (settings.format === 'jpg' && it.used.quality !== settings.quality));

  const redoAll = () => {
    items.forEach(freeUrls);
    dispatch({ type: 'requeue' });
    announce(`Converting again as ${FORMATS[settings.format].label}${settings.format === 'jpg' ? ` at quality ${settings.quality}` : ''}.`);
  };

  const downloadOne = async (it) => {
    const res = await saveFile(it.result.blob, it.result.name);
    announce(res.ok ? `Saving ${it.result.name}.` : res.message);
  };

  const downloadZip = async () => {
    setBusyZip(true);
    announce(`Making a zip of ${done.length} photo${done.length === 1 ? '' : 's'}.`);
    try {
      const zip = await makeZip(done.map((it) => it.result));
      const res = await saveFile(zip, 'shapeshift-photos.zip');
      announce(res.ok ? 'Saving shapeshift-photos.zip.' : res.message);
    } catch {
      announce('The zip could not be made. Try downloading the photos one by one.');
    } finally {
      setBusyZip(false);
    }
  };

  const compareItem = items.find((it) => it.id === compareId);

  return (
    <div className={`app ${display.className}`}>
      <a className="skip-link" href="#photos">Skip to your photos</a>
      <Header>
        <DisplayOptions {...display} />
      </Header>

      <main id="main">
        <section className="panel" aria-labelledby="step-1">
          <h2 id="step-1"><span className="step" aria-hidden="true">1</span> Pick your photos</h2>
          <DropZone onFiles={addFiles} />
        </section>

        <section className="panel" aria-labelledby="step-2">
          <h2 id="step-2"><span className="step" aria-hidden="true">2</span> Choose the shape</h2>
          <Settings value={settings} onChange={setSettings} />
          {stale.length > 0 && (
            <p className="callout">
              {stale.length} photo{stale.length === 1 ? ' was' : 's were'} made with different settings.{' '}
              <button type="button" className="btn btn-soft" onClick={redoAll}>
                Redo with these settings
              </button>
            </p>
          )}
        </section>

        <section className="panel" id="photos" tabIndex={-1} aria-labelledby="step-3">
          <div className="panel-head">
            <h2 id="step-3"><span className="step" aria-hidden="true">3</span> Your photos</h2>
            <div className="actions">
              <button type="button" className="btn btn-primary" onClick={downloadZip} disabled={!done.length || busyZip}>
                {busyZip ? 'Zipping…' : `Download all as zip${done.length ? ` (${done.length})` : ''}`}
              </button>
              <button type="button" className="btn btn-quiet" onClick={clearAll} disabled={!items.length || working}>
                Clear list
              </button>
            </div>
          </div>
          <PhotoList items={items} onDownload={downloadOne} onRemove={removeItem} onCompare={setCompareId} />
        </section>
      </main>

      <Footer />

      <CompareDialog item={compareItem} onClose={() => setCompareId(null)} />

      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {message}
      </div>
    </div>
  );
}
