from pydantic import BaseModel
from typing import List, Optional


class WaveformData(BaseModel):
    times: List[float]
    amplitudes: List[float]


class PitchData(BaseModel):
    times: List[float]
    frequencies_hz: List[Optional[float]]


class LoudnessData(BaseModel):
    times: List[float]
    db_values: List[float]


class AnalysisResult(BaseModel):
    duration_seconds: float
    sample_rate: int
    waveform: WaveformData
    pitch: PitchData
    loudness: LoudnessData
