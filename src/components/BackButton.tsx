interface Props {
  onClick: () => void;
}

export default function BackButton({ onClick }: Props) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "white",
        border: "2px solid #f0d6df",
        borderRadius: "12px",
        cursor: "pointer",
        padding: "8px 14px",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        marginBottom: "20px",
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="15,18 9,12 15,6" />
      </svg>
      <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>Back</span>
    </button>
  );
}
