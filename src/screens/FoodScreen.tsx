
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

const DIETS = [
  { id: "vegan", icon: "🌱", label: "Vegan", sub: "No animal products" },
  { id: "vegetarian", icon: "🥗", label: "Vegetarian", sub: "No meat or fish" },
  { id: "non-veg", icon: "🍗", label: "Non-Vegetarian", sub: "Includes meat or fish" },
];

const MEAT_FREQ = [
  { id: "rarely", label: "Rarely", sub: "1–2 times/week" },
  { id: "often", label: "Often", sub: "3–5 times/week" },
  { id: "daily", label: "Daily", sub: "Most meals" },
];

const COLORS = {
  selectedBackground: "#EAF5FC",
  selectedBorder: "#A8CDE5",
  unselectedBorder: "#D4E7F4",
  selectedText: "#5B91B5",
  checkBackground: "#A8CDE5",
};

export default function FoodScreen({
  userData,
  setUserData,
  step,
  total,
  onBack,
  onContinue,
}: Props) {
  const set = (k: keyof UserData, v: string) =>
    setUserData({ ...userData, [k]: v });

  const showMeat = userData.diet === "non-veg";

  const ready = !!(
    userData.diet &&
    (showMeat ? userData.meatFrequency : true)
  );

  const headingStyle: React.CSSProperties = {
    fontSize: "20px",
    fontWeight: 800,
    color: "#0f172a",
    margin: "0 0 12px",
    letterSpacing: "-0.02em",
  };

  const checkmark = (
    <div
      style={{
        width: "20px",
        height: "20px",
        borderRadius: "50%",
        flexShrink: 0,
        border: `2px solid ${COLORS.checkBackground}`,
        background: COLORS.checkBackground,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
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
  );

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
          Your Diet
        </h1>
      </div>

      {/* DIET TYPE */}

      <div style={{ marginBottom: showMeat ? "30px" : "32px" }}>
        <p style={headingStyle}>
          How would you describe your diet?
        </p>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {DIETS.map((d) => {
            const sel = userData.diet === d.id;

            return (
              <button
                key={d.id}
                type="button"
                onClick={() => set("diet", d.id)}
                style={{
                  padding: "14px",
                  borderRadius: "16px",
                  border: `2px solid ${
                    sel
                      ? COLORS.selectedBorder
                      : COLORS.unselectedBorder
                  }`,
                  background: sel
                    ? COLORS.selectedBackground
                    : "white",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  transition: "all 0.18s",
                }}
              >
                <span style={{ fontSize: "30px" }}>
                  {d.icon}
                </span>

                <div style={{ flex: 1, textAlign: "left" }}>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "14px",
                      fontWeight: 700,
                      color: sel
                        ? COLORS.selectedText
                        : "#0f172a",
                    }}
                  >
                    {d.label}
                  </p>

                  <p
                    style={{
                      margin: 0,
                      fontSize: "11px",
                      color: "#94a3b8",
                    }}
                  >
                    {d.sub}
                  </p>
                </div>

                {sel ? (
                  checkmark
                ) : (
                  <div
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "50%",
                      flexShrink: 0,
                      border: `2px solid ${COLORS.unselectedBorder}`,
                      background: "transparent",
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* MEAT FREQUENCY */}

      {showMeat && (
        <div
          style={{
            marginBottom: "32px",
            background: "#F4F9FC",
            borderRadius: "16px",
            padding: "16px",
            border: "1.5px solid #D4E7F4",
          }}
        >
          <p style={headingStyle}>
            How often do you eat meat or fish?
          </p>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {MEAT_FREQ.map((f) => {
              const sel = userData.meatFrequency === f.id;

              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => set("meatFrequency", f.id)}
                  style={{
                    padding: "11px 14px",
                    borderRadius: "12px",
                    border: `2px solid ${
                      sel
                        ? COLORS.selectedBorder
                        : COLORS.unselectedBorder
                    }`,
                    background: sel
                      ? COLORS.selectedBackground
                      : "white",
                    cursor: "pointer",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transition: "all 0.18s",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: 700,
                      color: sel
                        ? COLORS.selectedText
                        : "#0f172a",
                    }}
                  >
                    {f.label}
                  </span>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "11px",
                        color: "#94a3b8",
                      }}
                    >
                      {f.sub}
                    </span>

                    {sel && (
                      <div
                        style={{
                          width: "18px",
                          height: "18px",
                          borderRadius: "50%",
                          background: COLORS.checkBackground,
                          border: `1px solid ${COLORS.checkBackground}`,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <svg
                          width="9"
                          height="9"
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
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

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
