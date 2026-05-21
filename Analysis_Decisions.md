# Analysis Method Decisions

Records what analysis method is used for each audio attribute, why it was chosen, and what alternatives were considered.

---

## 1. Waveform

**Method:** Linear uniform downsampling (`np.linspace` index sampling)

**File:** `backend/app/analysis/waveform.py`

**How it works:**
A 3-second audio file at 22050 Hz contains ~66,000 raw samples. Sending all of them to the frontend would produce an oversized JSON payload and slow rendering. `np.linspace` uniformly picks at most 2000 indices across the full sample array, preserving the overall shape of the waveform.

**Why this method:**
- Zero extra dependencies, extremely fast
- 2000 points is sufficient fidelity for a visualization use case
- Uniform sampling avoids the local distortion that random sampling would introduce

**Why not alternatives:**

| Alternative | Problem |
|---|---|
| Send all raw samples | Too large (66k+ points), slow frontend rendering |
| Peak envelope (min/max per window) | Better for DAW-style precision display, but more complex — not needed in Stage 1 |
| Fixed-window averaging | Smooths out transient peaks, distorts the true waveform shape |

**Parameter:**
- `MAX_POINTS = 2000` — adjustable at the top of `waveform.py`

---

## 2. Pitch (Fundamental Frequency)

**Method:** pYIN (`librosa.pyin`)

**File:** `backend/app/analysis/pitch.py`

**How it works:**
pYIN is a probabilistic improvement over the classic YIN algorithm. It estimates the fundamental frequency (F0) frame by frame, and simultaneously outputs a `voiced_flag` boolean per frame. When a frame is classified as unvoiced (silence or noise), the output is `null`, which causes the frontend chart to break the line at that position rather than drawing a spurious connection.

**Parameters:**
- `FMIN = 50 Hz` — covers the lowest notes of a bass voice
- `FMAX = 1000 Hz` — covers the upper range of a soprano, while excluding harmonic noise above

**Why pYIN over standard YIN:**

| Dimension | YIN (`librosa.yin`) | pYIN (`librosa.pyin`) |
|---|---|---|
| Voiced/unvoiced detection | Manual threshold required, prone to misclassification | Built-in probabilistic model, automatic and more accurate |
| Noise robustness | Weak — frequent pitch jumps in noisy conditions | Stronger — well-suited for singing and speech |
| Output | f0 array only | f0 + voiced_flag + voiced_prob — richer information |
| Compute cost | Slightly faster | Slightly slower, but negligible at Stage 1 file sizes |

**Why not other methods:**

| Method | Problem |
|---|---|
| `librosa.yin` | Voiced/unvoiced needs manual threshold tuning, unstable in noise |
| `librosa.piptrack` | STFT-based pitch tracking, designed for instruments — lower accuracy on voice |
| CREPE (deep learning) | Highest accuracy, but requires a model file download — classified as advanced ML, Stage 2+ |
| SPICE / PENN | Same issue — depends on TensorFlow/PyTorch, not introduced in Stage 1 |

**Future upgrade path:**
Stage 2+ can replace pYIN with CREPE for higher accuracy, especially for tracking vocal vibrato and fine pitch fluctuations in singing.

---

## 3. Loudness

**Method:** RMS energy → dB conversion (`librosa.feature.rms`)

**File:** `backend/app/analysis/loudness.py`

**How it works:**
Computes Root Mean Square (RMS) energy frame by frame, then converts to decibels via `20 * log10(rms)`. Silent frames have RMS near zero, which would produce `-inf` dB. A floor of `1e-4` is applied using `np.maximum(rms, 1e-4)` to clamp the minimum output at -80 dB.

**Formula:**
```
dB = 20 × log10(max(RMS, 0.0001))
```

**Why RMS:**
- Simple to compute, fast, no extra dependencies
- Intuitively reflects perceived loudness — suitable for visualization
- Natively supported by librosa with automatic frame-aligned time axis

**Why not alternatives:**

| Alternative | Problem |
|---|---|
| Peak amplitude | Reflects instantaneous peaks only, not perceived loudness — very spiky chart |
| A-weighted dB | Closer to human hearing perception, but requires additional filtering — consider for Stage 2+ |
| LUFS (EBU R128) | Broadcast-grade loudness standard, highest accuracy, but overkill for Stage 1 |
| Raw energy (sum of squares) | No logarithmic compression — value range is enormous, not suitable for visualization |

**Parameters:**
- dB floor = `-80 dB` (corresponding to `1e-4` RMS)
- Frame size and hop length use librosa defaults (frame=2048, hop=512)

**Future upgrade path:**
Stage 2+ can add A-weighting or LUFS measurement, which aligns more closely with how the human ear perceives loudness — more meaningful for vocal training feedback.

---

## 4. Audio Loading

**Method:** `librosa.load(audio_buffer, sr=None, mono=True)`

**File:** `backend/app/api/routes/analysis.py`

**How it works:**
The uploaded file is read into memory as `io.BytesIO` and passed directly to librosa for decoding. `sr=None` preserves the original sample rate without resampling. `mono=True` downmixes stereo to a single channel.

**Why these settings:**
- `sr=None` — avoids resampling artifacts, keeps analysis at native resolution
- `mono=True` — simplifies all downstream analysis; pitch and loudness algorithms are single-channel
- In-memory processing means nothing is written to disk, consistent with the stateless Stage 1 design

---

## 5. Waveform Downsampling Strategy

**Method:** Uniform linear sampling (not peak envelope)

**Rationale:**
The Stage 1 goal is to quickly display the overall shape of the waveform, not to match the precision of a professional DAW. Uniform sampling is the simplest implementation, and Recharts `LineChart` renders 2000 points smoothly with no performance issues.

**Future upgrade path:**
If DAW-level waveform precision is needed (clear view of every transient), switch to the **peak envelope method**: take both min and max values within each display window, forming an upper and lower envelope band.

---

## 6. Frontend Zoom State

### Why not Recharts `<Brush>`?
- **Conflict with React State:** Recharts `Brush` triggers `onChange` continuously during dragging. Updating a parent React state (`zoomDomain`) on every pixel movement causes the charts to re-render. This re-render loop notoriously breaks the internal state of the Brush component (a known issue in Recharts 3.x), causing the drag handles to instantly snap back to their original position or jump erratically.
- **Solution:** We completely removed the `Brush` component and built a simple, independent `ZoomControl` component using two standard HTML `<input type="range">` elements. This fully separates the input control from the complex SVG rendering pipeline of the charts.

### Why `filterByDomain`?
- Setting the `domain` prop on a Recharts `XAxis` alone (e.g. `domain={[start, end]}`) only rescales the axis ticks. It **does not** prevent Recharts from drawing data points that fall outside the domain. If we don't slice the data array, the line still visually bleeds outside or fails to stretch to the edges correctly.
- **Solution:** We introduced a pure function `filterByDomain` that slices the `chartData` array *before* handing it to Recharts, forcing it to render only the exact window we requested.

---

## Decision Summary

| Attribute | Current Method | Accuracy | Complexity | Future Upgrade |
|---|---|---|---|---|
| Waveform | Linear uniform downsampling | Medium (shape-level) | Very low | Peak envelope |
| Pitch | pYIN | High (voice-grade) | Low | CREPE (deep learning) |
| Loudness | RMS → dB | Medium (energy-level) | Very low | A-weighted / LUFS |
| Audio loading | librosa.load mono | — | Very low | Keep as-is |
