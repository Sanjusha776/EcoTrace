
import type { UserData } from "../types";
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

const ELECTRICITY = [
  { id: "low", icon: "🔋", label: "Low electricity use", sub: "Under 100 units/month" },
  { id: "medium", icon: "⚡", label: "Moderate electricity use", sub: "100–300 units/month" },
  { id: "high", icon: "🔌", label: "High electricity use", sub: "Over 300 units/month" },
];

const COOKING = [
  { id: "lpg", icon: "🔥", label: "LPG Gas" },
  { id: "electric", icon: "🍳", label: "Electric" },
  { id: "induction", icon: "✨", label: "Induction" },
  { id: "wood", icon: "🪵", label: "Wood/Coal" },
];

export default function EnergyScreen({
  userData,
  setUserData,
  step,
  total,
  onBack,
  onContinue,
}: Props) {
  const set = (k: keyof UserData, v: string) => {
    setUserData({ ...userData, [k]: v });
  };

  const householdSize = Number(userData.householdSize);

  const householdSizeReady =
    Number.isInteger(householdSize) &&
    householdSize >= 1 &&
    householdSize <= 20;

  const cookingDetailsReady =
    !!userData.cooking &&
    (
      userData.cooking === "electric" ||
      userData.cooking === "induction" ||
      (
        userData.cookingUsage.trim() !== "" &&
        Number(userData.cookingUsage) > 0
      )
    ) &&
    (userData.cooking !== "wood" || !!userData.cookingFuel);

  const ready = !!(
    householdSizeReady &&
    userData.electricity &&
    cookingDetailsReady
  );

  const selectCooking = (id: string) => {
    setUserData({
      ...userData,
      cooking: id,
      cookingUsage: "",
      cookingFuel: "",
    });
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    padding: "14px",
    borderRadius: "12px",
    border: "1px solid #fde68a",
    background: "white",
    fontSize: "14px",
    outline: "none",
  };

  const headingStyle: React.CSSProperties = {
    fontSize: "20px",
    fontWeight: 800,
    color: "#0f172a",
    margin: "0 0 12px",
    letterSpacing: "-0.02em",
  };

  return (
    <div
      style={{
        minHeight: "844px",
        background: "#fff5f8",
        padding: "32px 24px 32px",
      }}
    >
      <BackButton onClick={onBack} />
      <ProgressBar step={step} total={total} />

      {/* HEADER */}

      <div style={{ marginTop: "32px", marginBottom: "30px" }}>
        <h1
          style={{
            fontSize: "24px",
            fontWeight: 800,
            color: "#0f172a",
            margin: 0,
            letterSpacing: "-0.02em",
          }}
        >
          Home Energy
        </h1>
      </div>

      {/* HOUSEHOLD SIZE */}

      <div style={{ marginBottom: "30px" }}>
        <p style={headingStyle}>
          How many people live in your household?
        </p>

        <input
          type="number"
          min="1"
          max="20"
          step="1"
          value={userData.householdSize || ""}
          onChange={(e) => set("householdSize", e.target.value)}
          placeholder="Enter number of people"
          style={inputStyle}
        />

        {userData.householdSize !== "" && !householdSizeReady && (
          <p
            style={{
              fontSize: "11px",
              color: "#e8406e",
              marginTop: "6px",
            }}
          >
            Please enter a whole number between 1 and 20.
          </p>
        )}
      </div>

      {/* ELECTRICITY USAGE */}

      <div style={{ marginBottom: "30px" }}>
        <p style={headingStyle}>
          Monthly electricity usage
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {ELECTRICITY.map((e) => {
            const sel = userData.electricity === e.id;

            return (
              <button
                key={e.id}
                type="button"
                onClick={() => set("electricity", e.id)}
                style={{
                  padding: "14px",
                  borderRadius: "14px",
                  border: `2px solid ${sel ? "#d97706" : "#fde68a"}`,
                  background: sel ? "#fffbea" : "white",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  transition: "all 0.18s",
                }}
              >
                <span style={{ fontSize: "24px" }}>
                  {e.icon}
                </span>

                <div style={{ flex: 1, textAlign: "left" }}>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "14px",
                      fontWeight: 700,
                      color: sel ? "#d97706" : "#0f172a",
                    }}
                  >
                    {e.label}
                  </p>

                  <p
                    style={{
                      margin: 0,
                      fontSize: "11px",
                      color: "#94a3b8",
                    }}
                  >
                    {e.sub}
                  </p>
                </div>

                {sel && (
                  <div
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                      background: "#d97706",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="2,6 5,9 10,3" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* COOKING METHOD */}

      <div style={{ marginBottom: "30px" }}>
        <p style={headingStyle}>
          Primary cooking method
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "8px",
          }}
        >
          {COOKING.map((c) => {
            const sel = userData.cooking === c.id;

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCooking(c.id)}
                style={{
                  borderRadius: "14px",
                  padding: "14px 10px",
                  border: `2px solid ${sel ? "#d97706" : "#fde68a"}`,
                  background: sel ? "#fffbea" : "white",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "6px",
                  transition: "all 0.18s",
                  position: "relative",
                }}
              >
                <span style={{ fontSize: "26px" }}>
                  {c.icon}
                </span>

                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    color: sel ? "#d97706" : "#64748b",
                  }}
                >
                  {c.label}
                </span>

                {sel && (
                  <div
                    style={{
                      position: "absolute",
                      top: "6px",
                      right: "6px",
                      width: "16px",
                      height: "16px",
                      borderRadius: "50%",
                      background: "#d97706",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      width="8"
                      height="8"
                      viewBox="0 0 12 12"
                      fill="none"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="2,6 5,9 10,3" />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* COOKING CONSUMPTION QUESTIONS */}

        {userData.cooking && (
          <div style={{ marginTop: "18px" }}>
            <p
              style={{
                fontSize: "13px",
                fontWeight: 700,
                color: "#0f172a",
                margin: "0 0 8px",
              }}
            >
              {userData.cooking === "lpg" &&
                "How many LPG cylinders does your household use per month?"}

              {userData.cooking === "electric" &&
                "How many hours per day do you use electric cooking appliances?"}

              {userData.cooking === "induction" &&
                "How many hours per day do you use your induction stove?"}

              {userData.cooking === "wood" &&
                "How much wood or coal does your household use per day?"}
            </p>

            {userData.cooking === "wood" && (
              <select
                value={userData.cookingFuel}
                onChange={(e) => set("cookingFuel", e.target.value)}
                style={{
                  ...inputStyle,
                  marginBottom: "10px",
                }}
              >
                <option value="">Select your fuel</option>
                <option value="wood">Wood</option>
                <option value="coal">Coal</option>
              </select>
            )}

            <input
              type="number"
              min="0"
              step="0.1"
              value={userData.cookingUsage}
              onChange={(e) => set("cookingUsage", e.target.value)}
              placeholder={
                userData.cooking === "lpg"
                  ? "e.g. 0.5 cylinders"
                  : userData.cooking === "wood"
                  ? "Enter quantity in kg"
                  : "Enter hours per day"
              }
              style={inputStyle}
            />

            <p
              style={{
                fontSize: "11px",
                color: "#94a3b8",
                marginTop: "6px",
              }}
            >
              Approximate values are fine. You don't need to be exact.
            </p>
          </div>
        )}
      </div>

      <ContinueButton
        onClick={onContinue}
        disabled={!ready}
        label={
          step === total
            ? "Calculate My Footprint"
            : "Continue →"
        }
        green={step === total}
      />
    </div>
  );
}
