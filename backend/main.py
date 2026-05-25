"""Face Verification System - Backend Main Application"""
import os
import uuid
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager

from routes.resize import router as resize_router
from routes.face_detection import router as face_detection_router
from routes.face_verification import router as face_verification_router

# Ensure directories exist
os.makedirs("uploads", exist_ok=True)
os.makedirs("outputs", exist_ok=True)
os.makedirs("data", exist_ok=True)

# Lifespan handler for startup/shutdown
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup: load models, Shutdown: cleanup"""
    print("Starting Face Verification System...")
    print("Pre-loading YOLO models (first run may download model weights)...")
    try:
        from utils.model_utils import get_yolo_person_model, get_face_detector
        print("Loading YOLOv8 person detection model...")
        get_yolo_person_model()
        print("YOLOv8 person model loaded!")
        print("Loading face detection model...")
        get_face_detector()
        print("Face detection model loaded!")
    except Exception as e:
        print(f"Warning: Could not pre-load models: {e}")
        print("Models will load on first API request (may be slow)")
    print("All models ready!")
    yield
    print("Shutting down Face Verification System...")

# Create FastAPI app
app = FastAPI(
    title="Face Verification System using YOLO",
    description="AI-powered face detection, cropping, and verification system",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for serving output images
app.mount("/outputs", StaticFiles(directory="outputs"), name="outputs")
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# Register API routes
app.include_router(resize_router, prefix="/api", tags=["Image Resizer"])
app.include_router(face_detection_router, prefix="/api", tags=["Face Detection"])
app.include_router(face_verification_router, prefix="/api", tags=["Face Verification"])


@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "Face Verification System API",
        "version": "1.0.0",
        "status": "running",
    }


@app.get("/api/health")
async def health_check():
    """Detailed health check"""
    from utils.model_utils import _yolo_person_model, _face_detector
    return {
        "status": "healthy",
        "models_loaded": _yolo_person_model is not None and _face_detector is not None,
        "modules": {
            "image_resizer": "active",
            "face_detection": "active" if _face_detector is not None else "loading",
            "face_verification": "active" if _yolo_person_model is not None else "loading",
        },
    }


# Allow running directly: python main.py
if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, timeout_keep_alive=300)
