import { useState, useRef, useEffect } from "react";

interface MicrophoneRecorderProps {
  onRecordComplete: (file: File) => void;
  isLoading: boolean;
}

export function MicrophoneRecorder({ onRecordComplete, isLoading }: MicrophoneRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const timerRef = useRef<number | null>(null);
  
  const volumeBarRef = useRef<HTMLDivElement>(null);

  // We capture raw PCM data chunks as Float32Arrays directly from the microphone
  const pcmChunksRef = useRef<Float32Array[]>([]);
  const isRecordingRef = useRef<boolean>(false); 

  useEffect(() => {
    return () => {
      stopRecording(); // Cleanup on unmount
    };
  }, []);

  const startRecording = async () => {
    setError(null);
    try {
      // 1. Get the stream FIRST. This fixes a major Safari bug where creating the 
      // AudioContext before getUserMedia causes the hardware resampler to fail and output pure silence.
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } 
      });
      streamRef.current = stream;

      // 2. Create the AudioContext SECOND.
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass();
      audioContextRef.current = audioContext;

      // 3. Force resume the context (fixes Safari suspended context bug)
      if (audioContext.state === "suspended") {
        await audioContext.resume();
      }

      // 4. Create an AudioWorklet dynamically using a Blob URL.
      // This completely replaces the buggy and deprecated ScriptProcessorNode.
      // AudioWorklet runs on a dedicated audio thread and is immune to Chrome's graph optimization bugs.
      const workletCode = `
        class CaptureWorklet extends AudioWorkletProcessor {
          process(inputs, outputs, parameters) {
            const input = inputs[0];
            if (input && input.length > 0 && input[0].length > 0) {
              const channelData = input[0];
              // Post a clone of the data back to the main React thread
              this.port.postMessage(new Float32Array(channelData));
            }
            return true; // Keep the processor alive
          }
        }
        registerProcessor('capture-worklet', CaptureWorklet);
      `;
      const blob = new Blob([workletCode], { type: 'application/javascript' });
      const workletUrl = URL.createObjectURL(blob);
      
      await audioContext.audioWorklet.addModule(workletUrl);
      const workletNode = new AudioWorkletNode(audioContext, 'capture-worklet');
      workletNodeRef.current = workletNode;

      pcmChunksRef.current = [];
      isRecordingRef.current = true;

      workletNode.port.onmessage = (e) => {
        if (!isRecordingRef.current) return;
        const channelData = e.data; // This is the Float32Array sent from the worklet
        
        // Calculate volume (RMS) to animate the visualizer
        let sum = 0;
        for (let i = 0; i < channelData.length; i++) sum += channelData[i] * channelData[i];
        const rms = Math.sqrt(sum / channelData.length);
        if (volumeBarRef.current) {
           volumeBarRef.current.style.width = `${Math.min(100, rms * 500)}%`;
        }

        pcmChunksRef.current.push(channelData);
      };

      const source = audioContext.createMediaStreamSource(stream);
      const dummyDestination = audioContext.createMediaStreamDestination();

      source.connect(workletNode);
      workletNode.connect(dummyDestination); // Connect to dummy to ensure the graph flows without echo

      setIsRecording(true);
      setRecordingTime(0);

      timerRef.current = window.setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error(err);
      setError("Microphone access denied or not available.");
    }
  };

  const stopRecording = () => {
    if (!isRecordingRef.current) return;
    isRecordingRef.current = false;
    setIsRecording(false);

    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const sampleRate = audioContextRef.current?.sampleRate || 44100;

    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (pcmChunksRef.current.length > 0) {
      // Check if the recording was literally purely silent (all 0s)
      let isPureSilence = true;
      for (const chunk of pcmChunksRef.current) {
        for (let i = 0; i < chunk.length; i++) {
          if (chunk[i] !== 0) {
            isPureSilence = false;
            break;
          }
        }
        if (!isPureSilence) break;
      }

      if (isPureSilence) {
        setError("⚠️ ERROR: The recorded audio was completely silent (all zeroes). This usually means your Operating System (e.g. macOS Privacy Settings) is blocking microphone access to the browser.");
        pcmChunksRef.current = [];
        return;
      }

      const wavBlob = exportWAV(pcmChunksRef.current, sampleRate);
      const file = new File([wavBlob], `recording.wav`, { type: "audio/wav" });
      pcmChunksRef.current = []; // Free memory
      onRecordComplete(file);
    } else {
      setError("No audio data was captured.");
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div style={{
      border: `2px dashed ${isRecording ? "#f55" : "#555"}`,
      borderRadius: 12,
      padding: "48px 32px",
      textAlign: "center",
      background: isRecording ? "#2a0f0f" : "#111",
      transition: "all 0.2s",
      userSelect: "none",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Live Volume Visualizer Background */}
      {isRecording && (
        <div style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: "8px",
          background: "#f55",
          transition: "width 0.1s ease-out",
        }} ref={volumeBarRef} />
      )}

      <div style={{ fontSize: 40, marginBottom: 12 }}>
        {isRecording ? "🔴" : "🎙️"}
      </div>
      
      {error && <p style={{ color: "#f55", marginBottom: 12, padding: "0 10%" }}>{error}</p>}

      {!isRecording ? (
        <button
          onClick={startRecording}
          disabled={isLoading}
          style={{
            background: "#4f8ef7",
            color: "#fff",
            border: "none",
            padding: "10px 20px",
            borderRadius: 6,
            fontSize: 16,
            cursor: isLoading ? "not-allowed" : "pointer",
            opacity: isLoading ? 0.7 : 1,
            position: "relative",
            zIndex: 1,
          }}
        >
          {isLoading ? "Analyzing..." : "Start Recording"}
        </button>
      ) : (
        <div style={{ position: "relative", zIndex: 1 }}>
          <p style={{ color: "#f55", fontSize: 20, margin: "0 0 16px 0", fontWeight: "bold" }}>
            {formatTime(recordingTime)}
          </p>
          <button
            onClick={stopRecording}
            style={{
              background: "#f55",
              color: "#fff",
              border: "none",
              padding: "10px 20px",
              borderRadius: 6,
              fontSize: 16,
              cursor: "pointer",
            }}
          >
            Stop Recording
          </button>
        </div>
      )}
    </div>
  );
}

// Helper function to build a standard PCM WAV file from raw Float32 chunks
function exportWAV(pcmChunks: Float32Array[], sampleRate: number): Blob {
  let totalLength = 0;
  for (const chunk of pcmChunks) {
    totalLength += chunk.length;
  }

  const buffer = new ArrayBuffer(44 + totalLength * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + totalLength * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // 1 channel
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeString(36, 'data');
  view.setUint32(40, totalLength * 2, true);

  let offset = 44;
  for (const chunk of pcmChunks) {
    for (let i = 0; i < chunk.length; i++) {
      // Clamp and scale to 16-bit integer
      let s = Math.max(-1, Math.min(1, chunk[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }
  }

  return new Blob([view], { type: 'audio/wav' });
}