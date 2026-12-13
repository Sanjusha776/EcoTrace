
import { useState } from "react";
import type { UserData } from "../types";
import ProgressBar from "../components/ProgressBar";
import BackButton from "../components/BackButton";
import ContinueButton from "../components/ContinueButton";

interface Props {
  userData: UserData;
  setUserData: (d: UserData) => void;
  energySelected: boolean;
  step: number;
  total: number;
  onBack: () => void;
  onContinue: () => void;
}

export default function WasteScreen({
  userData,
  setUserData,
  energySelected,
  step,
  total,
  onBack,
  onContinue,
}: Props) {
  const [showHouseholdInfo, setShowHouseholdInfo] = useState(false);

  const set = (k: keyof UserData, v: string) => {
    setUserData({
      ...userData,
      [k]: v,
    });
  };

  const householdSize = Number(userData.householdSize);

  const householdSizeReady =
    Number.isInteger(householdSize) &&
    householdSize >= 1 &&
    householdSize <= 20;

  const bagsEntered =
    userData.wasteBagsToday.trim() !== "" &&
    Number.isFinite(Number(userData.wasteBagsToday)) &&
    Number(userData.wasteBagsToday) >= 0;

  const ready =
    householdSizeReady &&
    bagsEntered &&
    (userData.recycledToday === "yes" ||
      userData.recycledToday === "no");

  const headingStyle: React.CSSProperties = {
    fontSize: "20px",
    fontWeight: 800,
    color: "#0f172a",
    margin: "0 0 12px",
    letterSpacing: "-0.02em",
    lineHeight: 1.3,
  };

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
        padding: "32px 24px 32px",
      }}
    >
      <BackButton onClick={onBack} />

      <ProgressBar step={step} total={total} />

      {/* HEADING */}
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
          Today's Waste
        </h1>
      </div>

      {/* HOUSEHOLD SIZE */}
      <div
        style={{
          padding: "14px",
          borderRadius: "14px",
          background: "#f0faf4",
          border: "1px solid #b8e6d0",
          marginBottom: "30px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            marginBottom: "4px",
          }}
        >
          <p
            style={{
              fontSize: "16px",
              fontWeight: 700,
              color: "#64748b",
              margin: 0,
            }}
          >
            Household size
          </p>

          <button
            type="button"
            aria-label="More information about household size"
            aria-expanded={showHouseholdInfo}
            onClick={() => setShowHouseholdInfo(!showHouseholdInfo)}
            style={{
              width: "18px",
              height: "18px",
              borderRadius: "50%",
              border: "1px solid #2fa86a",
              background: "white",
              color: "#2fa86a",
              fontSize: "12px",
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0,
            }}
          >
            i
          </button>
        </div>

        {energySelected ? (
          <p
            style={{
              fontSize: "15px",
              fontWeight: 700,
              color: "#2fa86a",
              margin: 0,
            }}
          >
            {householdSizeReady
              ? `${householdSize} ${householdSize === 1 ? "person" : "people"}`
              : "Household size not entered"}
          </p>
        ) : (
          <input
            type="number"
            min="1"
            max="20"
            step="1"
            value={userData.householdSize}
            onChange={(e) => set("householdSize", e.target.value)}
            placeholder="Enter number of people"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "12px",
              borderRadius: "10px",
              border: "1px solid #b8e6d0",
              background: "white",
              fontSize: "14px",
              color: "#0f172a",
              outline: "none",
            }}
          />
        )}

        {showHouseholdInfo && (
          <p
            style={{
              fontSize: "12px",
              color: "#64748b",
              margin: "10px 0 0",
              lineHeight: 1.5,
            }}
          >
            Your estimated waste will be divided by this number to calculate
            your individual share.
          </p>
        )}

        {!energySelected &&
          userData.householdSize !== "" &&
          !householdSizeReady && (
            <p
              style={{
                fontSize: "11px",
                color: "#e8406e",
                margin: "6px 0 0",
              }}
            >
              Enter a whole number between 1 and 20.
            </p>
          )}
      </div>

      {/* NUMBER OF WASTE BAGS */}
      <div style={{ marginBottom: "30px" }}>
        <p style={headingStyle}>
          How many bags of waste did your household generate today?
        </p>

        <input
          type="number"
          min="0"
          step="0.25"
          value={userData.wasteBagsToday}
          onChange={(e) => set("wasteBagsToday", e.target.value)}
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
            margin: "8px 0 0",
          }}
        >
          For calculation, one bag is assumed to weigh 0.75 kg.
        </p>
      </div>

      {/* RECYCLING TODAY */}
      <div style={{ marginBottom: "30px" }}>
        <p style={headingStyle}>
          Did you recycle any waste today?
        </p>

        <div
          style={{
            display: "flex",
            gap: "8px",
          }}
        >
          {/* YES */}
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

          {/* NO */}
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

      {/* CONTINUE */}
      <ContinueButton
        onClick={onContinue}
        disabled={!ready}
        label="Calculate My Footprint"
        green
      />
    </div>
  );
}
