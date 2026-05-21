/**
 * chartHelpers.ts
 *
 * Shared utility functions for chart components.
 * All functions are pure — no side effects, no state.
 */

export interface ChartPoint {
  time: number;
  value: number;
}

/**
 * Filter an array of {time, ...} objects to only those within [start, end].
 * Used by all charts to clip data to the current zoom window.
 */
export function filterByDomain<T extends { time: number }>(
  data: T[],
  domain: [number, number] | null
): T[] {
  if (!domain) return data;
  const [start, end] = domain;
  return data.filter((d) => d.time >= start && d.time <= end);
}

/**
 * Find the data point closest in time to the given playback position.
 * Used by WaveformChart and LoudnessChart.
 *
 * Returns null if the data arrays are empty.
 */
export function closestPoint(
  times: number[],
  values: number[],
  time: number
): ChartPoint | null {
  if (times.length === 0) return null;

  let idx = 0;
  let minDiff = Math.abs(times[0] - time);

  for (let i = 1; i < times.length; i++) {
    const diff = Math.abs(times[i] - time);
    if (diff < minDiff) {
      minDiff = diff;
      idx = i;
    }
  }

  return {
    time: parseFloat(times[idx].toFixed(3)),
    value: values[idx],
  };
}

/**
 * Find the closest voiced (non-null) pitch point to the given playback position.
 * Used by PitchChart. Skips unvoiced (null) frames entirely.
 *
 * Returns null if no voiced frames exist.
 */
export function closestVoicedPoint(
  times: number[],
  freqs: (number | null)[],
  time: number
): ChartPoint | null {
  let idx = -1;
  let minDiff = Infinity;

  for (let i = 0; i < times.length; i++) {
    if (freqs[i] === null) continue;
    const diff = Math.abs(times[i] - time);
    if (diff < minDiff) {
      minDiff = diff;
      idx = i;
    }
  }

  if (idx === -1) return null;

  return {
    time: parseFloat(times[idx].toFixed(3)),
    value: parseFloat((freqs[idx] as number).toFixed(2)),
  };
}
