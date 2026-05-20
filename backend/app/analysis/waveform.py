"""
Waveform extraction module.

Takes a raw audio array and returns a downsampled waveform
suitable for visualization (~2000 points max).
"""

import numpy as np
from typing import TypedDict


class WaveformResult(TypedDict):
    times: list[float]
    amplitudes: list[float]


MAX_POINTS = 2000


def extract_waveform(y: np.ndarray, sr: int) -> WaveformResult:
    """
    Downsample audio array to MAX_POINTS for visualization.

    Args:
        y: Audio time series (float32 numpy array)
        sr: Sample rate in Hz

    Returns:
        Dictionary with 'times' and 'amplitudes' lists
    """
    total_samples = len(y)
    duration = total_samples / sr

    if total_samples > MAX_POINTS:
        indices = np.linspace(0, total_samples - 1, MAX_POINTS, dtype=int)
        amplitudes = y[indices]
        times = (indices / sr).tolist()
    else:
        amplitudes = y
        times = (np.arange(total_samples) / sr).tolist()

    return {
        "times": times,
        "amplitudes": amplitudes.tolist(),
    }
