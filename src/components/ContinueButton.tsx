interface Props {
  onClick: () => void;
  disabled: boolean;
  label?: string;
  green?: boolean;
}

export default function ContinueButton({ onClick, disabled, label = "Continue →", green }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%",
        padding: "17px",
        borderRadius: "16px",
        background: disabled
          ? "#f4d0da"
          : green
          ? "linear-gradient(135deg, #2fa86a, #3db87a)"
          : "linear-gradient(135deg, #e8406e, #f2739a)",
        color: disabled ? "#e8a0b0" : "white",
        fontSize: "15px",
        fontWeight: 700,
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        boxShadow: disabled ? "none" : green ? "0 8px 22px rgba(47,168,106,0.3)" : "0 8px 22px rgba(232,64,110,0.28)",
        transition: "all 0.2s",
      }}
    >
      {label}
    </button>
  );
}
