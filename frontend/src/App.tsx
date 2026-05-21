import { useState, useRef, useEffect } from "react";
import { AudioUploader } from "./components/AudioUploader";
import { MicrophoneRecorder } from "./components/MicrophoneRecorder";
import { WaveformChart } from "./components/WaveformChart";
import { PitchChart } from "./components/PitchChart";
import { LoudnessChart } from "./components/LoudnessChart";
import { ZoomControl } from "./components/ZoomControl";
import { analyzeAudio } from "./services/api";
import type { AnalysisResult } from "./types/analysis";

export default function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [inputMode, setInputMode] = useState<"upload" | "record">("upload");

  // Shared zoom state — null means full duration (no zoom)
  const [zoomDomain, setZoomDomain] = useState<[number, number] | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);
  const prevUrlRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);

  // Revoke old object URL and cancel rAF when component unmounts
  useEffect(() => {
    return () => {
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // requestAnimationFrame loop for 60fps playhead updates
  const updateTime = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
    rafRef.current = requestAnimationFrame(updateTime);
  };

  function handlePlay() {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(updateTime);
    }
  }

  function handlePause() {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    // Final sync when paused
    if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
  }

  function handleSeek() {
    // Sync time immediately when user drags the native audio slider
    if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
  }

  async function handleFileSelected(file: File) {
    if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    const url = URL.createObjectURL(file);
    prevUrlRef.current = url;

    setIsLoading(true);
    setError(null);
    setResult(null);
    setCurrentTime(0);
    setZoomDomain(null); // reset zoom on new file
    setFileName(file.name);
    setAudioUrl(url);

    try {
      const data = await analyzeAudio(file);
      setResult(data);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to analyze audio.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  // Called by ZoomControl sliders
  function handleZoomChange(domain: [number, number]) {
    setZoomDomain(domain);
  }

  // Reset zoom back to full duration
  function handleResetZoom() {
    setZoomDomain(null);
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
          Stage 3 — Live Microphone Recording · Waveform · Pitch · Loudness
        </p>

        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <button
            onClick={() => setInputMode("upload")}
            style={{
              flex: 1,
              padding: "10px",
              background: inputMode === "upload" ? "#4f8ef7" : "#222",
              color: "#fff",
              border: "1px solid #333",
              borderRadius: 6,
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            Upload File
          </button>
          <button
            onClick={() => setInputMode("record")}
            style={{
              flex: 1,
              padding: "10px",
              background: inputMode === "record" ? "#4f8ef7" : "#222",
              color: "#fff",
              border: "1px solid #333",
              borderRadius: 6,
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            Record Audio
          </button>
        </div>

        {inputMode === "upload" ? (
          <AudioUploader onFileSelected={handleFileSelected} isLoading={isLoading} />
        ) : (
          <MicrophoneRecorder onRecordComplete={handleFileSelected} isLoading={isLoading} />
        )}

        {isLoading && (
          <p style={{ color: "#888", marginTop: 24, textAlign: "center" }}>
            Analyzing <strong>{fileName}</strong>...
          </p>
        )}

        {error && (
          <div style={{
            marginTop: 24,
            padding: "16px 20px",
            background: "#2a0f0f",
            border: "1px solid #5a1a1a",
            borderRadius: 8,
            color: "#f55",
            fontSize: 14,
          }}>
            {error}
          </div>
        )}

        {/* Audio player */}
        {audioUrl && (
          <div style={{
            marginTop: 28,
            padding: "16px 20px",
            background: "#161616",
            border: "1px solid #222",
            borderRadius: 10,
          }}>
            <p style={{ color: "#666", fontSize: 12, marginBottom: 10 }}>{fileName}</p>
            <audio
              ref={audioRef}
              src={audioUrl}
              controls
              onPlay={handlePlay}
              onPause={handlePause}
              onSeeked={handleSeek}
              onTimeUpdate={handleSeek} // fallback for seeking while paused
              style={{ width: "100%", accentColor: "#4f8ef7" }}
            />
          </div>
        )}

        {result && (
          <div style={{ marginTop: 32 }}>
            {/* Metadata row */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              marginBottom: 20,
              padding: "14px 20px",
              background: "#161616",
              borderRadius: 8,
              border: "1px solid #222",
              flexWrap: "wrap",
            }}>
              <span style={{ color: "#888", fontSize: 13 }}>
                Duration: <strong style={{ color: "#ccc" }}>{result.duration_seconds.toFixed(2)}s</strong>
              </span>
              <span style={{ color: "#888", fontSize: 13 }}>
                Sample Rate: <strong style={{ color: "#ccc" }}>{result.sample_rate} Hz</strong>
              </span>
              <span style={{ color: "#888", fontSize: 13 }}>
                Playhead: <strong style={{ color: "#4f8ef7" }}>{currentTime.toFixed(2)}s</strong>
              </span>
            </div>

            {/* Zoom control — dual sliders, fully controlled by React state */}
            <ZoomControl
              duration={result.duration_seconds}
              zoomDomain={zoomDomain}
              onZoomChange={handleZoomChange}
              onReset={handleResetZoom}
            />

            <WaveformChart
              data={result.waveform}
              currentTime={currentTime}
              zoomDomain={zoomDomain}
            />
            <PitchChart
              data={result.pitch}
              currentTime={currentTime}
              zoomDomain={zoomDomain}
            />
            <LoudnessChart
              data={result.loudness}
              currentTime={currentTime}
              zoomDomain={zoomDomain}
            />
          </div>
        )}
      </div>
    </div>
  );
}
