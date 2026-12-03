import { Screen } from "../App";

interface Props {
  navigate: (s: Screen) => void;
}

export default function SplashScreen({ navigate }: Props) {
  return (
    <div
      style={{
        minHeight: "844px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: "linear-gradient(175deg, #fff2f6 0%, #ffe8f2 45%, #edfaf3 100%)",
        padding: "0 28px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Soft decorative blobs */}
      <div style={{ position: "absolute", top: "-50px", right: "-50px", width: "200px", height: "200px", borderRadius: "50%", background: "rgba(240,90,130,0.07)" }} />
      <div style={{ position: "absolute", bottom: "140px", left: "-70px", width: "240px", height: "240px", borderRadius: "50%", background: "rgba(61,184,122,0.06)" }} />

      {/* Spacer */}
      <div style={{ height: "72px" }} />

      {/* Central illustration + brand */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        {/* Earth illustration */}
        <div style={{ position: "relative", width: "220px", height: "220px", marginBottom: "28px" }}>
          <div style={{
            width: "220px", height: "220px", borderRadius: "50%",
            background: "linear-gradient(135deg, #ffdde8 0%, #d4f4e6 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 16px 56px rgba(240,90,130,0.16), 0 4px 16px rgba(61,184,122,0.12)",
          }}>
            <svg width="110" height="110" viewBox="0 0 120 120" fill="none">
              <circle cx="60" cy="60" r="54" fill="#3db87a" />
              <ellipse cx="42" cy="46" rx="17" ry="12" fill="#2ea66c" transform="rotate(-25 42 46)" />
              <ellipse cx="75" cy="64" rx="19" ry="13" fill="#2ea66c" transform="rotate(15 75 64)" />
              <ellipse cx="52" cy="80" rx="12" ry="9" fill="#2ea66c" transform="rotate(-10 52 80)" />
              <ellipse cx="82" cy="38" rx="8" ry="6" fill="#2ea66c" transform="rotate(20 82 38)" />
              <ellipse cx="42" cy="36" rx="9" ry="5" fill="rgba(255,255,255,0.2)" />
              <circle cx="60" cy="60" r="54" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
            </svg>
          </div>
          {/* Leaf accents */}
          <div style={{ position: "absolute", top: "16px", right: "18px", fontSize: "28px" }}>🌿</div>
          <div style={{ position: "absolute", bottom: "20px", left: "14px", fontSize: "22px" }}>🍃</div>
        </div>

        {/* Brand */}
        <h1 style={{
          fontSize: "50px", fontWeight: 800,
          letterSpacing: "-0.03em", lineHeight: 1,
          margin: "0 0 12px", color: "#0f172a",
        }}>
          Eco<span style={{ color: "#e8406e" }}>Trace</span>
        </h1>
        <p style={{
          fontSize: "15px", color: "#64748b",
          lineHeight: 1.65, margin: 0,
          textAlign: "center", maxWidth: "240px",
          fontWeight: 400,
        }}>
          Understand your impact.<br />
          <span style={{ color: "#2fa86a", fontWeight: 600 }}>Make a difference.</span>
        </p>
      </div>

      {/* CTA area */}
      <div style={{ width: "100%", paddingBottom: "44px" }}>
        <button
          onClick={() => navigate("home")}
          style={{
            width: "100%",
            padding: "18px",
            borderRadius: "18px",
            background: "linear-gradient(135deg, #e8406e 0%, #f2739a 100%)",
            color: "white",
            fontSize: "16px",
            fontWeight: 700,
            border: "none",
            cursor: "pointer",
            boxShadow: "0 10px 28px rgba(232,64,110,0.32)",
            letterSpacing: "0.01em",
          }}
        >
          Start Daily Tracking
        </button>
        <p style={{ textAlign: "center", fontSize: "12px", color: "#94a3b8", margin: "12px 0 0" }}>
          Flexible daily check-ins · No account needed
        </p>
      </div>
    </div>
  );
}
