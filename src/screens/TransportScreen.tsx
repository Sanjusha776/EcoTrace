
import { useState } from "react";
import type { Screen, UserData } from "../types";
import ProgressBar from "../components/ProgressBar";
import BackButton from "../components/BackButton";
import ContinueButton from "../components/ContinueButton";

import {
  geocodeBengaluru,
  calculateDistance,
} from "../utils/routing";

interface Props {
  userData: UserData;
  setUserData: (d: UserData) => void;
  step: number;
  total: number;
  onBack: () => void;
  onContinue: () => void;
}

const MODES = [
  { id: "car", icon: "🚗", label: "Car" },
  { id: "motorbike", icon: "🏍️", label: "Motorbike" },
  { id: "bus", icon: "🚌", label: "Bus" },
  { id: "train", icon: "🚆", label: "Train" },
  { id: "metro", icon: "🚇", label: "Metro" },
  { id: "bike", icon: "🚲", label: "Bicycle" },
  { id: "walking", icon: "🚶", label: "Walking" },
];

const FUELS = [
  { id: "petrol", label: "Petrol" },
  { id: "diesel", label: "Diesel" },
  { id: "electric", label: "Electric" },
  { id: "hybrid", label: "Hybrid" },
];

export default function TransportScreen({
  userData,
  setUserData,
  step,
  total,
  onBack,
  onContinue,
}: Props) {
  const [calculatingDistance, setCalculatingDistance] =
    useState(false);

  const [distanceError, setDistanceError] =
    useState("");

  const [showJourneyInfo, setShowJourneyInfo] =
    useState(false);

  const usesVehicle =
    userData.transport === "car" ||
    userData.transport === "motorbike";

  const totalDistanceToday =
    userData.distanceKm * userData.tripsToday;

  const ready = !!(
    userData.transport &&
    userData.source.trim() &&
    userData.destination.trim() &&
    userData.distanceKm > 0 &&
    userData.tripsToday > 0 &&
    !calculatingDistance
  );

  // MANUAL DISTANCE CALCULATION

  const handleCalculateDistance = async () => {
    const source = userData.source.trim();
    const destination = userData.destination.trim();
    const transport = userData.transport;

    if (!source || !destination || !transport) {
      setDistanceError(
        "Enter both locations and select a transport mode."
      );
      return;
    }

    setCalculatingDistance(true);
    setDistanceError("");

    try {
      const sourceCoordinates =
        await geocodeBengaluru(source);

      const destinationCoordinates =
        await geocodeBengaluru(destination);

      const distanceKm = await calculateDistance(
        sourceCoordinates,
        destinationCoordinates,
        transport
      );

      setUserData({
        ...userData,
        distanceKm,

        sourceLatitude: sourceCoordinates.latitude,
        sourceLongitude: sourceCoordinates.longitude,

        destinationLatitude: destinationCoordinates.latitude,
        destinationLongitude: destinationCoordinates.longitude,
      });
    } catch (error) {
      console.error("Distance calculation error:", error);

      setDistanceError(
        error instanceof Error
          ? error.message
          : "Unable to calculate the distance. Please check your locations."
      );
    } finally {
      setCalculatingDistance(false);
    }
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

      <ProgressBar
        step={step}
        total={total}
      />

      {/* HEADER */}

      <div
        style={{
          marginTop: "32px",
          marginBottom: "22px",
        }}
      >
        <h1
          style={{
            fontSize: "20px",
            fontWeight: 800,
            color: "#0f172a",
            margin: 0,
            letterSpacing: "-0.02em",
          }}
        >
          How did you travel today?
        </h1>
      </div>

      {/* TRANSPORT MODE */}

      <div
        style={{
          marginBottom: "30px",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "8px",
          }}
        >
          {MODES.map((m) => {
            const sel = userData.transport === m.id;

            return (
              <button
                key={m.id}
                type="button"
                disabled={calculatingDistance}
                onClick={() => {
                  setUserData({
                    ...userData,
                    transport: m.id,
                    distanceKm: 0,
                    sourceLatitude: null,
                    sourceLongitude: null,
                    destinationLatitude: null,
                    destinationLongitude: null,
                  });

                  setDistanceError("");
                }}
                style={{
                  borderRadius: "14px",
                  padding: "12px 6px 10px",
                  border: `2px solid ${
                    sel ? "#e8406e" : "#f0d6df"
                  }`,
                  background: sel ? "#fff0f5" : "white",
                  cursor: calculatingDistance
                    ? "not-allowed"
                    : "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "5px",
                  transition: "all 0.18s",
                  position: "relative",
                  opacity: calculatingDistance ? 0.6 : 1,
                }}
              >
                <span style={{ fontSize: "22px" }}>
                  {m.icon}
                </span>

                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: 700,
                    color: sel ? "#e8406e" : "#64748b",
                  }}
                >
                  {m.label}
                </span>

                {sel && (
                  <div
                    style={{
                      position: "absolute",
                      top: "5px",
                      right: "5px",
                      width: "14px",
                      height: "14px",
                      borderRadius: "50%",
                      background: "#e8406e",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      width="7"
                      height="7"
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

      {/* JOURNEY */}

      <div
        style={{
          marginBottom: "30px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "16px",
          }}
        >
          <h3
            style={{
              fontSize: "20px",
              fontWeight: 800,
              color: "#0f172a",
              margin: 0,
              letterSpacing: "-0.02em",
            }}
          >
            Today's journey
          </h3>

          <button
            type="button"
            aria-label="More information about today's journey"
            aria-expanded={showJourneyInfo}
            onClick={() => setShowJourneyInfo(!showJourneyInfo)}
            style={{
              width: "18px",
              height: "18px",
              padding: 0,
              borderRadius: "50%",
              border: "1.5px solid #94a3b8",
              background: showJourneyInfo ? "#e8406e" : "white",
              color: showJourneyInfo ? "white" : "#64748b",
              fontSize: "12px",
              fontWeight: 800,
              lineHeight: "16px",
              textAlign: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            i
          </button>
        </div>

        {showJourneyInfo && (
          <div
            style={{
              background: "#fff0f5",
              border: "1px solid #f0d6df",
              borderRadius: "10px",
              padding: "10px 12px",
              marginBottom: "16px",
              fontSize: "11px",
              color: "#64748b",
              lineHeight: 1.5,
            }}
          >
            Enter where you travelled from and where you travelled to today.
          </div>
        )}

        {/* SOURCE */}

        <div
          style={{
            marginBottom: "14px",
          }}
        >
          <p
            style={{
              fontSize: "13px",
              fontWeight: 700,
              color: "#0f172a",
              margin: "0 0 8px",
            }}
          >
            From
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "white",
              border: "2px solid #f0d6df",
              borderRadius: "14px",
              padding: "0 12px",
            }}
          >
            <span
              style={{
                fontSize: "18px",
                marginRight: "8px",
              }}
            >
              📍
            </span>

            <input
              type="text"
              value={userData.source}
              disabled={calculatingDistance}
              placeholder="Search starting location..."
              onChange={(event) => {
                setUserData({
                  ...userData,
                  source: event.target.value,
                  distanceKm: 0,
                  sourceLatitude: null,
                  sourceLongitude: null,
                  destinationLatitude: null,
                  destinationLongitude: null,
                });

                setDistanceError("");
              }}
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                padding: "13px 0",
                fontSize: "13px",
                color: "#0f172a",
                background: "transparent",
              }}
            />
          </div>
        </div>

        {/* DESTINATION */}

        <div
          style={{
            marginBottom: "16px",
          }}
        >
          <p
            style={{
              fontSize: "13px",
              fontWeight: 700,
              color: "#0f172a",
              margin: "0 0 8px",
            }}
          >
            To
          </p>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "white",
              border: "2px solid #f0d6df",
              borderRadius: "14px",
              padding: "0 12px",
            }}
          >
            <span
              style={{
                fontSize: "18px",
                marginRight: "8px",
              }}
            >
              🎯
            </span>

            <input
              type="text"
              value={userData.destination}
              disabled={calculatingDistance}
              placeholder="Search destination..."
              onChange={(event) => {
                setUserData({
                  ...userData,
                  destination: event.target.value,
                  distanceKm: 0,
                  sourceLatitude: null,
                  sourceLongitude: null,
                  destinationLatitude: null,
                  destinationLongitude: null,
                });

                setDistanceError("");
              }}
              style={{
                width: "100%",
                border: "none",
                outline: "none",
                padding: "13px 0",
                fontSize: "13px",
                color: "#0f172a",
                background: "transparent",
              }}
            />
          </div>
        </div>

        {/* CALCULATE DISTANCE BUTTON */}

        <button
          type="button"
          onClick={handleCalculateDistance}
          disabled={
            !userData.transport ||
            !userData.source.trim() ||
            !userData.destination.trim() ||
            calculatingDistance
          }
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "12px",
            border: "none",
            background:
              !userData.transport ||
              !userData.source.trim() ||
              !userData.destination.trim() ||
              calculatingDistance
                ? "#e2e8f0"
                : "#e8406e",
            color:
              !userData.transport ||
              !userData.source.trim() ||
              !userData.destination.trim() ||
              calculatingDistance
                ? "#94a3b8"
                : "white",
            fontSize: "13px",
            fontWeight: 700,
            cursor: "pointer",
            marginBottom: "14px",
          }}
        >
          {calculatingDistance
            ? "Calculating distance..."
            : "Calculate Distance"}
        </button>

        {/* ERROR MESSAGE */}

        {distanceError && (
          <div
            style={{
              background: "#fff0f0",
              border: "1px solid #f5c2c7",
              borderRadius: "12px",
              padding: "11px 12px",
              marginBottom: "12px",
              fontSize: "11px",
              color: "#b42318",
              lineHeight: 1.5,
            }}
          >
            {distanceError}
          </div>
        )}

        {/* DISTANCE RESULT */}

        {(userData.distanceKm > 0 || calculatingDistance) && (
          <div
            style={{
              background: "#fff0f5",
              border: "1px solid #f0d6df",
              borderRadius: "16px",
              padding: "16px",
            }}
          >
            {!calculatingDistance && userData.distanceKm > 0 && (
              <>
                {/* ONE-WAY DISTANCE */}

                <div
                  style={{
                    textAlign: "center",
                    padding: "4px 0 16px",
                  }}
                >
                  <p
                    style={{
                      fontSize: "12px",
                      color: "#64748b",
                      margin: "0 0 5px",
                    }}
                  >
                    One-way journey distance
                  </p>

                  <p
                    style={{
                      fontSize: "26px",
                      fontWeight: 800,
                      color: "#16835b",
                      margin: 0,
                      letterSpacing: "-0.02em",
                    }}
                  >
                    {userData.distanceKm.toFixed(1)} km
                  </p>
                </div>

                {/* NUMBER OF TRIPS */}

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                    marginBottom: "16px",
                  }}
                >
                  <p
                    style={{
                      fontSize: "14px",
                      fontWeight: 700,
                      color: "#0f172a",
                      margin: 0,
                    }}
                  >
                    Number of trips
                  </p>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      flexShrink: 0,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setUserData({
                          ...userData,
                          tripsToday: Math.max(
                            1,
                            userData.tripsToday - 1
                          ),
                        })
                      }
                      disabled={userData.tripsToday <= 1}
                      aria-label="Decrease number of trips"
                      style={{
                        width: "34px",
                        height: "34px",
                        borderRadius: "50%",
                        border: "1.5px solid #f0d6df",
                        background:
                          userData.tripsToday <= 1
                            ? "#f8f8f8"
                            : "white",
                        color:
                          userData.tripsToday <= 1
                            ? "#cbd5e1"
                            : "#e8406e",
                        fontSize: "20px",
                        fontWeight: 700,
                        cursor:
                          userData.tripsToday <= 1
                            ? "not-allowed"
                            : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      −
                    </button>

                    <span
                      style={{
                        minWidth: "20px",
                        textAlign: "center",
                        fontSize: "20px",
                        fontWeight: 800,
                        color: "#0f172a",
                      }}
                    >
                      {userData.tripsToday}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setUserData({
                          ...userData,
                          tripsToday: userData.tripsToday + 1,
                        })
                      }
                      aria-label="Increase number of trips"
                      style={{
                        width: "34px",
                        height: "34px",
                        borderRadius: "50%",
                        border: "1.5px solid #f0d6df",
                        background: "white",
                        color: "#e8406e",
                        fontSize: "20px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* TOTAL DISTANCE */}

                <div
                  style={{
                    background: "white",
                    borderRadius: "12px",
                    padding: "12px 14px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                  }}
                >
                  <p
                    style={{
                      fontSize: "12px",
                      fontWeight: 700,
                      color: "#64748b",
                      margin: 0,
                    }}
                  >
                    Total distance today
                  </p>

                  <p
                    style={{
                      fontSize: "20px",
                      fontWeight: 800,
                      color: "#16835b",
                      margin: 0,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {totalDistanceToday.toFixed(1)} km
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* FUEL TYPE */}

      {usesVehicle && (
        <div
          style={{
            marginBottom: "30px",
          }}
        >
          <p
            style={{
              fontSize: "20px",
              fontWeight: 700,
              color: "#0f172a",
              margin: "0 0 10px",
            }}
          >
            Fuel type
          </p>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
            }}
          >
            {FUELS.map((f) => {
              const sel = userData.fuelType === f.id;

              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() =>
                    setUserData({
                      ...userData,
                      fuelType: f.id,
                    })
                  }
                  style={{
                    padding: "9px 18px",
                    borderRadius: "99px",
                    border: `2px solid ${
                      sel ? "#e8406e" : "#f0d6df"
                    }`,
                    background: sel ? "#e8406e" : "white",
                    color: sel ? "white" : "#64748b",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.18s",
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* CONTINUE */}

      <div
        style={{
          marginTop: "auto",
          paddingTop: "8px",
        }}
      >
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
    </div>
  );
}
