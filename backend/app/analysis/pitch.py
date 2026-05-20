"""
Pitch extraction module.

Uses the YIN algorithm via librosa to estimate fundamental frequency
on a frame-by-frame basis. Unvoiced frames are returned as None.
"""

import numpy as np
import librosa
from typing import TypedDict, Optional


class PitchResult(TypedDict):
    times: list[float]
    frequencies_hz: list[Optional[float]]


# Frequency bounds for human voice (Hz)
FMIN = 50.0
FMAX = 1000.0

# Confidence threshold below which frame is considered unvoiced
VOICED_THRESHOLD = 0.4


def extract_pitch(y: np.ndarray, sr: int) -> PitchResult:
    """
    Extract pitch (fundamental frequency) using the YIN algorithm.

    Args:
        y: Audio time series (float32 numpy array)
        sr: Sample rate in Hz

    Returns:
        Dictionary with 'times' and 'frequencies_hz' lists.
        Unvoiced frames have None as their frequency value.
    """
    f0, voiced_flag, voiced_prob = librosa.pyin(
        y,
        fmin=FMIN,
        fmax=FMAX,
        sr=sr,
    )

    times = librosa.times_like(f0, sr=sr).tolist()

    frequencies_hz: list[Optional[float]] = [
        float(freq) if (voiced and not np.isnan(freq)) else None
        for freq, voiced in zip(f0, voiced_flag)
    ]

    return {
        "times": times,
        "frequencies_hz": frequencies_hz,
    }
