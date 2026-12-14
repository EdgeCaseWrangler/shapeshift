import PhotoCard from './PhotoCard.jsx';

export default function PhotoList({ items, onDownload, onRemove, onCompare }) {
  if (!items.length) {
    return <p className="empty">No photos yet. Pick some in step 1 and they'll appear here.</p>;
  }
  const done = items.filter((i) => i.status === 'done').length;
  return (
    <>
      <p className="progress-text">
        {done} of {items.length} ready
      </p>
      {/* A native <progress> is announced properly; a styled div bar is not. */}
      <progress className="progress" max={items.length} value={done} aria-label="Photos converted" />
      <ul className="cards">
        {items.map((it) => (
          <PhotoCard key={it.id} item={it} onDownload={onDownload} onRemove={onRemove} onCompare={onCompare} />
        ))}
      </ul>
    </>
  );
}
