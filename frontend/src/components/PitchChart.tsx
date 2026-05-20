import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
} from "recharts";
import type { PitchData } from "../types/analysis";

interface Props {
  data: PitchData;
  currentTime: number;
}

// Find the closest voiced point to the given time
function closestVoicedPoint(
  times: number[],
  freqs: (number | null)[],
  time: number
): { time: number; value: number } | null {
  let idx = -1;
  let minDiff = Infinity;
  for (let i = 0; i < times.length; i++) {
    if (freqs[i] === null) continue;
    const diff = Math.abs(times[i] - time);
    if (diff < minDiff) { minDiff = diff; idx = i; }
  }
  if (idx === -1) return null;
  return {
    time: parseFloat(times[idx].toFixed(3)),
    value: parseFloat((freqs[idx] as number).toFixed(2)),
  };
}

export function PitchChart({ data, currentTime }: Props) {
  const chartData = data.times.map((t, i) => ({
    time: parseFloat(t.toFixed(3)),
    frequency: data.frequencies_hz[i] !== null
      ? parseFloat((data.frequencies_hz[i] as number).toFixed(2))
      : null,
  }));

  const marker = closestVoicedPoint(data.times, data.frequencies_hz, currentTime);

  return (
    <div style={{ marginBottom: 40 }}>
      <h3 style={{ color: "#aaa", marginBottom: 12, fontWeight: 500 }}>
        Pitch (Hz)
      </h3>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={chartData} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#222" />
          <XAxis
            dataKey="time"
            label={{ value: "Time (s)", position: "insideBottomRight", offset: -10, fill: "#666" }}
            tick={{ fill: "#666", fontSize: 11 }}
          />
          <YAxis tick={{ fill: "#666", fontSize: 11 }} domain={[50, 1000]} />
          <Tooltip
            contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 6 }}
            labelStyle={{ color: "#aaa" }}
            itemStyle={{ color: "#50e3c2" }}
            formatter={(value) => value !== null ? `${value} Hz` : "unvoiced"}
          />
          {/* Playhead vertical line */}
          <ReferenceLine
            x={parseFloat(currentTime.toFixed(3))}
            stroke="#ffffff"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            strokeOpacity={0.6}
          />
          <Line
            type="monotone"
            dataKey="frequency"
            stroke="#50e3c2"
            dot={false}
            strokeWidth={1.5}
            connectNulls={false}
            isAnimationActive={false}
          />
          {/* Live dot at current voiced position */}
          {marker && (
            <ReferenceDot
              x={marker.time}
              y={marker.value}
              r={5}
              fill="#ffffff"
              stroke="#50e3c2"
              strokeWidth={2}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
