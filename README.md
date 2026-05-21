# Voice Analyzer

An AI-native voice and singing analysis tool. Built as a long-term project that evolves from simple audio analysis toward intelligent vocal coaching and personalized voice training.

This repository contains **Stage 1** of the system: a working full-stack app that accepts audio uploads and visualizes waveform, pitch, and loudness data.

---

## Project Objective

> Help users understand and improve their voice through data-driven audio analysis and, eventually, AI-powered coaching.

The system is designed in independent layers so each stage can be built and tested without breaking prior work:

```
Frontend UI
    ↓
API Layer
    ↓
Audio Analysis Layer       ← Stage 1 ends here
    ↓
Feature / Scoring Layer
    ↓
LLM Interpretation Layer
    ↓
Memory / Practice Intelligence Layer
```

---

## Stage 1 — What Is Built

| Feature | Status |
|---|---|
| Audio file upload (drag & drop or click) | Done |
| Waveform visualization | Done |
| Pitch (Hz) over time visualization | Done |
| Loudness (dB) over time visualization | Done |
| Modular backend analysis pipeline | Done |
| Dark-themed minimal UI | Done |
| Audio playback player (after analysis) | Done |
| Synchronized playhead line across all charts | Done |
| Live dot marker on each chart at current playback position | Done |
| Real-time playhead timestamp display | Done |

## Stage 2 — What Is Built

| Feature | Status |
|---|---|
| Shared `chartHelpers.ts` utility (closestPoint, closestVoicedPoint, filterByDomain) | Done |
| Synchronized zoom across all 3 charts | Done |
| Dedicated HTML dual-slider ZoomControl component | Done |
| Reset Zoom button | Done |
| Live zoom range display in metadata bar | Done |

## Stage 3 — What Is Built

| Feature | Status |
|---|---|
| Live microphone recording via Web Audio / AudioWorklet API | Done |
| App.tsx tab interface to toggle Upload vs Record | Done |
| Blob-to-File adapter matching existing backend REST contract | Done |

**Not included yet:** authentication, database, LLM features, scoring, real-time streaming, deployment.

---

## Project Structure

```
voice-assistant/
├── backend/
│   ├── app/
│   │   ├── main.py                    # FastAPI entry point
│   │   ├── api/routes/analysis.py     # POST /api/analyze endpoint
│   │   ├── analysis/
│   │   │   ├── waveform.py            # Waveform downsampling
│   │   │   ├── pitch.py               # YIN pitch extraction (pyin)
│   │   │   └── loudness.py            # RMS → dB loudness
│   │   └── models/analysis_result.py  # Pydantic response models
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    └── src/
        ├── components/
        │   ├── AudioUploader.tsx
        │   ├── MicrophoneRecorder.tsx # AudioWorklet PCM -> WAV encoder
        │   ├── WaveformChart.tsx
        │   ├── PitchChart.tsx
        │   ├── LoudnessChart.tsx
        │   └── ZoomControl.tsx        # dual-slider UI control
        ├── utils/
        │   └── chartHelpers.ts        # shared closestPoint & filterByDomain utilities
        ├── services/api.ts
        ├── types/analysis.ts
        ├── App.tsx                    # owns zoomDomain shared state
        └── main.tsx
```

---

## Requirements

| Tool | Minimum Version |
|---|---|
| Python | 3.13 |
| Node.js | 20.17 |
| npm | 10.x |

---

## Dependencies

### Backend (Python)

| Package | Version Used | Purpose |
|---|---|---|
| `fastapi` | 0.136.1 | API framework |
| `uvicorn` | 0.47.0 | ASGI server |
| `python-multipart` | 0.0.29 | Multipart file upload support |
| `librosa` | 0.11.0 | Audio loading, pitch (pyin), RMS |
| `numpy` | 2.3.5 | Array operations |
| `pydantic` | 2.12.4 | Response validation and serialization |
| `soundfile` | 0.13.1 | Audio file I/O |

### Frontend (Node.js)

| Package | Version Used | Purpose |
|---|---|---|
| `react` | 19.2.6 | UI framework |
| `react-dom` | 19.2.6 | DOM rendering |
| `recharts` | 3.8.1 | Charting (waveform, pitch, loudness) |
| `axios` | 1.16.1 | HTTP client |
| `vite` | 5.4.21 | Build tool and dev server |
| `typescript` | 6.0.2 | Type safety |

---

## Installation & Usage

### 1. Backend

```bash
cd ~/Desktop/voice-assistant/backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend runs at: `http://localhost:8000`

Health check: `http://localhost:8000/health`

API docs: `http://localhost:8000/docs`

### 2. Frontend

Open a second terminal:

```bash
cd ~/Desktop/voice-assistant/frontend
npm install
npm run dev
```

Frontend runs at: `http://localhost:5173`

---

## API Reference

### `POST /api/analyze`

Upload an audio file and receive analysis data.

**Request:** `multipart/form-data` with field `file`

**Supported formats:** `.wav`, `.mp3`, `.m4a`

**Response:**

```json
{
  "duration_seconds": 3.42,
  "sample_rate": 22050,
  "waveform": {
    "times": [0.0, 0.01, "..."],
    "amplitudes": [0.002, -0.01, "..."]
  },
  "pitch": {
    "times": [0.0, 0.023, "..."],
    "frequencies_hz": [220.0, 221.5, null, "..."]
  },
  "loudness": {
    "times": [0.0, 0.046, "..."],
    "db_values": [-12.3, -14.1, "..."]
  }
}
```

`null` in `frequencies_hz` means the frame is unvoiced (silence or noise).

---

## Audio Analysis Pipeline

```
Audio file (bytes)
    │
    ▼
librosa.load() → float32 array + sample rate
    │
    ├─→ waveform.py   → downsample to ~2000 points → times[], amplitudes[]
    ├─→ pitch.py      → pyin algorithm             → times[], frequencies_hz[]
    └─→ loudness.py   → RMS → 20*log10(rms)        → times[], db_values[]
    │
    ▼
Pydantic model → JSON response
```

Each analysis module is a **pure function**: `(y: np.ndarray, sr: int) → dict`. No side effects. Independently testable.

---

## Architecture Principles

- **Loosely coupled layers** — frontend only knows the API contract, not analysis logic
- **Stateless backend** — no database in Stage 1; files are processed in memory and discarded
- **Pure analysis functions** — each module (waveform, pitch, loudness) is isolated and testable
- **Modular structure** — adding new analysis features means adding a new module, not modifying existing ones
