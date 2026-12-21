
import { useState } from "react";
import type { Activity, Screen } from "../types";
import BackButton from "../components/BackButton";
import ContinueButton from "../components/ContinueButton";

interface Props {
  navigate: (screen: Screen) => void;
  selected: Activity[];
  setSelected: (activities: Activity[]) => void;
  entryDate: string;
  setEntryDate: (date: string) => void;
  onContinue: () => void;
  onFinishEmpty: () => void;
}

const ACTIVITIES: {
  id: Activity;
  icon: string;
  name: string;
  description: string;
}[] = [
  {
    id: "transport",
    icon: "🚗",
    name: "Transportation",
    description: "Did you travel today?",
  },
  {
    id: "energy",
    icon: "⚡",
    name: "Energy",
    description: "Electricity & cooking",
  },
  {
    id: "food",
    icon: "🍽️",
    name: "Food",
    description: "What did you eat today?",
  },
  {
    id: "waste",
    icon: "♻️",
    name: "Waste",
    description: "Did you produce or manage waste?",
  },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const today = new Date();
today.setHours(0, 0, 0, 0);

const todayString = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

export default function ActivitiesScreen({
  navigate,
  selected,
  setSelected,
  entryDate,
  setEntryDate,
  onContinue,
  onFinishEmpty,
}: Props) {
  const [showEmptyChoice, setShowEmptyChoice] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  const [selectedDate, setSelectedDate] = useState(entryDate);

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const date = new Date(`${entryDate}T12:00:00`);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });

  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${entryDate}T12:00:00`));

  const monthLabel = calendarMonth.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  const firstDay = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1,
  ).getDay();

  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0,
  ).getDate();

  const toggle = (activity: Activity) => {
    setShowEmptyChoice(false);

    setSelected(
      selected.includes(activity)
        ? selected.filter((item) => item !== activity)
        : [...selected, activity],
    );
  };

  const handleContinue = () => {
    if (selected.length === 0) {
      setShowEmptyChoice(true);
    } else {
      onContinue();
    }
  };

  const openCalendar = () => {
    setSelectedDate(entryDate);

    const date = new Date(`${entryDate}T12:00:00`);

    setCalendarMonth(
      new Date(date.getFullYear(), date.getMonth(), 1),
    );

    setShowCalendar(true);
  };

  const applyDate = () => {
    setEntryDate(selectedDate);
    setShowCalendar(false);
  };

  const changeMonth = (amount: number) => {
    setCalendarMonth(
      new Date(
        calendarMonth.getFullYear(),
        calendarMonth.getMonth() + amount,
        1,
      ),
    );
  };

  const formatDay = (day: number) => {
    const year = calendarMonth.getFullYear();
    const month = String(calendarMonth.getMonth() + 1).padStart(2, "0");
    const date = String(day).padStart(2, "0");

    return `${year}-${month}-${date}`;
  };

  return (
    <div
      style={{
        minHeight: "844px",
        background: "#fff5f8",
        padding: "52px 24px 32px",
        position: "relative",
      }}
    >
      <BackButton onClick={() => navigate("home")} />

      {/* DATE HEADER */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "18px",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "11px",
              fontWeight: 700,
              color: "#e8406e",
              margin: "0 0 2px",
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            Daily check-in
          </p>

          <p
            style={{
              fontSize: "13px",
              fontWeight: 600,
              color: "#64748b",
              margin: 0,
            }}
          >
            {formattedDate}
          </p>
        </div>

        <button
          type="button"
          onClick={openCalendar}
          style={{
            background: "white",
            border: "1.5px solid #f0d6df",
            borderRadius: "11px",
            padding: "10px 13px",
            fontSize: "12px",
            fontWeight: 700,
            color: "#e8406e",
            cursor: "pointer",
          }}
        >
          Change date
        </button>
      </div>

      {/* CALENDAR POPUP */}
      {showCalendar && (
        <div
          style={{
            position: "absolute",
            top: "125px",
            left: "24px",
            right: "24px",
            zIndex: 20,
            background: "white",
            borderRadius: "20px",
            padding: "18px",
            boxShadow: "0 12px 35px rgba(15,23,42,0.16)",
            border: "1px solid #f0d6df",
          }}
        >
          {/* Calendar heading */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "18px",
            }}
          >
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              style={{
                border: "none",
                background: "#fff5f8",
                borderRadius: "10px",
                width: "34px",
                height: "34px",
                fontSize: "20px",
                color: "#e8406e",
                cursor: "pointer",
              }}
            >
              ‹
            </button>

            <span
              style={{
                fontSize: "16px",
                fontWeight: 800,
                color: "#0f172a",
              }}
            >
              {monthLabel}
            </span>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              disabled={
                calendarMonth.getFullYear() === today.getFullYear() &&
                calendarMonth.getMonth() === today.getMonth()
              }
              style={{
                border: "none",
                background: "#fff5f8",
                borderRadius: "10px",
                width: "34px",
                height: "34px",
                fontSize: "20px",
                color: "#e8406e",
                cursor: "pointer",
                opacity:
                  calendarMonth.getFullYear() === today.getFullYear() &&
                  calendarMonth.getMonth() === today.getMonth()
                    ? 0.3
                    : 1,
              }}
            >
              ›
            </button>
          </div>

          {/* Weekday labels */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              textAlign: "center",
              marginBottom: "8px",
            }}
          >
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                style={{
                  fontSize: "10px",
                  fontWeight: 700,
                  color: "#94a3b8",
                  padding: "5px 0",
                }}
              >
                {day}
              </span>
            ))}
          </div>

          {/* Calendar dates */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "5px 2px",
            }}
          >
            {Array.from({ length: firstDay }).map((_, index) => (
              <div key={`empty-${index}`} />
            ))}

            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const dateString = formatDay(day);

              const isSelected = selectedDate === dateString;
              const isToday = todayString === dateString;
              const isFuture = dateString > todayString;

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isFuture}
                  onClick={() => setSelectedDate(dateString)}
                  style={{
                    height: "38px",
                    borderRadius: "50%",
                    border: isToday && !isSelected
                      ? "1.5px solid #e8406e"
                      : "1.5px solid transparent",
                    background: isSelected
                      ? "#2fa86a"
                      : "transparent",
                    color: isSelected
                      ? "white"
                      : isFuture
                        ? "#d1d5db"
                        : "#334155",
                    fontSize: "12px",
                    fontWeight: isSelected || isToday ? 800 : 500,
                    cursor: isFuture ? "not-allowed" : "pointer",
                    opacity: isFuture ? 0.4 : 1,
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Selected date */}
          <div
            style={{
              background: "#fff0f5",
              borderRadius: "10px",
              padding: "10px",
              marginTop: "16px",
              textAlign: "center",
            }}
          >
            <p
              style={{
                fontSize: "10px",
                color: "#e8406e",
                margin: "0 0 3px",
              }}
            >
              Selected date
            </p>

            <p
              style={{
                fontSize: "13px",
                fontWeight: 700,
                color: "#e8406e",
                margin: 0,
              }}
            >
              {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
                "en-GB",
                {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                },
              )}
            </p>
          </div>

          {/* Actions */}
          <div
            style={{
              display: "flex",
              gap: "9px",
              marginTop: "14px",
            }}
          >
            <button
              type="button"
              onClick={() => setShowCalendar(false)}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: "11px",
                border: "1.5px solid #f0d6df",
                background: "white",
                color: "#64748b",
                fontWeight: 700,
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={applyDate}
              style={{
                flex: 1,
                padding: "12px",
                borderRadius: "11px",
                border: "none",
                background: "#e8406e",
                color: "white",
                fontWeight: 700,
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              Apply date
            </button>
          </div>
        </div>
      )}

      {/* MAIN HEADING */}
      <h1
        style={{
          fontSize: "27px",
          fontWeight: 800,
          color: "#0f172a",
          margin: "0 0 3px",
          letterSpacing: "-0.025em",
        }}
      >
        Today's Activities
      </h1>

      <p
        style={{
          fontSize: "12px",
          color: "#64748b",
          lineHeight: 1.55,
          margin: "0 0 18px",
        }}
      >
        Select the activities you want to include.
      </p>

      {/* ACTIVITIES */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          marginBottom: "18px",
        }}
      >
        {ACTIVITIES.map((activity) => {
          const isSelected = selected.includes(activity.id);

          return (
            <button
              key={activity.id}
              onClick={() => toggle(activity.id)}
              aria-pressed={isSelected}
              style={{
                padding: "15px",
                borderRadius: "18px",
                border: `2px solid ${
                  isSelected ? "#e8406e" : "#f0d6df"
                }`,
                background: isSelected ? "#fff0f5" : "white",
                display: "flex",
                alignItems: "center",
                gap: "13px",
                textAlign: "left",
                cursor: "pointer",
                boxShadow: isSelected
                  ? "0 5px 16px rgba(232,64,110,0.1)"
                  : "0 2px 8px rgba(15,23,42,0.03)",
              }}
            >
              <span
                style={{
                  width: "44px",
                  height: "44px",
                  borderRadius: "13px",
                  background: isSelected ? "white" : "#fff8fa",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "23px",
                }}
              >
                {activity.icon}
              </span>

              <span style={{ flex: 1 }}>
                <span
                  style={{
                    display: "block",
                    fontSize: "14px",
                    fontWeight: 700,
                    color: isSelected ? "#e8406e" : "#0f172a",
                  }}
                >
                  {activity.name}
                </span>

                <span
                  style={{
                    display: "block",
                    fontSize: "11px",
                    color: "#94a3b8",
                    marginTop: "2px",
                  }}
                >
                  {activity.description}
                </span>
              </span>

              <span
                style={{
                  width: "23px",
                  height: "23px",
                  borderRadius: "8px",
                  border: `2px solid ${
                    isSelected ? "#e8406e" : "#e3cbd3"
                  }`,
                  background: isSelected ? "#e8406e" : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isSelected && (
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 12 12"
                    fill="none"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="2,6 5,9 10,3" />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* EMPTY DAY OPTION */}
      {showEmptyChoice && (
        <div
          style={{
            background: "#f0faf4",
            border: "1.5px solid #b8e6d0",
            borderRadius: "16px",
            padding: "14px",
            marginBottom: "14px",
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
            Nothing to record today? That's okay.
          </p>

          <p
            style={{
              fontSize: "11px",
              color: "#64748b",
              margin: "0 0 11px",
            }}
          >
            A quiet day is still part of your journey.
          </p>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={onFinishEmpty}
              style={{
                flex: 1,
                padding: "9px",
                borderRadius: "10px",
                border: "none",
                background: "#2fa86a",
                color: "white",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Finish for today
            </button>

            <button
              onClick={() => setShowEmptyChoice(false)}
              style={{
                flex: 1,
                padding: "9px",
                borderRadius: "10px",
                border: "1.5px solid #b8e6d0",
                background: "white",
                color: "#2fa86a",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Select activities
            </button>
          </div>
        </div>
      )}

      <ContinueButton
        onClick={handleContinue}
        disabled={false}
      />
    </div>
  );
}
