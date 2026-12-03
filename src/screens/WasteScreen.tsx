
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

export default function WasteScreen({
  userData,
  setUserData,
  step,
  total,
  onBack,
  onContinue,
}: Props) {

  const set = (k: keyof UserData, v: string) => {
    setUserData({
      ...userData,
      [k]: v,
    });
  };

  const bagsEntered =
    userData.wasteBagsToday.trim() !== "" &&
    Number.isFinite(Number(userData.wasteBagsToday)) &&
    Number(userData.wasteBagsToday) >= 0;

  const ready =
    bagsEntered &&
    (userData.recycledToday === "yes" ||
      userData.recycledToday === "no");

  const optionStyle = (selected: boolean): React.CSSProperties => ({
    flex: 1,
    padding: "16px",
    borderRadius: "14px",
    border: `2px solid ${selected ? "#2fa86a" : "#b8e6d0"}`,
    background: selected ? "#f0faf4" : "white",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "7px",
    transition: "all 0.18s",
  });

  return (
    <div
      style={{
        minHeight: "844px",
        background: "#fff5f8",
        padding: "56px 24px 32px",
      }}
    >
      <BackButton onClick={onBack} />

      <ProgressBar step={step} total={total} />

      {/* Heading */}
      <div style={{ marginTop: "20px", marginBottom: "28px" }}>
        <div style={{ fontSize: "38px", marginBottom: "6px" }}>
          ♻️
        </div>

        <h1
          style={{
            fontSize: "24px",
            fontWeight: 800,
            color: "#0f172a",
            margin: "0 0 4px",
            letterSpacing: "-0.02em",
          }}
        >
          Today's Waste
        </h1>

        <p
          style={{
            fontSize: "13px",
            color: "#64748b",
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          Tell us about the waste your household generated today.
        </p>
      </div>

      {/* Number of waste bags */}
      <div style={{ marginBottom: "28px" }}>
        <p
          style={{
            fontSize: "13px",
            fontWeight: 700,
            color: "#0f172a",
            margin: "0 0 8px",
          }}
        >
          How many bags of waste did your household generate today?
          <span style={{ color: "#e8406e" }}> *</span>
        </p>

        <p
          style={{
            fontSize: "11px",
            color: "#94a3b8",
            margin: "0 0 12px",
            lineHeight: 1.5,
          }}
        >
          Count all the household waste bags generated today.
          Partial bags are allowed.
        </p>

        <input
          type="number"
          min="0"
          step="0.25"
          value={userData.wasteBagsToday}
          onChange={(e) =>
            set("wasteBagsToday", e.target.value)
          }
          placeholder="Enter number of bags"
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "15px",
            borderRadius: "14px",
            border: "2px solid #b8e6d0",
            background: "white",
            fontSize: "15px",
            color: "#0f172a",
            outline: "none",
          }}
        />

        <p
          style={{
            fontSize: "11px",
            color: "#94a3b8",
            marginTop: "8px",
          }}
        >
          For calculation, one bag is assumed to weigh 0.75 kg.
        </p>
      </div>

      {/* Recycling today */}
      <div style={{ marginBottom: "32px" }}>
        <p
          style={{
            fontSize: "13px",
            fontWeight: 700,
            color: "#0f172a",
            margin: "0 0 8px",
          }}
        >
          Did you recycle any waste today?
          <span style={{ color: "#e8406e" }}> *</span>
        </p>

        <p
          style={{
            fontSize: "11px",
            color: "#94a3b8",
            margin: "0 0 12px",
          }}
        >
          Select whether you separated or recycled any waste today.
        </p>

        <div
          style={{
            display: "flex",
            gap: "10px",
          }}
        >
          {/* Yes */}
          <button
            type="button"
            onClick={() => set("recycledToday", "yes")}
            style={optionStyle(userData.recycledToday === "yes")}
          >
            <span style={{ fontSize: "28px" }}>♻️</span>

            <span
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color:
                  userData.recycledToday === "yes"
                    ? "#2fa86a"
                    : "#64748b",
              }}
            >
              Yes
            </span>

            {userData.recycledToday === "yes" && (
              <span style={{ color: "#2fa86a", fontSize: "12px" }}>
                ✓ Selected
              </span>
            )}
          </button>

          {/* No */}
          <button
            type="button"
            onClick={() => set("recycledToday", "no")}
            style={optionStyle(userData.recycledToday === "no")}
          >
            <span style={{ fontSize: "28px" }}>🗑️</span>

            <span
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color:
                  userData.recycledToday === "no"
                    ? "#2fa86a"
                    : "#64748b",
              }}
            >
              No
            </span>

            {userData.recycledToday === "no" && (
              <span style={{ color: "#2fa86a", fontSize: "12px" }}>
                ✓ Selected
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Continue */}
      <ContinueButton
        onClick={onContinue}
        disabled={!ready}
        label="Calculate My Footprint"
        green
      />
    </div>
  );
}
