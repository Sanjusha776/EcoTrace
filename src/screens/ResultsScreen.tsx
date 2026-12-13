
import { useEffect, useState } from "react";

import type {
  Screen,
  FootprintHistory,
  UserData,
} from "../types";

import {
  findBMTCRecommendations,
} from "../utils/bmtcRecommendations";

import type {
  RouteCandidate,
} from "../utils/bmtcRecommendations";

import {
  findMetroRecommendations,
} from "../utils/metroRecommendations";

import type {
  MetroCandidate,
} from "../utils/metroRecommendations";

interface Props {
  navigate: (s: Screen) => void;
  footprint: FootprintHistory;
  userData: UserData;
}

const CATS = [
  {
    key: "transport",
    icon: "🚗",
    label: "Transport",
    color: "#e8406e",
    track: "#fff0f5",
  },
  {
    key: "energy",
    icon: "⚡",
    label: "Energy",
    color: "#d97706",
    track: "#fffbea",
  },
  {
    key: "food",
    icon: "🥗",
    label: "Food",
    color: "#5b5fc7",
    track: "#eef2ff",
  },
  {
    key: "waste",
    icon: "♻️",
    label: "Waste Disposal",
    color: "#2fa86a",
    track: "#f0faf4",
  },
] as const;

function getInterp(total: number) {
  if (total <= 0) {
    return {
      emoji: "🌱",
      label: "Nothing recorded",
      color: "#2fa86a",
    };
  }

  if (total < 2.5) {
    return {
      emoji: "🌟",
      label: "Well below average",
      color: "#2fa86a",
    };
  }

  if (total < 4.5) {
    return {
      emoji: "📊",
      label: "Around average",
      color: "#d97706",
    };
  }

  if (total < 7) {
    return {
      emoji: "⚠️",
      label: "Above average",
      color: "#e8406e",
    };
  }

  return {
    emoji: "⬆️",
    label: "High",
    color: "#e8406e",
  };
}

function DonutSVG({
  footprint,
}: {
  footprint: FootprintHistory;
}) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;

  let offset = 0;

  const includedCats = CATS.filter((cat) =>
    footprint.activities.includes(cat.key),
  ).filter((cat) => footprint[cat.key] > 0);

  return (
    <svg width="120" height="120" viewBox="0 0 120 120">
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="#f0e8ec"
        strokeWidth="18"
      />

      {footprint.total > 0 &&
        includedCats.map((cat) => {
          const value = footprint[cat.key];

          const percentage = value / footprint.total;
          const dash = percentage * circumference;

          const element = (
            <circle
              key={cat.key}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={cat.color}
              strokeWidth="18"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={-offset}
              style={{
                transform: "rotate(-90deg)",
                transformOrigin: "60px 60px",
              }}
            />
          );

          offset += dash;

          return element;
        })}
    </svg>
  );
}

const TIPS: Record<
  string,
  {
    title: string;
    description: string;
    icon: string;
  }
> = {
  transport: {
    title: "Reduce travel emissions",
    description:
      "Use public transport, walk, cycle, or share rides when practical.",
    icon: "🚌",
  },

  energy: {
    title: "Use electricity wisely",
    description:
      "Switch to LED lighting and unplug devices when they are not in use.",
    icon: "💡",
  },

  food: {
    title: "Make lower-impact food choices",
    description:
      "Try more plant-based meals and reduce unnecessary food waste.",
    icon: "🌱",
  },

  waste: {
    title: "Reduce waste sent to landfill",
    description:
      "Separate recyclable materials, compost food scraps where possible, and avoid unnecessary disposable products.",
    icon: "♻️",
  },
};

export default function ResultsScreen({
  navigate,
  footprint,
  userData,
}: Props) {
  const interp = getInterp(footprint.total);

  const [bmtcRecommendations, setBmtcRecommendations] =
    useState<RouteCandidate[]>([]);

  const [bmtcLoading, setBmtcLoading] = useState(false);
  const [bmtcError, setBmtcError] = useState("");

  const [metroRecommendations, setMetroRecommendations] =
    useState<MetroCandidate[]>([]);

  const [metroLoading, setMetroLoading] = useState(false);
  const [metroError, setMetroError] = useState("");

  const showBusRecommendations =
    userData.transport === "car" ||
    userData.transport === "motorbike";

  // ==================================================
  // BMTC RECOMMENDATIONS
  // ==================================================

  useEffect(() => {
    const shouldFindRoutes =
      showBusRecommendations &&
      userData.sourceLatitude !== null &&
      userData.sourceLongitude !== null &&
      userData.destinationLatitude !== null &&
      userData.destinationLongitude !== null;

    if (!shouldFindRoutes) {
      setBmtcRecommendations([]);
      setBmtcLoading(false);
      setBmtcError("");
      return;
    }

    let cancelled = false;

    setBmtcLoading(true);
    setBmtcError("");
    setBmtcRecommendations([]);

    findBMTCRecommendations(
      userData.sourceLatitude!,
      userData.sourceLongitude!,
      userData.destinationLatitude!,
      userData.destinationLongitude!,
      2,
    )
      .then((results) => {
        if (!cancelled) {
          setBmtcRecommendations(results);
        }
      })
      .catch((error: unknown) => {
        console.error("BMTC recommendation error:", error);

        if (!cancelled) {
          setBmtcError(
            "Unable to load BMTC recommendations. Please check the local dataset files.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setBmtcLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    userData.transport,
    userData.sourceLatitude,
    userData.sourceLongitude,
    userData.destinationLatitude,
    userData.destinationLongitude,
  ]);

  // ==================================================
  // METRO RECOMMENDATIONS
  // ==================================================

  useEffect(() => {
    const shouldFindMetro =
      showBusRecommendations &&
      userData.sourceLatitude !== null &&
      userData.sourceLongitude !== null &&
      userData.destinationLatitude !== null &&
      userData.destinationLongitude !== null;

    if (!shouldFindMetro) {
      setMetroRecommendations([]);
      setMetroLoading(false);
      setMetroError("");
      return;
    }

    let cancelled = false;

    setMetroLoading(true);
    setMetroError("");
    setMetroRecommendations([]);

    findMetroRecommendations(
      userData.sourceLatitude!,
      userData.sourceLongitude!,
      userData.destinationLatitude!,
      userData.destinationLongitude!,
      2,
    )
      .then((results) => {
        if (!cancelled) {
          setMetroRecommendations(results);
        }
      })
      .catch((error: unknown) => {
        console.error("Metro recommendation error:", error);

        if (!cancelled) {
          setMetroError(
            "Unable to load metro recommendations. Please check the local metro dataset files.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setMetroLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [
    userData.transport,
    userData.sourceLatitude,
    userData.sourceLongitude,
    userData.destinationLatitude,
    userData.destinationLongitude,
  ]);

  // ==================================================
  // EMISSION CATEGORIES
  // ==================================================

  const includedCats = CATS.filter((cat) =>
    footprint.activities.includes(cat.key),
  );

  const categoriesWithEmissions = includedCats.filter(
    (cat) => footprint[cat.key] > 0,
  );

  const showWaste =
    footprint.activities.includes("waste");

  return (
    <div
      style={{
        height: "844px",
        background: "#fff5f8",
        overflowY: "auto",
        overflowX: "hidden",
        boxSizing: "border-box",
        paddingBottom: "160px",
        WebkitOverflowScrolling: "touch",
      }}
    >
      {/* ==================================================
          HERO / TOTAL FOOTPRINT
      ================================================== */}

      <div
        style={{
          background:
            "linear-gradient(150deg, #e8406e 0%, #f2739a 100%)",
          padding: "52px 24px 28px",
          borderRadius: "0 0 32px 32px",
          color: "white",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "-40px",
            right: "-40px",
            width: "170px",
            height: "170px",
            borderRadius: "50%",
            background: "rgba(255,255,255,0.07)",
          }}
        />

        <p
          style={{
            fontSize: "11px",
            fontWeight: 700,
            opacity: 0.75,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            margin: "0 0 12px",
          }}
        >
          Your Daily Footprint · {footprint.date}
        </p>

        <div
          style={{
            position: "relative",
            width: "120px",
            height: "120px",
            margin: "0 auto 10px",
          }}
        >
          <DonutSVG footprint={footprint} />

          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontSize: "24px",
                fontWeight: 800,
                lineHeight: 1,
              }}
            >
              {footprint.total.toFixed(2)}
            </span>

            <span
              style={{
                fontSize: "9px",
                opacity: 0.8,
                fontWeight: 600,
              }}
            >
              kg CO₂e
            </span>
          </div>
        </div>

        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            background: "rgba(255,255,255,0.2)",
            borderRadius: "99px",
            padding: "6px 16px",
            fontSize: "13px",
            fontWeight: 700,
          }}
        >
          {interp.emoji} {interp.label}
        </span>
      </div>

      {/* ==================================================
          MAIN REPORT CONTENT
      ================================================== */}

      <div style={{ padding: "18px 24px" }}>
        {/* INTERPRETATION */}

        <div
          style={{
            background: "white",
            borderRadius: "18px",
            padding: "14px 16px",
            marginBottom: "18px",
            display: "flex",
            gap: "12px",
            alignItems: "flex-start",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
          }}
        >
          <span style={{ fontSize: "26px", flexShrink: 0 }}>
            {interp.emoji}
          </span>

          <div>
            <p
              style={{
                fontSize: "13px",
                fontWeight: 700,
                color: interp.color,
                margin: "0 0 3px",
              }}
            >
              {interp.label}
            </p>

            <p
              style={{
                fontSize: "12px",
                color: "#64748b",
                margin: 0,
                lineHeight: 1.5,
              }}
            >
              {footprint.total <= 0
                ? "No carbon-emitting activities were recorded for this day. You can check in again whenever you have activities to record."
                : footprint.total < 2.5
                  ? "This was a lower-impact day. Small actions are adding up."
                  : footprint.total < 4.5
                    ? "This was a moderate-impact day. There are still simple ways to reduce it."
                    : "This was a higher-impact day. The tips below can help you reduce it."}
            </p>
          </div>
        </div>

        {/* ==================================================
            CARBON EMISSION BREAKDOWN
        ================================================== */}

        <h2
          style={{
            fontSize: "15px",
            fontWeight: 700,
            color: "#0f172a",
            margin: "0 0 10px",
          }}
        >
          Breakdown by category
        </h2>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            marginBottom: "20px",
          }}
        >
          {includedCats.length === 0 && (
            <div
              style={{
                background: "#f0faf4",
                border: "1.5px solid #b8e6d0",
                borderRadius: "16px",
                padding: "18px",
                textAlign: "center",
              }}
            >
              <p
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "#2fa86a",
                  margin: "0 0 3px",
                }}
              >
                No carbon emissions recorded
              </p>

              <p
                style={{
                  fontSize: "11px",
                  color: "#64748b",
                  margin: 0,
                }}
              >
                Your selected activities did not produce a calculated
                emissions value.
              </p>
            </div>
          )}

          {includedCats.map((cat) => {
            const value = footprint[cat.key];

            const percentage =
              footprint.total > 0
                ? Math.round((value / footprint.total) * 100)
                : 0;

            return (
              <div
                key={cat.key}
                style={{
                  background: "white",
                  borderRadius: "16px",
                  padding: "12px 14px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "8px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <div
                      style={{
                        width: "34px",
                        height: "34px",
                        borderRadius: "10px",
                        background: cat.track,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "16px",
                      }}
                    >
                      {cat.icon}
                    </div>

                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#0f172a",
                      }}
                    >
                      {cat.label}
                    </span>
                  </div>

                  <div>
                    <span
                      style={{
                        fontSize: "15px",
                        fontWeight: 800,
                        color: cat.color,
                      }}
                    >
                      {value.toFixed(2)} kg
                    </span>

                    <span
                      style={{
                        fontSize: "11px",
                        color: "#94a3b8",
                        marginLeft: "4px",
                      }}
                    >
                      ({percentage}%)
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    background: cat.track,
                    borderRadius: "99px",
                    height: "6px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${percentage}%`,
                      height: "100%",
                      background: cat.color,
                      borderRadius: "99px",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* ==================================================
            SEPARATE WASTE TRACKING
        ================================================== */}

        {showWaste && (
          <div style={{ marginBottom: "20px" }}>
            <h2
              style={{
                fontSize: "15px",
                fontWeight: 700,
                color: "#0f172a",
                margin: "0 0 10px",
              }}
            >
              Waste generated
            </h2>

            <div
              style={{
                background: "white",
                borderRadius: "16px",
                padding: "16px",
                display: "flex",
                alignItems: "center",
                gap: "13px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                border: "1px solid #b8e6d0",
              }}
            >
              <div
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "13px",
                  background: "#f0faf4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "22px",
                }}
              >
                ♻️
              </div>

              <div style={{ flex: 1 }}>
                <p
                  style={{
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#0f172a",
                    margin: "0 0 3px",
                  }}
                >
                  Your share of household waste
                </p>

                <p
                  style={{
                    fontSize: "11px",
                    color: "#64748b",
                    margin: 0,
                  }}
                >
                  Based on the number of bags entered
                </p>
              </div>

              <span
                style={{
                  fontSize: "19px",
                  fontWeight: 800,
                  color: "#2fa86a",
                  whiteSpace: "nowrap",
                }}
              >
                {(footprint.wasteKg ?? 0).toFixed(2)} kg
              </span>
            </div>

            <p
              style={{
                fontSize: "10px",
                color: "#94a3b8",
                margin: "7px 2px 0",
                lineHeight: 1.5,
              }}
            >
              This is your share of the physical waste generated.
              Estimated landfill-disposal emissions are included in
              the Waste Disposal category above. One bag is assumed
              to weigh 0.75 kg.
            </p>

            {userData.recycledToday === "yes" && (
              <p
                style={{
                  fontSize: "11px",
                  color: "#2fa86a",
                  margin: "6px 2px 0",
                }}
              >
                ✓ You reported recycling or separating waste today.
              </p>
            )}
          </div>
        )}

        {/* DONUT LEGEND */}

        {includedCats.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "20px",
            }}
          >
            {includedCats.map((cat) => (
              <div
                key={cat.key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                }}
              >
                <div
                  style={{
                    width: "10px",
                    height: "10px",
                    borderRadius: "3px",
                    background: cat.color,
                  }}
                />

                <span
                  style={{
                    fontSize: "11px",
                    color: "#64748b",
                  }}
                >
                  {cat.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* DISCLAIMER */}

        <p
          style={{
            fontSize: "11px",
            color: "#b8c0cc",
            margin: "0 0 22px",
            fontStyle: "italic",
          }}
        >
          * This daily carbon result includes estimated transport,
          energy, food and waste-disposal emissions. Waste-disposal
          emissions are simplified estimates attributed to the waste
          recorded for the day, not same-day methane measurements.
        </p>

        {/* ==================================================
            REDUCTION TIPS
        ================================================== */}

        {categoriesWithEmissions.length > 0 && (
          <div style={{ marginTop: "8px" }}>
            <h2
              style={{
                fontSize: "18px",
                fontWeight: 800,
                color: "#0f172a",
                margin: "0 0 10px",
              }}
            >
              🌱 How You Can Reduce It
            </h2>

            {categoriesWithEmissions.map((cat) => {
              const tip = TIPS[cat.key];

              if (!tip) return null;

              return (
                <div
                  key={cat.key}
                  style={{
                    background: "white",
                    borderRadius: "18px",
                    padding: "14px",
                    marginBottom: "10px",
                    display: "flex",
                    gap: "12px",
                    alignItems: "center",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                  }}
                >
                  <div
                    style={{
                      width: "42px",
                      height: "42px",
                      borderRadius: "13px",
                      background: cat.track,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "20px",
                      flexShrink: 0,
                    }}
                  >
                    {tip.icon}
                  </div>

                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#0f172a",
                        margin: "0 0 4px",
                      }}
                    >
                      {tip.title}
                    </p>

                    <p
                      style={{
                        fontSize: "11px",
                        color: "#64748b",
                        margin: 0,
                        lineHeight: 1.5,
                      }}
                    >
                      {tip.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ==================================================
            BMTC RECOMMENDATIONS
        ================================================== */}

        {showBusRecommendations && (
          <div style={{ marginTop: "18px", marginBottom: "14px" }}>
            <h2
              style={{
                fontSize: "17px",
                fontWeight: 800,
                color: "#0f172a",
                margin: "0 0 10px",
              }}
            >
              🚌 BMTC Bus Recommendations
            </h2>

            {bmtcLoading && (
              <div
                style={{
                  padding: "14px",
                  background: "white",
                  borderRadius: "14px",
                  fontSize: "12px",
                  color: "#64748b",
                }}
              >
                Finding suitable BMTC routes for your journey...
              </div>
            )}

            {bmtcError && (
              <div
                style={{
                  padding: "14px",
                  background: "#fff0f0",
                  borderRadius: "14px",
                  fontSize: "12px",
                  color: "#b91c1c",
                }}
              >
                {bmtcError}
              </div>
            )}

            {!bmtcLoading &&
              !bmtcError &&
              bmtcRecommendations.length === 0 && (
                <div
                  style={{
                    padding: "14px",
                    background: "white",
                    borderRadius: "14px",
                    fontSize: "12px",
                    color: "#64748b",
                  }}
                >
                  No direct BMTC route was found within 2 km of both
                  locations. Try a different journey or a larger
                  search radius.
                </div>
              )}

            {bmtcRecommendations.length > 0 && (
              <div
                style={{
                  padding: "16px",
                  background: "#f0faf5",
                  borderRadius: "18px",
                  border: "1px solid #b8e6d0",
                }}
              >
                <p
                  style={{
                    fontSize: "12px",
                    color: "#64748b",
                    margin: "0 0 12px",
                  }}
                >
                  Since you travelled by{" "}
                  {userData.transport === "car" ? "car" : "motorbike"},
                  EcoTrace found these BMTC routes near your journey.
                </p>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "9px",
                  }}
                >
                  {bmtcRecommendations.map((recommendation) => (
                    <div
                      key={`${recommendation.route}-${recommendation.directionId}-${recommendation.fromStop}-${recommendation.toStop}`}
                      style={{
                        background: "white",
                        borderRadius: "14px",
                        padding: "13px",
                        border: "1px solid #d8eee2",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "9px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "15px",
                            fontWeight: 800,
                            color: "#16835b",
                          }}
                        >
                          🚌 {recommendation.route}
                        </span>

                        <span
                          style={{
                            fontSize: "9px",
                            color: "#64748b",
                            background: "#f0faf5",
                            padding: "4px 7px",
                            borderRadius: "99px",
                          }}
                        >
                          {recommendation.totalWalkingDistanceKm?.toFixed(2) ?? "—"}
                          km walk
                        </span>
                      </div>

                      <p
                        style={{
                          fontSize: "10px",
                          color: "#94a3b8",
                          margin: "0 0 3px",
                          fontWeight: 600,
                        }}
                      >
                        BOARD AT
                      </p>

                      <p
                        style={{
                          fontSize: "12px",
                          color: "#334155",
                          margin: "0 0 3px",
                          fontWeight: 700,
                        }}
                      >
                        {recommendation.fromStop}
                      </p>

                      <p
                        style={{
                          fontSize: "10px",
                          color: "#64748b",
                          margin: "0 0 10px",
                        }}
                      >
                        {recommendation.fromStopDistanceKm?.toFixed(2) ?? "—"}
                        km from your starting point
                      </p>

                      <p
                        style={{
                          fontSize: "10px",
                          color: "#94a3b8",
                          margin: "0 0 3px",
                          fontWeight: 600,
                        }}
                      >
                        GET DOWN AT
                      </p>

                      <p
                        style={{
                          fontSize: "12px",
                          color: "#334155",
                          margin: 0,
                          fontWeight: 700,
                        }}
                      >
                        {recommendation.toStop}
                      </p>

                      <p
                        style={{
                          fontSize: "10px",
                          color: "#64748b",
                          margin: "3px 0 0",
                        }}
                      >
                        {recommendation.toStopDistanceKm?.toFixed(2) ?? "—"}
                        km from your destination
                      </p>
                    </div>
                  ))}
                </div>

                <p
                  style={{
                    fontSize: "9px",
                    color: "#94a3b8",
                    margin: "11px 0 0",
                    lineHeight: 1.4,
                  }}
                >
                  Suggestions are based on the available BMTC stop and
                  route dataset.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ==================================================
            METRO RECOMMENDATIONS
        ================================================== */}

        {showBusRecommendations && (
          <div style={{ marginTop: "18px", marginBottom: "14px" }}>
            <h2
              style={{
                fontSize: "17px",
                fontWeight: 800,
                color: "#0f172a",
                margin: "0 0 10px",
              }}
            >
              🚇 Namma Metro Recommendations
            </h2>

            {metroLoading && (
              <div
                style={{
                  padding: "14px",
                  background: "white",
                  borderRadius: "14px",
                  fontSize: "12px",
                  color: "#64748b",
                }}
              >
                Finding the best Namma Metro route...
              </div>
            )}

            {metroError && (
              <div
                style={{
                  padding: "14px",
                  background: "#fff0f0",
                  borderRadius: "14px",
                  fontSize: "12px",
                  color: "#b91c1c",
                }}
              >
                {metroError}
              </div>
            )}

            {!metroLoading &&
              !metroError &&
              metroRecommendations.length === 0 && (
                <div
                  style={{
                    padding: "14px",
                    background: "white",
                    borderRadius: "14px",
                    fontSize: "12px",
                    color: "#64748b",
                  }}
                >
                  No metro journey was found within 2 km of both
                  locations.
                </div>
              )}

            {metroRecommendations.length > 0 && (
              <div
                style={{
                  padding: "16px",
                  background: "#f1f5ff",
                  borderRadius: "18px",
                  border: "1px solid #d8e1ff",
                }}
              >
                {(() => {
                  const recommendation = metroRecommendations[0];

                  return (
                    <div
                      style={{
                        background: "white",
                        borderRadius: "14px",
                        padding: "14px",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "14px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "12px",
                            fontWeight: 700,
                            color: "#334155",
                          }}
                        >
                          Recommended journey
                        </span>

                        <span
                          style={{
                            fontSize: "10px",
                            color: "#64748b",
                            background: "#f1f5f9",
                            padding: "5px 8px",
                            borderRadius: "99px",
                          }}
                        >
                          {recommendation.totalWalkingDistanceKm?.toFixed(2) ?? "—"}
                          km walk
                        </span>
                      </div>

                      <p
                        style={{
                          fontSize: "10px",
                          color: "#94a3b8",
                          fontWeight: 700,
                          margin: "0 0 4px",
                        }}
                      >
                        BOARD AT
                      </p>

                      <p
                        style={{
                          fontSize: "14px",
                          fontWeight: 800,
                          color: "#334155",
                          margin: 0,
                        }}
                      >
                        {recommendation.fromStation}
                      </p>

                      <p
                        style={{
                          fontSize: "11px",
                          color: "#64748b",
                          margin: "3px 0 14px",
                        }}
                      >
                        {recommendation.fromStationDistanceKm?.toFixed(2) ?? "—"}
                        km from starting point
                      </p>

                      <div
                        style={{
                          borderLeft: "2px solid #e2e8f0",
                          marginLeft: "5px",
                          paddingLeft: "13px",
                          marginBottom: "14px",
                        }}
                      >
                        {recommendation.legs.map((leg, index) => (
                          <div
                            key={`${leg.line}-${index}`}
                            style={{ marginBottom: "12px" }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "7px",
                                marginBottom: "4px",
                              }}
                            >
                              <span
                                style={{
                                  width: "9px",
                                  height: "9px",
                                  borderRadius: "50%",
                                  background: leg.lineColor,
                                }}
                              />

                              <span
                                style={{
                                  fontSize: "12px",
                                  fontWeight: 800,
                                  color: "#334155",
                                }}
                              >
                                {leg.line} Line
                              </span>
                            </div>

                            <p
                              style={{
                                fontSize: "11px",
                                color: "#64748b",
                                margin: 0,
                                lineHeight: 1.5,
                              }}
                            >
                              {leg.fromStation} → {leg.toStation}
                            </p>

                            {index < recommendation.legs.length - 1 && (
                              <p
                                style={{
                                  fontSize: "11px",
                                  color: "#7c3aed",
                                  fontWeight: 700,
                                  margin: "6px 0 0",
                                }}
                              >
                                Change line at {leg.toStation}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>

                      <p
                        style={{
                          fontSize: "10px",
                          color: "#94a3b8",
                          fontWeight: 700,
                          margin: "0 0 4px",
                        }}
                      >
                        GET DOWN AT
                      </p>

                      <p
                        style={{
                          fontSize: "14px",
                          fontWeight: 800,
                          color: "#334155",
                          margin: 0,
                        }}
                      >
                        {recommendation.toStation}
                      </p>

                      <p
                        style={{
                          fontSize: "11px",
                          color: "#64748b",
                          margin: "3px 0 14px",
                        }}
                      >
                        {recommendation.toStationDistanceKm?.toFixed(2) ?? "—"}
                        km from destination
                      </p>

                      <div
                        style={{
                          borderTop: "1px solid #f1f5f9",
                          paddingTop: "11px",
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "11px",
                            color: "#64748b",
                          }}
                        >
                          Total stations
                        </span>

                        <span
                          style={{
                            fontSize: "12px",
                            fontWeight: 800,
                            color: "#334155",
                          }}
                        >
                          {recommendation.totalStations}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <p
                  style={{
                    fontSize: "9px",
                    color: "#94a3b8",
                    margin: "10px 0 0",
                    lineHeight: 1.5,
                  }}
                >
                  Based on the locally stored BMRCL dataset. Live train
                  timings are unavailable. Walking distances are
                  straight-line estimates.
                </p>
              </div>
            )}
          </div>
        )}

        {/* FINAL ACTION */}

        <button
          onClick={() => navigate("home")}
          style={{
            width: "100%",
            padding: "16px",
            marginTop: "14px",
            borderRadius: "16px",
            background: "linear-gradient(135deg, #2fa86a, #3db87a)",
            color: "white",
            fontSize: "15px",
            fontWeight: 700,
            border: "none",
            cursor: "pointer",
            boxShadow: "0 8px 22px rgba(47,168,106,0.3)",
          }}
        >
          Save Today&apos;s Report ✓
        </button>

        <div style={{ height: "120px" }} />
      </div>
    </div>
  );
}
