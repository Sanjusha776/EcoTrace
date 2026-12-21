
import {
  Screen,
  FootprintHistory,
  UserData,
} from "../types";

interface Props {
  navigate: (s: Screen) => void;
  history: FootprintHistory[];
  userData: UserData;
}

export default function ProfileScreen({
  navigate,
  history,
  userData,
}: Props) {
  const latest = history[0];
  const prev = history[1];

  const rawDiff =
    latest && prev
      ? latest.total - prev.total
      : null;

  const improved =
    rawDiff !== null && rawDiff < 0;

  return (
    <div
      style={{
        minHeight: "844px",
        background: "#fff5f8",
        paddingBottom: "88px",
      }}
    >
      {/* HEADER */}

      <div
        style={{
          background:
            "linear-gradient(160deg, #ffe4ef 0%, #fff5f8 100%)",
          padding: "52px 24px 24px",
          borderRadius: "0 0 32px 32px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
          }}
        >
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "50%",
              background:
                "linear-gradient(135deg, #e8406e, #f2739a)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              boxShadow: "0 6px 16px rgba(232,64,110,0.26)",
            }}
          >
            🌱
          </div>

          <div>
            <h1
              style={{
                fontSize: "22px",
                fontWeight: 800,
                color: "#0f172a",
                margin: 0,
                letterSpacing: "-0.01em",
              }}
            >
              My Profile
            </h1>

            <p
              style={{
                fontSize: "12px",
                color: "#94a3b8",
                margin: "2px 0 0",
              }}
            >
              {userData.ageGroup
                ? `${userData.ageGroup} · ${
                    userData.location || "Location not set"
                  }`
                : "Your daily carbon activity journal"}
            </p>
          </div>
        </div>
      </div>

      <div style={{ padding: "18px 24px" }}>
        {/* DAY-TO-DAY COMPARISON */}

        {rawDiff !== null && (
          <div
            style={{
              background: improved ? "#f0faf4" : "#fff0f5",
              border: `2px solid ${
                improved ? "#b8e6d0" : "#f2c4d4"
              }`,
              borderRadius: "18px",
              padding: "14px 16px",
              marginBottom: "18px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <span style={{ fontSize: "32px" }}>
              {improved ? "📉" : "📈"}
            </span>

            <div>
              <p
                style={{
                  margin: 0,
                  fontSize: "15px",
                  fontWeight: 800,
                  color: improved ? "#2fa86a" : "#e8406e",
                }}
              >
                {improved
                  ? `−${Math.abs(rawDiff).toFixed(2)} kg`
                  : `+${Math.abs(rawDiff).toFixed(2)} kg`}{" "}
                from last entry
              </p>

              <p
                style={{
                  margin: "2px 0 0",
                  fontSize: "12px",
                  color: "#64748b",
                }}
              >
                {improved
                  ? "A lighter day — keep it up!"
                  : "Every day is different. Keep tracking."}
              </p>
            </div>
          </div>
        )}

        {/* DAILY HISTORY */}

        <h2
          style={{
            fontSize: "15px",
            fontWeight: 700,
            color: "#0f172a",
            margin: "0 0 10px",
          }}
        >
          Daily History
        </h2>

        {history.length === 0 ? (
          <div
            style={{
              background: "white",
              borderRadius: "18px",
              padding: "32px 20px",
              textAlign: "center",
              border: "2px dashed #f2c4d4",
              marginBottom: "18px",
            }}
          >
            <div style={{ fontSize: "40px", marginBottom: "8px" }}>
              📊
            </div>

            <p
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color: "#0f172a",
                margin: "0 0 4px",
              }}
            >
              No history yet
            </p>

            <p
              style={{
                fontSize: "13px",
                color: "#94a3b8",
                margin: 0,
              }}
            >
              Log a day to start tracking your footprint.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
              marginBottom: "18px",
            }}
          >
            {history.map((entry, i) => {
              const maxVal = Math.max(
                1,
                ...history.map((h) => h.total),
              );

              const barPct =
                (entry.total / maxVal) * 100;

              const isLatest = i === 0;

              return (
                <div
                  key={`${entry.date}-${i}`}
                  style={{
                    background: "white",
                    borderRadius: "16px",
                    padding: "13px 14px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                    border: isLatest
                      ? "2px solid #f2c4d4"
                      : "2px solid transparent",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      marginBottom: "9px",
                    }}
                  >
                    <div
                      style={{
                        width: "38px",
                        height: "38px",
                        borderRadius: "10px",
                        background: isLatest
                          ? "#fff0f5"
                          : "#f8fafc",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "18px",
                      }}
                    >
                      🌍
                    </div>

                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "13px",
                            fontWeight: 700,
                            color: "#0f172a",
                          }}
                        >
                          {new Intl.DateTimeFormat("en-GB", {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }).format(new Date(`${entry.date}T12:00:00`))}
                        </span>

                        <span
                          style={{
                            fontSize: "16px",
                            fontWeight: 800,
                            color: isLatest
                              ? "#e8406e"
                              : "#94a3b8",
                          }}
                        >
                          {entry.total.toFixed(2)} kg CO₂e
                        </span>
                      </div>

                      {/* EMISSION CATEGORY VALUES */}

                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "8px",
                          marginTop: "5px",
                        }}
                      >
                        {entry.activities.includes("transport") && (
                          <span
                            style={{
                              fontSize: "10px",
                              color: "#94a3b8",
                            }}
                          >
                            🚗 {entry.transport.toFixed(2)} kg
                          </span>
                        )}

                        {entry.activities.includes("energy") && (
                          <span
                            style={{
                              fontSize: "10px",
                              color: "#94a3b8",
                            }}
                          >
                            ⚡ {entry.energy.toFixed(2)} kg
                          </span>
                        )}

                        {entry.activities.includes("food") && (
                          <span
                            style={{
                              fontSize: "10px",
                              color: "#94a3b8",
                            }}
                          >
                            🥗 {entry.food.toFixed(2)} kg
                          </span>
                        )}

                        {entry.activities.length === 0 && (
                          <span
                            style={{
                              fontSize: "10px",
                              color: "#94a3b8",
                            }}
                          >
                            Nothing recorded
                          </span>
                        )}
                      </div>

                      {/* WASTE QUANTITY - SEPARATE */}

                      {entry.activities.includes("waste") && (
                        <div
                          style={{
                            marginTop: "7px",
                            padding: "7px 9px",
                            background: "#f4f3ff",
                            borderRadius: "9px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "10px",
                              color: "#5b5fc7",
                              fontWeight: 600,
                            }}
                          >
                            ♻️ Waste generated
                          </span>

                          <span
                            style={{
                              fontSize: "11px",
                              color: "#5b5fc7",
                              fontWeight: 800,
                            }}
                          >
                            {(entry.wasteKg ?? 0).toFixed(2)} kg
                          </span>
                        </div>
                      )}
                    </div>

                    {isLatest && (
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: 700,
                          background: "#fff0f5",
                          color: "#e8406e",
                          borderRadius: "99px",
                          padding: "3px 9px",
                        }}
                      >
                        Latest
                      </span>
                    )}
                  </div>

                  {/* MINI COMPARISON BAR */}

                  <div
                    style={{
                      background: "#f1f5f9",
                      borderRadius: "99px",
                      height: "4px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${barPct}%`,
                        height: "100%",
                        background: isLatest
                          ? "#e8406e"
                          : "#cbd5e1",
                        borderRadius: "99px",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* QUICK ACTIONS */}

        <h2
          style={{
            fontSize: "15px",
            fontWeight: 700,
            color: "#0f172a",
            margin: "0 0 10px",
          }}
        >
          Quick Actions
        </h2>

        <div
          style={{
            background: "white",
            borderRadius: "16px",
            overflow: "hidden",
            boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
          }}
        >
          {[
            {
              icon: "＋",
              label: "Log Today's Activities",
              sub: "Choose what applies today",
              fn: () => navigate("activities"),
            },
            {
              icon: "📊",
              label: "View My Results",
              sub: "See your latest score",
              fn: () => navigate("results"),
            },
          ].map((item, i, arr) => (
            <button
              key={item.label}
              onClick={item.fn}
              style={{
                width: "100%",
                padding: "13px 14px",
                background: "none",
                border: "none",
                borderBottom:
                  i < arr.length - 1
                    ? "1px solid #f8fafc"
                    : "none",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                textAlign: "left",
              }}
            >
              <div
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "10px",
                  background: "#fff5f8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "18px",
                }}
              >
                {item.icon}
              </div>

              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#0f172a",
                  }}
                >
                  {item.label}
                </div>

                <div
                  style={{
                    fontSize: "11px",
                    color: "#94a3b8",
                  }}
                >
                  {item.sub}
                </div>
              </div>

              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9,18 15,12 9,6" />
              </svg>
            </button>
          ))}
        </div>

        <p
          style={{
            textAlign: "center",
            fontSize: "11px",
            color: "#b8c0cc",
            marginTop: "20px",
          }}
        >
          EcoTrace · College Project
        </p>
      </div>
    </div>
  );
}
