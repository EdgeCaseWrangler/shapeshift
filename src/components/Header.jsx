/** The title banner. Display options sit inside it so they are easy to find first. */
export default function Header({ children }) {
  return (
    <header className="hero">
      <div className="hero-text">
        <h1>
          Shapeshift <span className="sparkle" aria-hidden="true">✦</span>
        </h1>
        <p className="tagline">
          Turn iPhone HEIC photos into JPG or PNG. It all happens in this browser tab, so your photos never leave your
          device.
        </p>
      </div>
      {children}
    </header>
  );
}
