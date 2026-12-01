export function IconArt({ size }: { size: number }) {
  return (
    <div style={{ width: size, height: size, background: "#2f7bf5", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <svg width={size * 0.62} height={size * 0.62} viewBox="12 12 40 40">
        <path d="M16 20c6-2 11-1 16 3 5-4 10-5 16-3v24c-6-2-11-1-16 3-5-4-10-5-16-3z" fill="#fff" />
        <path d="M32 23v24" stroke="#2f7bf5" strokeWidth="2.5" />
        <circle cx="46" cy="16" r="4.5" fill="#ffc83d" />
      </svg>
    </div>
  );
}
