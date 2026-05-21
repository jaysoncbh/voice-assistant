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
import type { LoudnessData } from "../types/analysis";
import { closestPoint, filterByDomain } from "../utils/chartHelpers";

interface Props {
  data: LoudnessData;
  currentTime: number;
  zoomDomain: [number, number] | null;
}

export function LoudnessChart({ data, currentTime, zoomDomain }: Props) {
  const fullData = data.times.map((t, i) => ({
    time: parseFloat(t.toFixed(3)),
    db: parseFloat(data.db_values[i].toFixed(2)),
  }));
  
  const chartData = filterByDomain(fullData, zoomDomain);

  const marker = closestPoint(data.times, data.db_values, currentTime);

  return (
    <div style={{ marginBottom: 40 }}>
      <h3 style={{ color: "#aaa", marginBottom: 12, fontWeight: 500 }}>
        Loudness (dB)
      </h3>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={chartData} margin={{ top: 4, right: 16, bottom: 20, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#222" />
          <XAxis
            dataKey="time"
            type="number"
            domain={zoomDomain ?? ["dataMin", "dataMax"]}
            tick={{ fill: "#666", fontSize: 11 }}
            label={{ value: "Time (s)", position: "insideBottom", offset: -10, fill: "#555", fontSize: 11 }}
          />
          <YAxis tick={{ fill: "#666", fontSize: 11 }} domain={[-80, 0]} />
          <Tooltip
            contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 6 }}
            labelStyle={{ color: "#aaa" }}
            itemStyle={{ color: "#f5a623" }}
            formatter={(value) => `${value} dB`}
          />
          {/* Playhead */}
          <ReferenceLine
            x={parseFloat(currentTime.toFixed(3))}
            stroke="#ffffff"
            strokeWidth={1.5}
            strokeDasharray="4 3"
            strokeOpacity={0.6}
          />
          <Line
            type="monotone"
            dataKey="db"
            stroke="#f5a623"
            dot={false}
            strokeWidth={1.5}
            isAnimationActive={false}
          />
          {/* Live dot at current position */}
          {marker && (
            <ReferenceDot
              x={marker.time}
              y={marker.value}
              r={5}
              fill="#ffffff"
              stroke="#f5a623"
              strokeWidth={2}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
