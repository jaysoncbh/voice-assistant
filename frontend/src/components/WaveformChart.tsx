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
import type { WaveformData } from "../types/analysis";

interface Props {
  data: WaveformData;
  currentTime: number;
}

// Find the closest data point to the given time
function closestPoint(
  times: number[],
  values: number[],
  time: number
): { time: number; value: number } | null {
  if (times.length === 0) return null;
  let idx = 0;
  let minDiff = Math.abs(times[0] - time);
  for (let i = 1; i < times.length; i++) {
    const diff = Math.abs(times[i] - time);
    if (diff < minDiff) { minDiff = diff; idx = i; }
  }
  return { time: parseFloat(times[idx].toFixed(3)), value: values[idx] };
}

export function WaveformChart({ data, currentTime }: Props) {
  const chartData = data.times.map((t, i) => ({
    time: parseFloat(t.toFixed(3)),
    amplitude: parseFloat(data.amplitudes[i].toFixed(4)),
  }));

  const marker = closestPoint(data.times, data.amplitudes, currentTime);

  return (
    <div style={{ marginBottom: 40 }}>
      <h3 style={{ color: "#aaa", marginBottom: 12, fontWeight: 500 }}>
        Waveform
      </h3>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={chartData} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#222" />
          <XAxis
            dataKey="time"
            label={{ value: "Time (s)", position: "insideBottomRight", offset: -10, fill: "#666" }}
            tick={{ fill: "#666", fontSize: 11 }}
          />
          <YAxis tick={{ fill: "#666", fontSize: 11 }} domain={[-1, 1]} />
          <Tooltip
            contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 6 }}
            labelStyle={{ color: "#aaa" }}
            itemStyle={{ color: "#4f8ef7" }}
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
            dataKey="amplitude"
            stroke="#4f8ef7"
            dot={false}
            strokeWidth={1}
            isAnimationActive={false}
          />
          {/* Live dot at current position */}
          {marker && (
            <ReferenceDot
              x={marker.time}
              y={marker.value}
              r={5}
              fill="#ffffff"
              stroke="#4f8ef7"
              strokeWidth={2}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
