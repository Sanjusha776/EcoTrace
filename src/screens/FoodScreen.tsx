import { UserData } from "../App";
import ProgressBar from "../components/ProgressBar";
import BackButton from "../components/BackButton";
import ContinueButton from "../components/ContinueButton";

interface Props {
  userData: UserData;
  setUserData: (d: UserData) => void;
  step: number;
  total: number;
  onBack: () => void;
  onContinue: () => void;
}

const DIETS = [
  { id: "vegan",      icon: "🌱", label: "Vegan",           sub: "No animal products" },
  { id: "vegetarian", icon: "🥗", label: "Vegetarian",      sub: "No meat or fish" },
  { id: "non-veg",    icon: "🍗", label: "Non-Vegetarian",  sub: "Includes meat or fish" },
];

const MEAT_FREQ = [
  { id: "rarely", label: "Rarely",  sub: "1–2 times/week" },
  { id: "often",  label: "Often",   sub: "3–5 times/week" },
  { id: "daily",  label: "Daily",   sub: "Most meals" },
];

export default function FoodScreen({ userData, setUserData, step, total, onBack, onContinue }: Props) {
  const set = (k: keyof UserData, v: string) => setUserData({ ...userData, [k]: v });
  const showMeat = userData.diet === "non-veg";
  const ready = !!(userData.diet && (showMeat ? userData.meatFrequency : true));

  return (
    <div style={{ minHeight: "844px", background: "#fff5f8", padding: "56px 24px 32px" }}>
      <BackButton onClick={onBack} />
      <ProgressBar step={step} total={total} />

      <div style={{ marginTop: "20px", marginBottom: "22px" }}>
        <div style={{ fontSize: "38px", marginBottom: "6px" }}>🥗</div>
        <h1 style={{ fontSize: "24px", fontWeight: 800, color: "#0f172a", margin: "0 0 4px", letterSpacing: "-0.02em" }}>Your Diet</h1>
        <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>Food choices affect emissions more than many people expect.</p>
      </div>

      {/* Diet type */}
      <div style={{ marginBottom: showMeat ? "20px" : "32px" }}>
        <p style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", margin: "0 0 10px" }}>
          How would you describe your diet? <span style={{ color: "#e8406e" }}>*</span>
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {DIETS.map((d) => {
            const sel = userData.diet === d.id;
            return (
              <button
                key={d.id}
                onClick={() => set("diet", d.id)}
                style={{
                  padding: "14px 14px",
                  borderRadius: "16px",
                  border: `2px solid ${sel ? "#2fa86a" : "#b8e6d0"}`,
                  background: sel ? "#f0faf4" : "white",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  transition: "all 0.18s",
                }}
              >
                <span style={{ fontSize: "30px" }}>{d.icon}</span>
                <div style={{ flex: 1, textAlign: "left" }}>
                  <p style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: sel ? "#2fa86a" : "#0f172a" }}>{d.label}</p>
                  <p style={{ margin: 0, fontSize: "11px", color: "#94a3b8" }}>{d.sub}</p>
                </div>
                <div style={{
                  width: "20px", height: "20px", borderRadius: "50%", flexShrink: 0,
                  border: `2px solid ${sel ? "#2fa86a" : "#b8e6d0"}`,
                  background: sel ? "#2fa86a" : "transparent",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  {sel && <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="2,6 5,9 10,3" /></svg>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Meat frequency — revealed only for non-veg */}
      {showMeat && (
        <div style={{
          marginBottom: "32px",
          background: "#fff8fb",
          borderRadius: "16px",
          padding: "16px",
          border: "1.5px solid #f2c4d4",
        }}>
          <p style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", margin: "0 0 10px" }}>
            How often do you eat meat or fish? <span style={{ color: "#e8406e" }}>*</span>
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
            {MEAT_FREQ.map((f) => {
              const sel = userData.meatFrequency === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => set("meatFrequency", f.id)}
                  style={{
                    padding: "11px 14px",
                    borderRadius: "12px",
                    border: `2px solid ${sel ? "#e8406e" : "#f0d6df"}`,
                    background: sel ? "#fff0f5" : "white",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transition: "all 0.18s",
                  }}
                >
                  <span style={{ fontSize: "13px", fontWeight: 700, color: sel ? "#e8406e" : "#0f172a" }}>{f.label}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "11px", color: "#94a3b8" }}>{f.sub}</span>
                    {sel && (
                      <div style={{ width: "18px", height: "18px", borderRadius: "50%", background: "#e8406e", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="2,6 5,9 10,3" /></svg>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {!showMeat && <div style={{ marginBottom: "32px" }} />}

      <ContinueButton onClick={onContinue} disabled={!ready} label={step === total ? "Calculate My Footprint" : "Continue →"} green={step === total} />
    </div>
  );
}
