
interface Props {
  step: number;
  total: number;
  labels?: string[];
}

export default function ProgressBar({ step, total }: Props) {
  return (
    <div style={{ marginBottom: "0px" }}>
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
