# Current State — Voice Analyzer Project

**Last updated:** 2026-05-20 (rev 2 — playback + playhead update)
**Stage:** 1 of N — Complete

---

## Project Location

```
~/Desktop/voice-assistant/
├── backend/
├── frontend/
└── README.md
```

---

## What Has Been Built (Stage 1)

### Backend — FastAPI (Python)

| File | Purpose | Status |
|---|---|---|
| `app/main.py` | FastAPI app, CORS, router mount | Done |
| `app/api/routes/analysis.py` | `POST /api/analyze` endpoint | Done |
| `app/analysis/waveform.py` | Downsample audio to ~2000 points | Done |
| `app/analysis/pitch.py` | YIN pitch extraction via `librosa.pyin` | Done |
| `app/analysis/loudness.py` | RMS energy → dB conversion | Done |
| `app/models/analysis_result.py` | Pydantic response models | Done |
| `requirements.txt` | Unpinned deps (>=) for Python 3.13 compat | Done |

### Frontend — React + TypeScript + Vite

| File | Purpose | Status |
|---|---|---|
| `src/App.tsx` | Root component, state management, audio player, currentTime sync | Done |
| `src/components/AudioUploader.tsx` | Drag & drop / click file input | Done |
| `src/components/WaveformChart.tsx` | Recharts waveform line chart + playhead + live dot | Done |
| `src/components/PitchChart.tsx` | Recharts pitch line chart, null gaps + playhead + live dot | Done |
| `src/components/LoudnessChart.tsx` | Recharts loudness line chart + playhead + live dot | Done |
| `src/services/api.ts` | `analyzeAudio(file)` axios wrapper | Done |
| `src/types/analysis.ts` | Shared TypeScript interfaces | Done |
| `src/index.css` | Minimal dark theme reset | Done |

---

## Runtime Environment

| Tool | Version |
|---|---|
| Python | 3.13.9 (Anaconda base) |
| Node.js | 20.17.0 (conda) |
| npm | 10.8.2 |

### Backend Installed Versions

| Package | Version |
|---|---|
| fastapi | 0.136.1 |
| uvicorn | 0.47.0 |
| python-multipart | 0.0.29 |
| librosa | 0.11.0 |
| numpy | 2.3.5 |
| pydantic | 2.12.4 |
| soundfile | 0.13.1 |

### Frontend Installed Versions

| Package | Version |
|---|---|
| react | 19.2.6 |
| recharts | 3.8.1 |
| axios | 1.16.1 |
| vite | 5.4.21 (downgraded from v6 — Node 20.17 incompatibility) |
| typescript | 6.0.2 |

---

## Known Issues & Fixes Applied

| Issue | Fix Applied |
|---|---|
| `pydantic-core` failed to build wheel on Python 3.13 | Changed `requirements.txt` from `==` pins to `>=` so pip resolves already-installed wheels |
| Vite 6 / rolldown crash on Node 20.17 | Downgraded to `vite@5` + `@vitejs/plugin-react@4` |
| Full black screen on app load | `index.css` was Vite's default template CSS, overriding all styles. Replaced with a clean dark theme reset. `import "./index.css"` added to `main.tsx` |
| TypeScript errors crashing React render silently | Fixed `import type` for all type-only imports; removed unused `React` imports; fixed `formatter` type signatures in Recharts Tooltip |
---

## API Contract (Current)

```
POST http://localhost:8000/api/analyze
Content-Type: multipart/form-data
Body: file = <audio file>

Response 200:
{
  "duration_seconds": float,
  "sample_rate": int,
  "waveform":  { "times": float[], "amplitudes": float[] },
  "pitch":     { "times": float[], "frequencies_hz": (float|null)[] },
  "loudness":  { "times": float[], "db_values": float[] }
}
```

Supported formats: `.wav`, `.mp3`, `.m4a`

---

## How to Run

**Terminal 1 — Backend:**
```bash
cd ~/Desktop/voice-assistant/backend
uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
cd ~/Desktop/voice-assistant/frontend
npm run dev
```

Open: `http://localhost:5173`

---

## Architecture Decisions Made

- **No database in Stage 1** — audio is processed in memory per request and discarded
- **No authentication** — not in scope until a later stage
- **Pure functions for analysis** — each module `(y, sr) → dict`, no side effects, easy to unit test
- **Waveform downsampled to 2000 points max** — balances visual fidelity with JSON payload size
- **Pitch: `librosa.pyin`** — more robust than YIN for noisy/singing voice; returns voiced flag natively
- **Loudness floor at -80 dB** — avoids `-inf` from silent frames (`np.maximum(rms, 1e-4)`)
- **CORS allowed origins:** `localhost:5173` and `localhost:3000` only
- **Audio playback via browser `<audio>` element** — uses `URL.createObjectURL()` on the uploaded file; object URL is revoked on next upload to avoid memory leaks
- **`currentTime` synced via `onTimeUpdate` + `onSeeked`** — covers both playing and manual seeking
- **Playhead rendered as `ReferenceLine`** — passed as prop to each chart; snapped to 3 decimal places to match chart data keys
- **Live dot rendered as `ReferenceDot`** — `closestPoint()` helper finds the nearest data index by time; pitch chart skips unvoiced (null) frames to nearest voiced point

---

## What Is NOT Built Yet (Future Stages)

| Feature | Planned Stage |
|---|---|
| Audio recording (microphone input) | Stage 2 |
| Feature extraction (vibrato, breathiness, shimmer) | Stage 2 |
| Scoring system (pitch accuracy vs reference) | Stage 3 |
| LLM-powered vocal coaching feedback | Stage 4 |
| User accounts and session history | Stage 4 |
| Long-term practice tracking and memory | Stage 5 |
| Real-time streaming analysis | Stage 5 |
| Deployment (Docker, cloud) | Stage 6 |

---

## Handoff Notes for Next AI / Developer

1. **Read `README.md` first** for project overview and setup instructions.
2. **Read `# AI Voice Assistant - System Architectu.md`** on the Desktop — this is the master architecture document that governs all stages.
3. The backend is purely stateless. Before adding any persistence, confirm the stage plan with the user.
4. All analysis modules in `backend/app/analysis/` are pure functions. New analyses should follow the same pattern: `(y: np.ndarray, sr: int) → dict`.
5. The frontend API contract lives in `src/types/analysis.ts`. Any backend response changes must be mirrored there.
6. Do NOT upgrade Vite beyond v5 until Node.js is upgraded to ≥ 20.19.
7. Do NOT add `pydantic==` hard pins — use `>=` to avoid source builds on Python 3.13.
8. Stage 1 is feature-complete and manually tested end-to-end. Do not modify Stage 1 files unless fixing a bug.
9. All three charts accept `currentTime: number` as a prop. Any new chart added must follow the same interface.
10. The `closestPoint()` helper in each chart is duplicated — if adding more charts, consider extracting it to a shared `src/utils/chartHelpers.ts`.
