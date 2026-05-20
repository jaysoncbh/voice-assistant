"""
FastAPI application entry point.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.analysis import router as analysis_router

app = FastAPI(
    title="Voice Assistant API",
    description="Stage 1: Audio analysis - waveform, pitch, loudness",
    version="0.1.0",
)

# Allow frontend dev server to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

app.include_router(analysis_router, prefix="/api")


@app.get("/health")
def health_check():
    return {"status": "ok"}
