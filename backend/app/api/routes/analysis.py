"""
Audio analysis route.

POST /api/analyze
- Accepts a multipart audio file upload
- Runs waveform, pitch, and loudness analysis
- Returns structured JSON result
"""

import io
import numpy as np
import librosa
from fastapi import APIRouter, File, UploadFile, HTTPException

from app.models.analysis_result import AnalysisResult, WaveformData, PitchData, LoudnessData
from app.analysis.waveform import extract_waveform
from app.analysis.pitch import extract_pitch
from app.analysis.loudness import extract_loudness

router = APIRouter()

ALLOWED_CONTENT_TYPES = {
    "audio/wav",
    "audio/wave",
    "audio/x-wav",
    "audio/mpeg",
    "audio/mp3",
    "audio/mp4",
    "audio/x-m4a",
    "audio/m4a",
    "video/mp4",
}

ALLOWED_EXTENSIONS = {".wav", ".mp3", ".m4a", ".mp4"}


@router.post("/analyze", response_model=AnalysisResult)
async def analyze_audio(file: UploadFile = File(...)) -> AnalysisResult:
    """
    Analyze an uploaded audio file.

    Returns waveform, pitch, and loudness data suitable for visualization.
    """
    # Validate file extension
    filename = file.filename or ""
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext}'. Allowed: {sorted(ALLOWED_EXTENSIONS)}",
        )

    # Read file into memory
    contents = await file.read()
    audio_buffer = io.BytesIO(contents)

    # Load and decode audio
    try:
        y, sr = librosa.load(audio_buffer, sr=None, mono=True)
    except Exception as exc:
        raise HTTPException(
            status_code=422,
            detail=f"Could not decode audio file: {exc}",
        )

    duration = float(len(y) / sr)

    # Run analysis modules independently
    waveform_data = extract_waveform(y, sr)
    pitch_data = extract_pitch(y, sr)
    loudness_data = extract_loudness(y, sr)

    return AnalysisResult(
        duration_seconds=duration,
        sample_rate=int(sr),
        waveform=WaveformData(**waveform_data),
        pitch=PitchData(**pitch_data),
        loudness=LoudnessData(**loudness_data),
    )
