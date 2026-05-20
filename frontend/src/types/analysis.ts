// Shared TypeScript types matching the backend API response

export interface WaveformData {
  times: number[];
  amplitudes: number[];
}

export interface PitchData {
  times: number[];
  frequencies_hz: (number | null)[];
}

export interface LoudnessData {
  times: number[];
  db_values: number[];
}

export interface AnalysisResult {
  duration_seconds: number;
  sample_rate: number;
  waveform: WaveformData;
  pitch: PitchData;
  loudness: LoudnessData;
}
