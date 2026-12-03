interface Props {
  step: number;
  total: number;
  labels?: string[];
}

export default function ProgressBar({ step, total, labels }: Props) {
  const pct = Math.round((step / total) * 100);
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
        <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 500 }}>
          {labels ? labels[step - 1] : `Step ${step} of ${total}`}
        </span>
        <span style={{ fontSize: "11px", color: "#f7457e", fontWeight: 700 }}>{pct}%</span>
      </div>
      <div style={{ display: "flex", gap: "4px" }}>
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: "5px",
              borderRadius: "99px",
              background: i < step ? "#f7457e" : "#ffd6e5",
              transition: "background 0.3s",
            }}
          />
        ))}
      </div>
    </div>
  );
}
