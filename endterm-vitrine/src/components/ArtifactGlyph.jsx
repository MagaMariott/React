// A small drawn silhouette per category. The catalogue has no photographs,
// so the glyph is what makes a card recognisable at a glance.
const shapes = {
  Ceramics: (
    <path d="M24 10h16v4h-3v6c7 3 11 9 11 16 0 9-6 16-12 18H28c-6-2-12-9-12-18 0-7 4-13 11-16v-6h-3z" />
  ),
  Textiles: (
    <>
      <path d="M14 12h36v34H14z" />
      <path d="M17 46v8M23 46v8M29 46v8M35 46v8M41 46v8M47 46v8" stroke="currentColor" strokeWidth="2.5" fill="none" />
    </>
  ),
  Metalwork: (
    <>
      <path d="M12 24h40c0 13-8 22-20 22S12 37 12 24z" />
      <path d="M10 20h44v4H10zM22 44l-4 10h4l4-8zM42 44l4 10h-4l-4-8z" />
    </>
  ),
  Manuscripts: (
    <>
      <path d="M16 8h24l8 8v40H16z" />
      <path d="M22 24h20M22 31h20M22 38h20M22 45h13" stroke="var(--glyph-bg)" strokeWidth="2.5" fill="none" />
    </>
  ),
  "Arms and armour": (
    <path d="M30 6h4l1 30h9v5H35v9h4v6H25v-6h4v-9H20v-5h9z" />
  ),
  Jewellery: (
    <>
      <path d="M32 22a17 17 0 1 0 0 34 17 17 0 0 0 0-34zm0 7a10 10 0 1 1 0 20 10 10 0 0 1 0-20z" />
      <path d="M32 6l8 8-8 9-8-9z" />
    </>
  ),
  Instruments: (
    <>
      <path d="M30 6h4v26h-4z" />
      <ellipse cx="32" cy="42" rx="14" ry="16" />
      <path d="M25 8h14v4H25z" />
    </>
  ),
  Sculpture: (
    <>
      <circle cx="32" cy="19" r="11" />
      <path d="M12 56c0-13 8-21 20-21s20 8 20 21z" />
    </>
  ),
};

export default function ArtifactGlyph({ category, size = "medium" }) {
  return (
    <span className={`glyph glyph-${size}`} data-category={category} aria-hidden="true">
      <svg viewBox="0 0 64 64" fill="currentColor">
        {shapes[category] || <rect x="16" y="16" width="32" height="32" />}
      </svg>
    </span>
  );
}
