interface Props {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  accent?: string;   // border + check color
  accentBg?: string; // selected background
  style?: React.CSSProperties;
}

/** Reusable selectable card with consistent pink-border + checkmark selected state. */
export default function SelectCard({
  selected,
  onClick,
  children,
  accent = "#e8406e",
  accentBg = "#fff0f5",
  style,
}: Props) {
  return (
    <button
      onClick={onClick}
      style={{
        position: "relative",
        background: selected ? accentBg : "white",
        border: `2px solid ${selected ? accent : "#f0d6df"}`,
        borderRadius: "16px",
        padding: "14px",
        cursor: "pointer",
        textAlign: "left",
        width: "100%",
        transition: "border-color 0.18s, background 0.18s",
        ...style,
      }}
    >
      {children}
      {selected && (
        <div style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          width: "20px",
          height: "20px",
          borderRadius: "50%",
          background: accent,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}>
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="2,6 5,9 10,3" />
          </svg>
        </div>
      )}
    </button>
  );
}
