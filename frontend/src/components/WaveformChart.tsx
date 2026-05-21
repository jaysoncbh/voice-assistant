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
import { closestPoint, filterByDomain } from "../utils/chartHelpers";

interface Props {
  data: WaveformData;
  currentTime: number;
  zoomDomain: [number, number] | null;
}

export function WaveformChart({ data, currentTime, zoomDomain }: Props) {
  const fullData = data.times.map((t, i) => ({
    time: parseFloat(t.toFixed(3)),
    amplitude: parseFloat(data.amplitudes[i].toFixed(4)),
  }));
  
  const chartData = filterByDomain(fullData, zoomDomain);

  const marker = closestPoint(data.times, data.amplitudes, currentTime);

  return (
    <div style={{ marginBottom: 40 }}>
      <h3 style={{ color: "#aaa", marginBottom: 12, fontWeight: 500 }}>
        Waveform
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
          <YAxis tick={{ fill: "#666", fontSize: 11 }} domain={[-1, 1]} />
          <Tooltip
            contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 6 }}
            labelStyle={{ color: "#aaa" }}
            itemStyle={{ color: "#4f8ef7" }}
          />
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
