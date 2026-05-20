import { useState, useRef, useEffect } from "react";
import { AudioUploader } from "./components/AudioUploader";
import { WaveformChart } from "./components/WaveformChart";
import { PitchChart } from "./components/PitchChart";
import { LoudnessChart } from "./components/LoudnessChart";
import { analyzeAudio } from "./services/api";
import type { AnalysisResult } from "./types/analysis";

export default function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);

  const audioRef = useRef<HTMLAudioElement>(null);
  const prevUrlRef = useRef<string | null>(null);

  // Revoke old object URL when a new file is loaded
  useEffect(() => {
    return () => {
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    };
  }, []);

  async function handleFileSelected(file: File) {
    // Clean up previous object URL
    if (prevUrlRef.current) {
      URL.revokeObjectURL(prevUrlRef.current);
    }
    const url = URL.createObjectURL(file);
    prevUrlRef.current = url;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setCurrentTime(0);
    setFileName(file.name);
    setAudioUrl(url);

    try {
      const data = await analyzeAudio(file);
      setResult(data);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to analyze audio.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  function handleTimeUpdate() {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0d0d0d",
        color: "#eee",
        fontFamily: "'Inter', 'Segoe UI', sans-serif",
        padding: "40px 24px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <h1 style={{ fontSize: 26, fontWeight: 600, marginBottom: 4, color: "#fff" }}>
          Voice Analyzer
        </h1>
        <p style={{ color: "#555", marginBottom: 32, fontSize: 14 }}>
          Stage 1 — Waveform · Pitch · Loudness
        </p>

        <AudioUploader onFileSelected={handleFileSelected} isLoading={isLoading} />

        {isLoading && (
          <p style={{ color: "#888", marginTop: 24, textAlign: "center" }}>
            Analyzing <strong>{fileName}</strong>...
          </p>
        )}

        {error && (
          <div
            style={{
              marginTop: 24,
              padding: "16px 20px",
              background: "#2a0f0f",
              border: "1px solid #5a1a1a",
              borderRadius: 8,
              color: "#f55",
              fontSize: 14,
            }}
          >
            {error}
          </div>
        )}

        {/* Audio player — shown as soon as file is selected */}
        {audioUrl && (
          <div
            style={{
              marginTop: 28,
              padding: "16px 20px",
              background: "#161616",
              border: "1px solid #222",
              borderRadius: 10,
            }}
          >
            <p style={{ color: "#666", fontSize: 12, marginBottom: 10 }}>
              {fileName}
            </p>
            <audio
              ref={audioRef}
              src={audioUrl}
              controls
              onTimeUpdate={handleTimeUpdate}
              onSeeked={handleTimeUpdate}
              style={{ width: "100%", accentColor: "#4f8ef7" }}
            />
          </div>
        )}

        {result && (
          <div style={{ marginTop: 32 }}>
            {/* Metadata row */}
            <div
              style={{
                display: "flex",
                gap: 24,
                marginBottom: 32,
                padding: "14px 20px",
                background: "#161616",
                borderRadius: 8,
                border: "1px solid #222",
                flexWrap: "wrap",
              }}
            >
              <span style={{ color: "#888", fontSize: 13 }}>
                Duration:{" "}
                <strong style={{ color: "#ccc" }}>
                  {result.duration_seconds.toFixed(2)}s
                </strong>
              </span>
              <span style={{ color: "#888", fontSize: 13 }}>
                Sample Rate:{" "}
                <strong style={{ color: "#ccc" }}>{result.sample_rate} Hz</strong>
              </span>
              <span style={{ color: "#888", fontSize: 13 }}>
                Playhead:{" "}
                <strong style={{ color: "#4f8ef7" }}>{currentTime.toFixed(2)}s</strong>
              </span>
            </div>

            <WaveformChart data={result.waveform} currentTime={currentTime} />
            <PitchChart data={result.pitch} currentTime={currentTime} />
            <LoudnessChart data={result.loudness} currentTime={currentTime} />
          </div>
        )}
      </div>
    </div>
  );
}
