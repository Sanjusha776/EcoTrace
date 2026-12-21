
import type { Screen } from "../types";

interface Props {
  screen: Screen;
  navigate: (s: Screen) => void;
}

const ITEMS = [
  {
    screen: "home" as Screen,
    label: "Home",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? "#e8406e" : "none"} stroke={active ? "#e8406e" : "#b8c0cc"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9,22 9,12 15,12 15,22" />
      </svg>
    ),
  },
  {
    screen: "results" as Screen,
    label: "Results",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#e8406e" : "#b8c0cc"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12,6 12,12 16,14" />
      </svg>
    ),
  },
  {
    screen: "weeklyReport" as Screen,
    label: "Weekly Report",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#e8406e" : "#b8c0cc"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <path d="M8 14h2v3H8zM14 14h2v3h-2z" />
      </svg>
    ),
  },
  {
    screen: "profile" as Screen,
    label: "Profile",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#e8406e" : "#b8c0cc"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export default function BottomNav({ screen, navigate }: Props) {
  return (
    <div
      className="absolute bottom-0 left-0 right-0 flex items-center justify-around"
      style={{
        height: "68px",
        background: "rgba(255,255,255,0.97)",
        borderTop: "1px solid rgba(232,64,110,0.08)",
        borderRadius: "0 0 40px 40px",
        paddingBottom: "6px",
      }}
    >
      {ITEMS.map((item) => {
        const active = screen === item.screen;

        return (
          <button
            key={item.screen}
            onClick={() => navigate(item.screen)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "8px 10px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "3px",
            }}
          >
            {item.icon(active)}

            <span
              style={{
                fontSize: "10px",
                fontWeight: active ? 700 : 500,
                color: active ? "#e8406e" : "#b8c0cc",
                transition: "color 0.18s",
                whiteSpace: "nowrap",
              }}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
