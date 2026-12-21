
import { useMemo, useState } from "react";
import type { FootprintHistory } from "../types";

interface Props {
  history: FootprintHistory[];
}

interface WeekData {
  key: string;
  startDate: Date;
  endDate: Date;
  records: FootprintHistory[];
}

export default function WeeklyReportScreen({ history }: Props) {
  // Get Monday of the week containing a date.
  const getMonday = (date: Date) => {
    const monday = new Date(date);
    monday.setHours(12, 0, 0, 0);

    const day = monday.getDay();
    const difference = day === 0 ? -6 : 1 - day;

    monday.setDate(monday.getDate() + difference);
    return monday;
  };

  const formatDate = (date: Date) =>
    date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    });

  const formatDateKey = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // Group every historical record by its Monday-Sunday week.
  const weeklyGroups = useMemo(() => {
    const groups = new Map<string, WeekData>();

    history.forEach((entry) => {
      const date = new Date(`${entry.date}T12:00:00`);

      if (Number.isNaN(date.getTime())) return;

      const monday = getMonday(date);
      const key = formatDateKey(monday);

      if (!groups.has(key)) {
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);

        groups.set(key, {
          key,
          startDate: monday,
          endDate: sunday,
          records: [],
        });
      }

      groups.get(key)!.records.push(entry);
    });

    return Array.from(groups.values()).sort(
      (a, b) => b.startDate.getTime() - a.startDate.getTime()
    );
  }, [history]);

  // Default to the current week if it has records.
  const currentWeekKey = formatDateKey(getMonday(new Date()));

  const [selectedWeekKey, setSelectedWeekKey] = useState<string | null>(
    null
  );

  const selectedWeek =
    weeklyGroups.find((week) => week.key === selectedWeekKey) ??
    weeklyGroups.find((week) => week.key === currentWeekKey) ??
    weeklyGroups[0];

  const weeklyRecords = selectedWeek?.records ?? [];

  // Weekly total.
  const total = weeklyRecords.reduce(
    (sum, entry) => sum + entry.total,
    0
  );

  // Average across all seven days of the selected week.
  const average = total / 7;

  // Category totals.
  const categories = [
    {
      name: "Transport",
      value: weeklyRecords.reduce((sum, e) => sum + e.transport, 0),
      color: "#e8406e",
      icon: "🚗",
    },
    {
      name: "Energy",
      value: weeklyRecords.reduce((sum, e) => sum + e.energy, 0),
      color: "#f2ae45",
      icon: "⚡",
    },
    {
      name: "Food",
      value: weeklyRecords.reduce((sum, e) => sum + e.food, 0),
      color: "#62b58a",
      icon: "🥗",
    },
    {
      name: "Waste",
      value: weeklyRecords.reduce((sum, e) => sum + e.waste, 0),
      color: "#8885cf",
      icon: "♻️",
    },
  ];

  // Create Monday-Sunday daily totals.
  const days = selectedWeek
    ? Array.from({ length: 7 }, (_, index) => {
        const date = new Date(selectedWeek.startDate);
        date.setDate(selectedWeek.startDate.getDate() + index);

        const dateString = formatDateKey(date);

        const dayTotal = weeklyRecords
          .filter((entry) => entry.date === dateString)
          .reduce((sum, entry) => sum + entry.total, 0);

        return {
          date,
          total: dayTotal,
        };
      })
    : [];

  const maxDaily = Math.max(
    1,
    ...days.map((day) => day.total)
  );

  const hasRecords = weeklyRecords.length > 0;

  const largestCategory = [...categories]
    .sort((a, b) => b.value - a.value)
    .find((category) => category.value > 0);

  return (
    <div
      style={{
        minHeight: "844px",
        background: "#fff5f8",
        padding: "48px 22px 110px",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      {/* HEADER */}
      <div style={{ marginBottom: "22px" }}>
        <p
          style={{
            color: "#e8406e",
            fontSize: "12px",
            fontWeight: 700,
            margin: "0 0 5px",
          }}
        >
          YOUR PROGRESS
        </p>

        <h1
          style={{
            fontSize: "25px",
            fontWeight: 800,
            color: "#0f172a",
            margin: 0,
          }}
        >
          Weekly Report 📊
        </h1>

        <p
          style={{
            fontSize: "12px",
            color: "#94a3b8",
            marginTop: "6px",
          }}
        >
          Review your carbon footprint over time.
        </p>
      </div>

      {/* WEEK SELECTOR */}
      {weeklyGroups.length > 0 && (
        <div
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "16px",
            marginBottom: "18px",
            boxShadow: "0 3px 12px rgba(0,0,0,0.03)",
          }}
        >
          <label
            htmlFor="week-selector"
            style={{
              display: "block",
              fontSize: "12px",
              fontWeight: 700,
              color: "#334155",
              marginBottom: "10px",
            }}
          >
            Select a week
          </label>

          <select
            id="week-selector"
            value={selectedWeek?.key ?? ""}
            onChange={(event) =>
              setSelectedWeekKey(event.target.value)
            }
            style={{
              width: "100%",
              padding: "13px",
              borderRadius: "13px",
              border: "2px solid #e6a500",
              background: "#fff5f8",
              color: "#0f172a",
              fontSize: "13px",
              fontWeight: 600,
              outline: "none",
              fontFamily: "inherit",
            }}
          >
            {weeklyGroups.map((week) => (
              <option key={week.key} value={week.key}>
                {formatDate(week.startDate)} – {formatDate(week.endDate)}
              </option>
            ))}
          </select>

          <p
            style={{
              fontSize: "10px",
              color: "#94a3b8",
              margin: "9px 0 0",
            }}
          >
            {weeklyGroups.length} week(s) with recorded data
          </p>
        </div>
      )}

      {!hasRecords ? (
        <div
          style={{
            background: "white",
            borderRadius: "20px",
            padding: "35px 20px",
            textAlign: "center",
            border: "1px dashed #f2c4d4",
          }}
        >
          <div style={{ fontSize: "42px" }}>🌱</div>

          <h3 style={{ color: "#0f172a", fontSize: "16px" }}>
            No weekly data yet
          </h3>

          <p
            style={{
              color: "#94a3b8",
              fontSize: "12px",
              lineHeight: 1.6,
            }}
          >
            Start recording your daily activities to see
            your weekly carbon footprint report here.
          </p>
        </div>
      ) : (
        <>
          {/* TOTAL FOOTPRINT CARD */}
          <div
            style={{
              background:
                "linear-gradient(135deg, #e8406e, #f47d9f)",
              borderRadius: "22px",
              padding: "23px",
              color: "white",
              marginBottom: "14px",
              boxShadow: "0 8px 20px rgba(232,64,110,0.15)",
            }}
          >
            <p
              style={{
                fontSize: "12px",
                margin: 0,
                opacity: 0.9,
              }}
            >
              Total carbon footprint this week
            </p>

            <h2
              style={{
                fontSize: "34px",
                fontWeight: 800,
                margin: "8px 0 0",
              }}
            >
              {total.toFixed(2)}
              <span style={{ fontSize: "14px", fontWeight: 500 }}>
                {" "}kg CO₂e
              </span>
            </h2>
          </div>

          {/* AVERAGE EMISSIONS CARD */}
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "20px",
              marginBottom: "18px",
              boxShadow: "0 3px 12px rgba(0,0,0,0.03)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <p
                style={{
                  fontSize: "12px",
                  color: "#64748b",
                  margin: "0 0 7px",
                  fontWeight: 600,
                }}
              >
                Average daily emissions
              </p>

              <h2
                style={{
                  fontSize: "27px",
                  fontWeight: 800,
                  color: "#0f172a",
                  margin: 0,
                }}
              >
                {average.toFixed(2)}
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "#64748b",
                  }}
                >
                  {" "}kg CO₂e / day
                </span>
              </h2>
            </div>

            <div
              style={{
                width: "44px",
                height: "44px",
                borderRadius: "14px",
                background: "#fff0f4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "22px",
                flexShrink: 0,
              }}
            >
              📊
            </div>
          </div>

          {/* DAILY BREAKDOWN */}
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "18px",
              marginBottom: "18px",
              boxShadow: "0 3px 12px rgba(0,0,0,0.03)",
            }}
          >
            <h3
              style={{
                fontSize: "15px",
                color: "#0f172a",
                margin: "0 0 18px",
                fontWeight: 800,
              }}
            >
              Daily Breakdown
            </h3>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-between",
                height: "145px",
                gap: "7px",
              }}
            >
              {days.map((day) => {
                const height =
                  day.total > 0
                    ? Math.max(5, (day.total / maxDaily) * 105)
                    : 3;

                return (
                  <div
                    key={day.date.toISOString()}
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      height: "100%",
                      gap: "7px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "9px",
                        color: "#64748b",
                      }}
                    >
                      {day.total > 0
                        ? day.total.toFixed(1)
                        : "–"}
                    </span>

                    <div
                      style={{
                        height: `${height}px`,
                        width: "100%",
                        maxWidth: "27px",
                        background:
                          day.total > 0 ? "#e8406e" : "#f1f5f9",
                        borderRadius: "7px 7px 3px 3px",
                      }}
                    />

                    <span
                      style={{
                        fontSize: "9px",
                        color: "#94a3b8",
                      }}
                    >
                      {day.date.toLocaleDateString("en-GB", {
                        weekday: "short",
                      })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CATEGORY BREAKDOWN */}
          <div
            style={{
              background: "white",
              borderRadius: "20px",
              padding: "18px",
              marginBottom: "18px",
            }}
          >
            <h3
              style={{
                fontSize: "15px",
                color: "#0f172a",
                margin: "0 0 18px",
                fontWeight: 800,
              }}
            >
              Category Breakdown
            </h3>

            {categories.map((category) => {
              const percentage =
                total > 0
                  ? (category.value / total) * 100
                  : 0;

              return (
                <div
                  key={category.name}
                  style={{ marginBottom: "17px" }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "7px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        color: "#334155",
                      }}
                    >
                      {category.icon} {category.name}
                    </span>

                    <span
                      style={{
                        fontSize: "11px",
                        color: "#64748b",
                        fontWeight: 600,
                      }}
                    >
                      {category.value.toFixed(2)} kg
                    </span>
                  </div>

                  <div
                    style={{
                      height: "7px",
                      background: "#f1f5f9",
                      borderRadius: "20px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${percentage}%`,
                        height: "100%",
                        background: category.color,
                        borderRadius: "20px",
                      }}
                    />
                  </div>

                  <p
                    style={{
                      fontSize: "10px",
                      color: "#94a3b8",
                      margin: "4px 0 0",
                      textAlign: "right",
                    }}
                  >
                    {percentage.toFixed(1)}%
                  </p>
                </div>
              );
            })}
          </div>

          {/* WEEKLY SUMMARY */}
          <div
            style={{
              background: "#eaf8f0",
              borderRadius: "18px",
              padding: "17px",
            }}
          >
            <h3
              style={{
                color: "#267b50",
                fontSize: "14px",
                margin: "0 0 7px",
                fontWeight: 800,
              }}
            >
              🌿 Your weekly summary
            </h3>

            <p
              style={{
                fontSize: "12px",
                color: "#477b60",
                lineHeight: 1.6,
                margin: 0,
              }}
            >
              {largestCategory
                ? `${largestCategory.name} is your largest emission category this week. Focus on reducing this area to make a bigger difference.`
                : "Keep recording your activities to understand your emissions better."}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
