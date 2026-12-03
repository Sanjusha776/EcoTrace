import {
  Screen,
  FootprintHistory,
  UserData,
} from "../App";

import {
  findBMTCRecommendations,
} from "../utils/bmtcRecommendations";

interface Props {
  navigate: (s: Screen) => void;
  footprint: FootprintHistory | null;
  userData: UserData;
}

const CAT_CONFIG: Record<
  string,
  {
    label: string;
    icon: string;
    color: string;
    bg: string;
    border: string;
  }
> = {
  transport: {
    label: "Transport",
    icon: "🚗",
    color: "#e8406e",
    bg: "#fff0f5",
    border: "#f2c4d4",
  },
  energy: {
    label: "Energy",
    icon: "⚡",
    color: "#d97706",
    bg: "#fffbea",
    border: "#fde68a",
  },
  food: {
    label: "Food",
    icon: "🥗",
    color: "#2fa86a",
    bg: "#f0faf4",
    border: "#b8e6d0",
  },
  waste: {
    label: "Waste",
    icon: "♻️",
    color: "#5b5fc7",
    bg: "#eef2ff",
    border: "#c7d2fe",
  },
};

const IMPACT: Record<
  string,
  {
    bg: string;
    color: string;
  }
> = {
  High: {
    bg: "#dcf5e7",
    color: "#2fa86a",
  },
  Medium: {
    bg: "#fef3c7",
    color: "#d97706",
  },
  Low: {
    bg: "#eef2ff",
    color: "#5b5fc7",
  },
};

const TIPS = [
  {
    icon: "🚌",
    title: "Use public transport",
    desc: "Switching to the bus or train a few days a week can noticeably reduce transport emissions.",
    save: "up to 0.7t",
    impact: "High" as const,
    cat: "transport",
  },
  {
    icon: "🚲",
    title: "Cycle short distances",
    desc: "Trips under 5 km by bike produce zero direct emissions.",
    save: "up to 0.4t",
    impact: "High" as const,
    cat: "transport",
  },
  {
    icon: "🚗",
    title: "Share car journeys",
    desc: "Carpooling halves the emissions per person per trip.",
    save: "up to 0.5t",
    impact: "Medium" as const,
    cat: "transport",
  },
  {
    icon: "💡",
    title: "Switch to LED lighting",
    desc: "LED bulbs use significantly less electricity than older bulb types.",
    save: "up to 0.1t",
    impact: "Low" as const,
    cat: "energy",
  },
  {
    icon: "🌡️",
    title: "Adjust your thermostat",
    desc: "Reducing heating by even 1°C can lower energy use noticeably.",
    save: "up to 0.2t",
    impact: "Medium" as const,
    cat: "energy",
  },
  {
    icon: "🔌",
    title: "Unplug idle devices",
    desc: "Chargers and appliances on standby draw power even when not in use.",
    save: "up to 0.05t",
    impact: "Low" as const,
    cat: "energy",
  },
  {
    icon: "🥦",
    title: "Try plant-based meals",
    desc: "Even one meat-free day a week reduces food-related emissions.",
    save: "up to 0.4t",
    impact: "High" as const,
    cat: "food",
  },
  {
    icon: "🛒",
    title: "Choose local, seasonal food",
    desc: "Food transported shorter distances tends to have a lower carbon cost.",
    save: "up to 0.2t",
    impact: "Medium" as const,
    cat: "food",
  },
  {
    icon: "🍱",
    title: "Reduce food waste",
    desc: "Planning meals and using leftovers avoids emissions from wasted food.",
    save: "up to 0.3t",
    impact: "Medium" as const,
    cat: "food",
  },
  {
    icon: "♻️",
    title: "Sort recycling correctly",
    desc: "Proper sorting reduces how much ends up in landfill or incineration.",
    save: "up to 0.1t",
    impact: "High" as const,
    cat: "waste",
  },
  {
    icon: "🌱",
    title: "Compost food scraps",
    desc: "Composting prevents methane emissions from organic waste in landfill.",
    save: "up to 0.08t",
    impact: "Medium" as const,
    cat: "waste",
  },
  {
    icon: "🛍️",
    title: "Use a reusable bag",
    desc: "A reusable bag used many times has a much lower footprint than single-use plastic.",
    save: "small saving",
    impact: "Low" as const,
    cat: "waste",
  },
];

export default function RecommendationsScreen({
  navigate,
  footprint,
  userData,
}: Props) {
  /*
   * Find BMTC alternatives using the same
   * source and destination coordinates
   * calculated on the Transport screen.
   */
  const bmtcRecommendations =
    userData.sourceLatitude !== null &&
    userData.sourceLongitude !== null &&
    userData.destinationLatitude !== null &&
    userData.destinationLongitude !== null
      ? findBMTCRecommendations(
          userData.sourceLatitude,
          userData.sourceLongitude,
          userData.destinationLatitude,
          userData.destinationLongitude,
        )
      : [];

  /*
   * Sort categories by emission value
   * (highest first).
   */
  const orderedCats: string[] = footprint
    ? (
        [
          "transport",
          "food",
          "energy",
          "waste",
        ] as string[]
      )
        .filter((category) =>
          footprint.activities.includes(
            category as
              | "transport"
              | "energy"
              | "food"
              | "waste",
          ),
        )
        .sort(
          (a, b) =>
            (footprint[
              b as keyof FootprintHistory
            ] as number) -
            (footprint[
              a as keyof FootprintHistory
            ] as number),
        )
    : [
        "transport",
        "food",
        "energy",
        "waste",
      ];

  /*
   * Take up to 2 tips per category.
   */
  const shown: typeof TIPS = [];

  orderedCats.forEach((cat) => {
    TIPS.filter(
      (t) => t.cat === cat,
    )
      .slice(0, 2)
      .forEach((t) =>
        shown.push(t),
      );
  });

  /*
   * Group displayed tips by category.
   */
  const grouped: Record<
    string,
    typeof TIPS
  > = {};

  shown.forEach((tip) => {
    if (!grouped[tip.cat]) {
      grouped[tip.cat] = [];
    }

    grouped[tip.cat].push(tip);
  });

  return (
    <div
      style={{
        minHeight: "844px",
        background: "#fff5f8",
        paddingBottom: "88px",
      }}
    >
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        style={{
          background:
            "linear-gradient(160deg, #edfaf3 0%, #fff5f8 100%)",
          padding: "52px 24px 22px",
          borderRadius:
            "0 0 32px 32px",
        }}
      >
        <div
          style={{
            fontSize: "40px",
            marginBottom: "6px",
          }}
        >
          🌿
        </div>

        <h1
          style={{
            fontSize: "24px",
            fontWeight: 800,
            color: "#0f172a",
            margin: "0 0 4px",
            letterSpacing:
              "-0.02em",
          }}
        >
          Green Tips
        </h1>

        <p
          style={{
            fontSize: "13px",
            color: "#64748b",
            margin: 0,
          }}
        >
          {footprint
            ? "Suggestions based on your largest emission areas."
            : "Practical steps anyone can take."}
        </p>
      </div>

      <div
        style={{
          padding: "16px 24px",
        }}
      >
        {/* =====================================================
            NOTE
        ===================================================== */}

        <div
          style={{
            background: "white",
            borderRadius: "14px",
            padding: "12px 14px",
            marginBottom: "16px",
            display: "flex",
            gap: "10px",
            alignItems:
              "flex-start",
            border:
              "1.5px solid #b8e6d0",
          }}
        >
          <span
            style={{
              fontSize: "18px",
              flexShrink: 0,
            }}
          >
            💬
          </span>

          <p
            style={{
              fontSize: "12px",
              color: "#2fa86a",
              margin: 0,
              lineHeight: 1.55,
            }}
          >
            You don't need to do
            everything at once.
            Picking even one or
            two of these habits
            can make a meaningful
            difference over time.
          </p>
        </div>

        {/* =====================================================
            TIPS GROUPED BY CATEGORY
        ===================================================== */}

        {orderedCats.map((cat) => {
          const cc = CAT_CONFIG[cat];
          const tips = grouped[cat];

          if (!tips?.length) {
            return null;
          }

          return (
            <div
              key={cat}
              style={{
                marginBottom: "20px",
              }}
            >
              {/* Category header */}

              <div
                style={{
                  display: "flex",
                  alignItems:
                    "center",
                  gap: "8px",
                  marginBottom: "8px",
                }}
              >
                <div
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "8px",
                    background:
                      cc.bg,
                    display:
                      "flex",
                    alignItems:
                      "center",
                    justifyContent:
                      "center",
                    fontSize: "14px",
                  }}
                >
                  {cc.icon}
                </div>

                <span
                  style={{
                    fontSize: "13px",
                    fontWeight: 700,
                    color:
                      cc.color,
                  }}
                >
                  {cc.label}
                </span>
              </div>

              <div
                style={{
                  display:
                    "flex",
                  flexDirection:
                    "column",
                  gap: "8px",
                }}
              >
                {tips.map(
                  (tip, i) => {
                    const imp =
                      IMPACT[
                        tip.impact
                      ];

                    return (
                      <div
                        key={i}
                        style={{
                          background:
                            "white",
                          borderRadius:
                            "16px",
                          padding:
                            "14px",
                          display:
                            "flex",
                          gap: "12px",
                          boxShadow:
                            "0 2px 8px rgba(0,0,0,0.04)",
                          borderLeft: `4px solid ${cc.color}`,
                        }}
                      >
                        <div
                          style={{
                            width:
                              "40px",
                            height:
                              "40px",
                            minWidth:
                              "40px",
                            borderRadius:
                              "11px",
                            background:
                              cc.bg,
                            display:
                              "flex",
                            alignItems:
                              "center",
                            justifyContent:
                              "center",
                            fontSize:
                              "20px",
                          }}
                        >
                          {tip.icon}
                        </div>

                        <div
                          style={{
                            flex: 1,
                          }}
                        >
                          <div
                            style={{
                              display:
                                "flex",
                              alignItems:
                                "center",
                              flexWrap:
                                "wrap",
                              gap: "6px",
                              marginBottom:
                                "3px",
                            }}
                          >
                            <span
                              style={{
                                fontSize:
                                  "13px",
                                fontWeight:
                                  700,
                                color:
                                  "#0f172a",
                              }}
                            >
                              {tip.title}
                            </span>

                            <span
                              style={{
                                fontSize:
                                  "9px",
                                fontWeight:
                                  700,
                                borderRadius:
                                  "99px",
                                padding:
                                  "2px 7px",
                                background:
                                  imp.bg,
                                color:
                                  imp.color,
                              }}
                            >
                              {tip.impact}{" "}
                              impact
                            </span>
                          </div>

                          <p
                            style={{
                              margin:
                                "0 0 6px",
                              fontSize:
                                "12px",
                              color:
                                "#64748b",
                              lineHeight:
                                1.5,
                            }}
                          >
                            {tip.desc}
                          </p>

                          <span
                            style={{
                              fontSize:
                                "11px",
                              fontWeight:
                                700,
                              color:
                                cc.color,
                              background:
                                cc.bg,
                              borderRadius:
                                "7px",
                              padding:
                                "2px 8px",
                            }}
                          >
                            Saves{" "}
                            {
                              tip.save
                            }
                            /yr
                          </span>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            </div>
          );
        })}

        {/* =====================================================
            BMTC RECOMMENDATION
        ===================================================== */}

        {(userData.transport ===
          "car" ||
          userData.transport ===
            "motorbike") &&
          bmtcRecommendations.length >
            0 && (
            <div
              style={{
                marginTop: "18px",
                marginBottom: "20px",
                padding: "16px",
                background:
                  "#f0faf5",
                borderRadius:
                  "18px",
                border:
                  "1px solid #d8eee2",
              }}
            >
              {/* BMTC heading */}

              <div
                style={{
                  display:
                    "flex",
                  alignItems:
                    "center",
                  gap: "10px",
                  marginBottom:
                    "6px",
                }}
              >
                <span
                  style={{
                    fontSize:
                      "24px",
                  }}
                >
                  🚌
                </span>

                <h3
                  style={{
                    fontSize:
                      "16px",
                    fontWeight:
                      800,
                    color:
                      "#0f172a",
                    margin: 0,
                  }}
                >
                  Try BMTC for
                  this journey
                </h3>
              </div>

              <p
                style={{
                  fontSize:
                    "11px",
                  color:
                    "#64748b",
                  margin:
                    "0 0 14px",
                  lineHeight:
                    1.5,
                }}
              >
                You travelled by{" "}
                {userData.transport ===
                "car"
                  ? "car"
                  : "motorbike"}{" "}
                today. Here are
                possible BMTC
                alternatives near
                your journey.
              </p>

              {/* Route cards */}

              <div
                style={{
                  display:
                    "flex",
                  flexDirection:
                    "column",
                  gap: "10px",
                }}
              >
                {bmtcRecommendations.map(
                  (recommendation) => (
                    <div
                      key={
                        recommendation.route
                      }
                      style={{
                        background:
                          "white",
                        borderRadius:
                          "14px",
                        padding:
                          "13px",
                        border:
                          "1px solid #d8eee2",
                      }}
                    >
                      <div
                        style={{
                          display:
                            "flex",
                          justifyContent:
                            "space-between",
                          alignItems:
                            "center",
                          marginBottom:
                            "8px",
                        }}
                      >
                        <span
                          style={{
                            fontSize:
                              "16px",
                            fontWeight:
                              800,
                            color:
                              "#16835b",
                          }}
                        >
                          🚌{" "}
                          {
                            recommendation.route
                          }
                        </span>

                        <span
                          style={{
                            fontSize:
                              "10px",
                            color:
                              "#64748b",
                          }}
                        >
                          {
                            recommendation.totalWalkingDistanceKm.toFixed(
                              1,
                            )
                          }{" "}
                          km walking
                        </span>
                      </div>

                      <p
                        style={{
                          fontSize:
                            "11px",
                          color:
                            "#334155",
                          margin:
                            "0 0 5px",
                          lineHeight:
                            1.5,
                        }}
                      >
                        <strong>
                          Board at:
                        </strong>{" "}
                        {
                          recommendation.fromStop
                        }
                      </p>

                      <p
                        style={{
                          fontSize:
                            "11px",
                          color:
                            "#334155",
                          margin: 0,
                          lineHeight:
                            1.5,
                        }}
                      >
                        <strong>
                          Get down at:
                        </strong>{" "}
                        {
                          recommendation.toStop
                        }
                      </p>
                    </div>
                  ),
                )}
              </div>

              {/* Data note */}

              <p
                style={{
                  fontSize:
                    "9px",
                  color:
                    "#94a3b8",
                  margin:
                    "12px 0 0",
                  lineHeight:
                    1.4,
                }}
              >
                Route suggestions
                are based on BMTC
                stop and route data
                available to
                EcoTrace.
              </p>
            </div>
          )}

        {/* =====================================================
            BACK TO RESULTS
        ===================================================== */}

        <button
          onClick={() =>
            navigate("results")
          }
          style={{
            width: "100%",
            padding: "15px",
            borderRadius: "16px",
            background: "white",
            color: "#e8406e",
            fontSize: "14px",
            fontWeight: 700,
            border:
              "2px solid #f2c4d4",
            cursor: "pointer",
            marginTop: "4px",
          }}
        >
          ← Back to Results
        </button>
      </div>
    </div>
  );
}