/**
 * ZoomControl.tsx
 *
 * A self-contained zoom and pan control using two range sliders.
 * Fully controlled by React state — no dependency on Recharts internals.
 *
 * The left slider sets the start of the visible window.
 * The right slider sets the end of the visible window.
 * Both are clamped so start < end with a minimum window of 5% of total duration.
 */

interface Props {
  duration: number;                                    // total audio length in seconds
  zoomDomain: [number, number] | null;                 // current zoom window, null = full view
  onZoomChange: (domain: [number, number]) => void;
  onReset: () => void;
}

const MIN_WINDOW = 0.5; // minimum zoom window in seconds

export function ZoomControl({ duration, zoomDomain, onZoomChange, onReset }: Props) {
  const start = zoomDomain ? zoomDomain[0] : 0;
  const end = zoomDomain ? zoomDomain[1] : duration;

  function handleStartChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newStart = parseFloat(e.target.value);
    // Clamp: start must be at least MIN_WINDOW before end
    const clampedStart = Math.min(newStart, end - MIN_WINDOW);
    onZoomChange([clampedStart, end]);
  }

  function handleEndChange(e: React.ChangeEvent<HTMLInputElement>) {
    const newEnd = parseFloat(e.target.value);
    // Clamp: end must be at least MIN_WINDOW after start
    const clampedEnd = Math.max(newEnd, start + MIN_WINDOW);
    onZoomChange([start, clampedEnd]);
  }

  const isZoomed = zoomDomain !== null;

  // Width of the highlighted selection bar as a percentage
  const selectionLeft = (start / duration) * 100;
  const selectionWidth = ((end - start) / duration) * 100;

  return (
    <div style={{
      marginBottom: 32,
      padding: "16px 20px",
      background: "#161616",
      border: "1px solid #222",
      borderRadius: 8,
    }}>
      {/* Header row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <span style={{ color: "#666", fontSize: 12 }}>
          Zoom &nbsp;
          <strong style={{ color: "#50e3c2" }}>
            {start.toFixed(2)}s – {end.toFixed(2)}s
          </strong>
          <span style={{ color: "#444", marginLeft: 8 }}>
            ({(end - start).toFixed(2)}s window)
          </span>
        </span>
        {isZoomed && (
          <button
            onClick={onReset}
            style={{
              padding: "4px 12px",
              background: "transparent",
              border: "1px solid #444",
              borderRadius: 6,
              color: "#aaa",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            Reset Zoom
          </button>
        )}
      </div>

      {/* Visual selection bar */}
      <div style={{
        position: "relative",
        height: 6,
        background: "#2a2a2a",
        borderRadius: 3,
        marginBottom: 14,
      }}>
        <div style={{
          position: "absolute",
          left: `${selectionLeft}%`,
          width: `${selectionWidth}%`,
          height: "100%",
          background: "#50e3c2",
          borderRadius: 3,
          opacity: 0.6,
        }} />
      </div>

      {/* Start slider */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
        <span style={{ color: "#555", fontSize: 11, width: 36, textAlign: "right" }}>Start</span>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.01}
          value={start}
          onChange={handleStartChange}
          style={{ flex: 1, accentColor: "#4f8ef7" }}
        />
        <span style={{ color: "#888", fontSize: 11, width: 40 }}>{start.toFixed(2)}s</span>
      </div>

      {/* End slider */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ color: "#555", fontSize: 11, width: 36, textAlign: "right" }}>End</span>
        <input
          type="range"
          min={0}
          max={duration}
          step={0.01}
          value={end}
          onChange={handleEndChange}
          style={{ flex: 1, accentColor: "#4f8ef7" }}
        />
        <span style={{ color: "#888", fontSize: 11, width: 40 }}>{end.toFixed(2)}s</span>
      </div>
    </div>
  );
}
