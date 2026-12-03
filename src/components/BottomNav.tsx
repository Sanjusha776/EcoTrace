import { Screen } from "../App";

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
    screen: "recommendations" as Screen,
    label: "Tips",
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={active ? "#e8406e" : "#b8c0cc"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a7 7 0 017 7c0 3.5-2.5 6-4 7.5V18a1 1 0 01-1 1h-4a1 1 0 01-1-1v-1.5C7.5 15 5 12.5 5 9a7 7 0 017-7z" />
        <line x1="9" y1="21" x2="15" y2="21" />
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
              background: "none", border: "none", cursor: "pointer",
              padding: "8px 16px",
              display: "flex", flexDirection: "column", alignItems: "center", gap: "3px",
            }}
          >
            {item.icon(active)}
            <span style={{
              fontSize: "10px",
              fontWeight: active ? 700 : 500,
              color: active ? "#e8406e" : "#b8c0cc",
              transition: "color 0.18s",
            }}>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
