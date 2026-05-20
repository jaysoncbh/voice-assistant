"""
Loudness extraction module.

Computes per-frame RMS energy and converts to decibels.
"""

import numpy as np
import librosa
from typing import TypedDict


class LoudnessResult(TypedDict):
    times: list[float]
    db_values: list[float]


def extract_loudness(y: np.ndarray, sr: int) -> LoudnessResult:
    """
    Compute per-frame RMS loudness in decibels.

    Args:
        y: Audio time series (float32 numpy array)
        sr: Sample rate in Hz

    Returns:
        Dictionary with 'times' and 'db_values' lists.
        dB values are clipped to -80 dB floor to avoid -inf.
    """
    rms = librosa.feature.rms(y=y)[0]  # shape: (n_frames,)
    times = librosa.times_like(rms, sr=sr).tolist()

    # Convert RMS to dB, with floor at -80 dB
    db_values = (20.0 * np.log10(np.maximum(rms, 1e-4))).tolist()

    return {
        "times": times,
        "db_values": db_values,
    }
