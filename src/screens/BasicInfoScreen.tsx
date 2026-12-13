import type { Screen, UserData } from "../types";
import ProgressBar from "../components/ProgressBar";
import BackButton from "../components/BackButton";
import ContinueButton from "../components/ContinueButton";

interface Props {
  navigate: (s: Screen) => void;
  userData: UserData;
  setUserData: (d: UserData) => void;
}

const STEP_LABELS = ["About You", "Getting Around", "Home Energy", "Your Diet", "Waste Habits"];
const AGE_GROUPS = ["Under 18", "18–24", "25–34", "35–44", "45+"];
const LOCATIONS = [
  { id: "Urban city", icon: "🏙️" },
  { id: "Suburban area", icon: "🏘️" },
  { id: "Small town", icon: "🏡" },
  { id: "Rural area", icon: "🌾" },
];
const HOUSEHOLD = ["Just me", "2 people", "3–4 people", "5+ people"];

export default function BasicInfoScreen({ navigate, userData, setUserData }: Props) {
  const set = (k: keyof UserData, v: string) => setUserData({ ...userData, [k]: v });
  const ready = !!(userData.ageGroup && userData.location);

  return (
    <div style={{ minHeight: "844px", background: "#fff5f8", padding: "56px 24px 32px" }}>
      <BackButton onClick={() => navigate("home")} />
      <ProgressBar step={1} total={5} labels={STEP_LABELS} />

      <div style={{ marginTop: "20px", marginBottom: "24px" }}>
        <div style={{ fontSize: "38px", marginBottom: "6px" }}>👤</div>
        <h1 style={{ fontSize: "24px", fontWeight: 800, color: "#0f172a", margin: "0 0 4px", letterSpacing: "-0.02em" }}>About You</h1>
        <p style={{ fontSize: "13px", color: "#64748b", margin: 0 }}>Helps us personalise your footprint estimate.</p>
      </div>

      {/* Age group */}
      <div style={{ marginBottom: "24px" }}>
        <p style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", margin: "0 0 10px" }}>
          Age group <span style={{ color: "#e8406e" }}>*</span>
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {AGE_GROUPS.map((age) => {
            const sel = userData.ageGroup === age;
            return (
              <button
                key={age}
                onClick={() => set("ageGroup", age)}
                style={{
                  padding: "9px 18px",
                  borderRadius: "99px",
                  border: `2px solid ${sel ? "#e8406e" : "#f0d6df"}`,
                  background: sel ? "#e8406e" : "white",
                  color: sel ? "white" : "#64748b",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.18s",
                }}
              >{age}</button>
            );
          })}
        </div>
      </div>

      {/* Location */}
      <div style={{ marginBottom: "24px" }}>
        <p style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", margin: "0 0 10px" }}>
          Where do you live? <span style={{ color: "#e8406e" }}>*</span>
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
          {LOCATIONS.map((loc) => {
            const sel = userData.location === loc.id;
            return (
              <button
                key={loc.id}
                onClick={() => set("location", loc.id)}
                style={{
                  padding: "13px 12px",
                  borderRadius: "14px",
                  border: `2px solid ${sel ? "#e8406e" : "#f0d6df"}`,
                  background: sel ? "#fff0f5" : "white",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  transition: "all 0.18s",
                }}
              >
                <span style={{ fontSize: "18px" }}>{loc.icon}</span>
                <span style={{ fontSize: "12px", fontWeight: 700, color: sel ? "#e8406e" : "#0f172a" }}>{loc.id}</span>
                {sel && (
                  <div style={{ marginLeft: "auto", width: "18px", height: "18px", borderRadius: "50%", background: "#e8406e", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="2,6 5,9 10,3" /></svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Household */}
      <div style={{ marginBottom: "32px" }}>
        <p style={{ fontSize: "13px", fontWeight: 700, color: "#0f172a", margin: "0 0 2px" }}>
          Household size{" "}
          <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 500 }}>(optional)</span>
        </p>
        <p style={{ fontSize: "12px", color: "#94a3b8", margin: "0 0 10px" }}>
          Energy costs shared between housemates reduce each person's share.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {HOUSEHOLD.map((size) => {
            const sel = userData.householdSize === size;
            return (
              <button
                key={size}
                onClick={() => set("householdSize", size)}
                style={{
                  padding: "9px 16px",
                  borderRadius: "99px",
                  border: `2px solid ${sel ? "#2fa86a" : "#b8e6d0"}`,
                  background: sel ? "#2fa86a" : "white",
                  color: sel ? "white" : "#64748b",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all 0.18s",
                }}
              >{size}</button>
            );
          })}
        </div>
      </div>

      <ContinueButton onClick={() => navigate("transport")} disabled={!ready} />
    </div>
  );
}
