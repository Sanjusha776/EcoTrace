import { useState } from "react"
import stopsData from "../../data/ecotrace_bmtc_stops_cleaned.json"

interface BusStop {
  id: string
  name: string
  latitude: number | null
  longitude: number | null
  trips: number | null
  boothcode: string
  routes: Record<string, number>
}

interface Props {
  label: string
  value: string
  onSelect: (stopName: string) => void
}

export default function BusStopSearch({
  label,
  value,
  onSelect,
}: Props) {
  const [query, setQuery] = useState(value)
  const [showResults, setShowResults] = useState(false)

  const stops = stopsData as BusStop[]

  const results = stops
    .filter((stop) =>
      stop.name.toLowerCase().includes(query.toLowerCase()),
    )
    .slice(0, 8)

  function handleSelect(stopName: string) {
    setQuery(stopName)
    setShowResults(false)
    onSelect(stopName)
  }

  return (
    <div
      style={{
        marginBottom: "16px",
        position: "relative",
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
        {label}
      </p>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          background: "white",
          border: showResults
            ? "2px solid #e8406e"
            : "2px solid #f0d6df",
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
          🚌
        </span>

        <input
          type="text"
          value={query}
          placeholder="Search BMTC stop..."
          onChange={(event) => {
            setQuery(event.target.value)
            setShowResults(true)
            onSelect("")
          }}
          onFocus={() => setShowResults(true)}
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

      {showResults && query.trim().length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "76px",
            left: 0,
            right: 0,
            background: "white",
            border: "1px solid #f0d6df",
            borderRadius: "14px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
            zIndex: 20,
            overflow: "hidden",
          }}
        >
          {results.length > 0 ? (
            results.map((stop, index) => (
              <button
                key={`${stop.id}-${index}`}
                type="button"
                onClick={() => handleSelect(stop.name)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  border: "none",
                  borderBottom:
                    index < results.length - 1
                      ? "1px solid #f7e4e9"
                      : "none",
                  background: "white",
                  padding: "12px 14px",
                  cursor: "pointer",
                }}
              >
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "#0f172a",
                  }}
                >
                  {stop.name}
                </div>

                <div
                  style={{
                    fontSize: "11px",
                    color: "#94a3b8",
                    marginTop: "3px",
                  }}
                >
                  {stop.trips ?? 0} BMTC trips
                </div>
              </button>
            ))
          ) : (
            <div
              style={{
                padding: "16px",
                fontSize: "12px",
                color: "#64748b",
              }}
            >
              No BMTC stop found.
            </div>
          )}
        </div>
      )}
    </div>
  )
}