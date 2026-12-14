// zip.js: bundle every finished photo into one zip.
//
// We use STORE (no compression) on purpose. JPG and PNG are already
// compressed, so zipping them again takes a long time and saves almost
// nothing. STORE makes "Download all" feel instant.
import JSZip from 'jszip';

/** Two photos both named IMG_0001.jpg would overwrite each other in a zip. */
export function uniqueNames(names) {
  const seen = new Map();
  return names.map((n) => {
    const key = n.toLowerCase();
    const count = seen.get(key) || 0;
    seen.set(key, count + 1);
    if (count === 0) return n;
    const dot = n.lastIndexOf('.');
    return dot > 0 ? `${n.slice(0, dot)} (${count + 1})${n.slice(dot)}` : `${n} (${count + 1})`;
  });
}

/** @param {{name: string, blob: Blob}[]} files */
export async function makeZip(files) {
  const zip = new JSZip();
  const names = uniqueNames(files.map((f) => f.name));
  files.forEach((f, i) => zip.file(names[i], f.blob, { binary: true }));
  return zip.generateAsync({ type: 'blob', compression: 'STORE' });
}
