// Soft animated orange blobs + floating SQL keywords behind every page
const words = ['SELECT', 'JOIN', 'WHERE', 'GROUP BY', 'INSERT', 'CREATE', 'ORDER BY', 'UNION', 'HAVING', 'WITH'];

export default function BackgroundBlobs() {
  return (
    <div className="bg-layer" aria-hidden="true">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      <div className="grid-overlay" />
      {words.map((w, i) => (
        <span
          key={w}
          className="float-word"
          style={{
            left: `${(i * 37) % 95}%`,
            animationDelay: `${i * 2.2}s`,
            animationDuration: `${18 + (i % 4) * 4}s`,
          }}
        >
          {w}
        </span>
      ))}
    </div>
  );
}
