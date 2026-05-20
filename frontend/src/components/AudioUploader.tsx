import { useRef, useState } from "react";
import type { DragEvent, ChangeEvent } from "react";

interface AudioUploaderProps {
  onFileSelected: (file: File) => void;
  isLoading: boolean;
}

const ACCEPTED_EXTENSIONS = ".wav,.mp3,.m4a,.mp4";

export function AudioUploader({ onFileSelected, isLoading }: AudioUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    setError(null);
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["wav", "mp3", "m4a", "mp4"].includes(ext ?? "")) {
      setError(`Unsupported format: .${ext}. Use .wav, .mp3, or .m4a`);
      return;
    }
    onFileSelected(file);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => !isLoading && inputRef.current?.click()}
      style={{
        border: `2px dashed ${dragging ? "#4f8ef7" : "#555"}`,
        borderRadius: 12,
        padding: "48px 32px",
        textAlign: "center",
        cursor: isLoading ? "not-allowed" : "pointer",
        background: dragging ? "#1a2540" : "#111",
        transition: "all 0.2s",
        userSelect: "none",
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS}
        style={{ display: "none" }}
        onChange={onChange}
        disabled={isLoading}
      />
      <div style={{ fontSize: 40, marginBottom: 12 }}>🎤</div>
      <p style={{ color: "#ccc", margin: 0, fontSize: 16 }}>
        {isLoading
          ? "Analyzing..."
          : "Drop an audio file here or click to select"}
      </p>
      <p style={{ color: "#666", margin: "8px 0 0", fontSize: 13 }}>
        Supports: .wav, .mp3, .m4a
      </p>
      {error && (
        <p style={{ color: "#f55", marginTop: 12, fontSize: 14 }}>{error}</p>
      )}
    </div>
  );
}
