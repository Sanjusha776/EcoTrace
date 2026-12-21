import { Screen, FootprintHistory } from "../types";

interface Props {
  navigate: (s: Screen) => void;
  footprint: FootprintHistory | null;
}

const categories = [
  {
    key: "transport",
    icon: "🚗",
    label: "Transport",
    color: "#e8406e",
    bg: "#fff0f5",
  },
  {
    key: "energy",
    icon: "⚡",
    label: "Energy",
    color: "#d97706",
    bg: "#fffbea",
  },
  {
    key: "food",
    icon: "🥗",
    label: "Food",
    color: "#2fa86a",
    bg: "#f0faf4",
  },
  {
    key: "waste",
    icon: "♻️",
    label: "Waste",
    color: "#5b5fc7",
    bg: "#eef2ff",
  },
];

export default function HomeScreen({ navigate, footprint }: Props) {
  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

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
            "linear-gradient(160deg, #ffe4ef 0%, #fff5f8 100%)",
          padding: "56px 24px 22px",
          borderRadius: "0 0 32px 32px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <p
              style={{
                fontSize: "13px",
                color: "#94a3b8",
                margin: "0 0 2px",
              }}
            >
              {greeting} 👋
            </p>

            <h1
              style={{
                fontSize: "26px",
                fontWeight: 800,
                color: "#0f172a",
                margin: 0,
                letterSpacing: "-0.02em",
              }}
            >
              Your EcoTrace
            </h1>
          </div>

          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              background:
                "linear-gradient(135deg, #e8406e, #f2739a)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "20px",
              boxShadow:
                "0 4px 14px rgba(232,64,110,0.28)",
            }}
          >
            🌱
          </div>
        </div>

        <p
          style={{
            fontSize: "13px",
            color: "#64748b",
            margin: "10px 0 0",
            lineHeight: 1.55,
          }}
        >
          Track the{" "}
          <strong style={{ color: "#e8406e" }}>
            carbon impact
          </strong>{" "}
          of the activities that are part of your day.
        </p>
      </div>

      <div style={{ padding: "18px 24px 0" }}>

        {/* =====================================================
            LATEST FOOTPRINT
            Only shown AFTER the user has calculated a footprint.
        ===================================================== */}

        {footprint && (
          <div
            style={{
              background:
                "linear-gradient(135deg, #e8406e 0%, #f2739a 100%)",
              borderRadius: "24px",
              padding: "22px",
              marginBottom: "22px",
              boxShadow:
                "0 12px 36px rgba(232,64,110,0.28)",
              color: "white",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: "-24px",
                right: "-24px",
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.07)",
              }}
            />

            <p
              style={{
                fontSize: "11px",
                fontWeight: 700,
                opacity: 0.75,
                margin: "0 0 4px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              Latest result · {footprint.date}
            </p>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "6px",
                marginBottom: "12px",
              }}
            >
              <span
                style={{
                  fontSize: "56px",
                  fontWeight: 800,
                  lineHeight: 1,
                  letterSpacing: "-0.03em",
                }}
              >
                {footprint.total}
              </span>

              <div style={{ paddingBottom: "8px" }}>
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: 600,
                    opacity: 0.9,
                  }}
                >
                  kg CO₂e
                </div>

                <div
                  style={{
                    fontSize: "11px",
                    opacity: 0.65,
                  }}
                >
                  for this day
                </div>
              </div>
            </div>

            <div
              style={{
                background: "rgba(255,255,255,0.17)",
                borderRadius: "10px",
                padding: "9px 13px",
              }}
            >
              <p
                style={{
                  fontSize: "12px",
                  margin: 0,
                  fontWeight: 500,
                }}
              >
                {footprint.total < 3
                  ? "🌟 A lower-impact day — well done!"
                  : footprint.total < 5
                    ? "📊 A moderate-impact day"
                    : "🌿 See your personalised tips"}
              </p>
            </div>
          </div>
        )}

        {/* =====================================================
            CATEGORIES
        ===================================================== */}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "10px",
          }}
        >
          <h2
            style={{
              fontSize: "15px",
              fontWeight: 700,
              color: "#0f172a",
              margin: 0,
            }}
          >
            Categories
          </h2>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
            marginBottom: "20px",
          }}
        >
          {categories.map((cat) => {
            const included =
              footprint?.activities.includes(
                cat.key as
                  | "transport"
                  | "energy"
                  | "food"
                  | "waste",
              );

            const val =
              footprint && included
                ? (footprint[
                    cat.key as keyof FootprintHistory
                  ] as number)
                : null;

            return (
              <div
                key={cat.key}
                style={{
                  background: cat.bg,
                  borderRadius: "18px",
                  padding: "16px ",
                  minHeight: "145px",
                  boxShadow:
                    "0 2px 8px rgba(0,0,0,0.04)",
                }}
              >
                {/* Bigger emoji */}
                <div
                  style={{
                    width: "76px",
                    height: "76px",
                    borderRadius: "18px",
                    background: "rgba(255,255,255,0.78)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "52px",
                    marginBottom: "10px",
                    lineHeight: 1,
                  }}
                >
                  {cat.icon}
                </div>

                <p
                  style={{
                    fontSize: "12px",
                    fontWeight: 700,
                    color: "#0f172a",
                    margin: 0,
                  }}
                >
                  {cat.label}
                </p>

                {/* Only show a value when there is one.
                    No "Not recorded" text anymore. */}
                {val !== null && (
                  <p
                    style={{
                      fontSize: "16px",
                      fontWeight: 800,
                      color: cat.color,
                      margin: "3px 0 0",
                    }}
                  >
                    {val} kg
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* =====================================================
            ONE DAILY CHECK-IN BUTTON
        ===================================================== */}

        <button
          onClick={() => navigate("activities")}
          style={{
            width: "100%",
            padding: "16px",
            borderRadius: "16px",
            background: footprint
              ? "white"
              : "linear-gradient(135deg, #e8406e, #f2739a)",
            color: footprint ? "#e8406e" : "white",
            fontSize: "15px",
            fontWeight: 700,
            border: footprint
              ? "2px solid #f2c4d4"
              : "none",
            cursor: "pointer",
            boxShadow: footprint
              ? "none"
              : "0 8px 24px rgba(232,64,110,0.28)",
          }}
        >
          {footprint
            ? "Log Another Day"
            : "Start Daily Check-in"}
        </button>
      </div>
    </div>
  );
}