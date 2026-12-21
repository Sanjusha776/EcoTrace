import { useEffect, useState } from "react";
import type { Activity } from "../types";

const STEPS = [
  { msg: "Analysing your travel habits...", icon: "🚗" },
  { msg: "Measuring home energy use...", icon: "⚡" },
  { msg: "Counting your food footprint...", icon: "🥗" },
  { msg: "Calculating waste impact...", icon: "♻️" },
  { msg: "Preparing your results...", icon: "🌍" },
];

export default function LoadingScreen({ activities }: { activities: Activity[] }) {
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const activeSteps = [
    ...STEPS.filter((_, index) => activities.includes((["transport", "energy", "food", "waste"] as const)[index])),
    STEPS[4],
  ];

  useEffect(() => {
    // Completes in ~2.2s to match the setTimeout in WasteScreen
    const si = setInterval(() => setStep((s) => Math.min(s + 1, activeSteps.length - 1)), 420);
    const pi = setInterval(() => setProgress((p) => Math.min(p + 2.5, 100)), 55);
    return () => { clearInterval(si); clearInterval(pi); };
  }, [activeSteps.length]);

  return (
    <div style={{
      minHeight: "844px",
      background: "linear-gradient(175deg, #fff2f6 0%, #edfaf3 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "48px 32px",
      textAlign: "center",
    }}>
      {/* Globe */}
      <div style={{
        width: "160px", height: "160px", borderRadius: "50%",
        background: "linear-gradient(135deg, #ffdde8 0%, #d4f4e6 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 16px 48px rgba(232,64,110,0.14)",
        marginBottom: "28px",
        position: "relative",
        animation: "floatPulse 2.5s ease-in-out infinite",
      }}>
        <svg width="80" height="80" viewBox="0 0 120 120" fill="none" style={{ animation: "spin 8s linear infinite" }}>
          <circle cx="60" cy="60" r="54" fill="#3db87a" />
          <ellipse cx="42" cy="46" rx="17" ry="12" fill="#2ea66c" transform="rotate(-25 42 46)" />
          <ellipse cx="75" cy="64" rx="19" ry="13" fill="#2ea66c" transform="rotate(15 75 64)" />
          <ellipse cx="52" cy="80" rx="12" ry="9" fill="#2ea66c" transform="rotate(-10 52 80)" />
          <ellipse cx="42" cy="36" rx="9" ry="5" fill="rgba(255,255,255,0.18)" />
        </svg>
        {/* Category badge */}
        <div style={{
          position: "absolute", bottom: "10px", right: "10px",
          width: "32px", height: "32px", borderRadius: "50%",
          background: "white", boxShadow: "0 3px 8px rgba(0,0,0,0.1)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "14px", transition: "all 0.3s",
        }}>
          {activeSteps[step].icon}
        </div>
      </div>

      <h1 style={{ fontSize: "22px", fontWeight: 800, color: "#0f172a", margin: "0 0 6px", letterSpacing: "-0.02em" }}>
        Calculating your footprint...
      </h1>
      <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 28px", minHeight: "20px" }}>
        {activeSteps[step].msg}
      </p>

      {/* Progress bar */}
      <div style={{ width: "100%", maxWidth: "260px", marginBottom: "8px" }}>
        <div style={{ background: "#f2c4d4", borderRadius: "99px", height: "7px", overflow: "hidden" }}>
          <div style={{
            height: "100%", width: `${progress}%`,
            background: "linear-gradient(90deg, #e8406e, #2fa86a)",
            borderRadius: "99px", transition: "width 0.06s linear",
          }} />
        </div>
      </div>
      <p style={{ fontSize: "12px", color: "#94a3b8", fontWeight: 600 }}>{Math.round(progress)}%</p>

      {/* Step dots */}
      <div style={{ display: "flex", gap: "5px", marginTop: "20px" }}>
        {activeSteps.map((_, i) => (
          <div key={i} style={{
            width: i === step ? "18px" : "6px",
            height: "6px", borderRadius: "99px",
            background: i <= step ? "#e8406e" : "#f2c4d4",
            transition: "all 0.3s",
          }} />
        ))}
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes floatPulse {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }
      `}</style>
    </div>
  );
}
