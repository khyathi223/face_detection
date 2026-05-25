# Troubleshooting and FAQ

<cite>
**Referenced Files in This Document**
- [main.py](file://backend/main.py)
- [face_verification.py](file://backend/routes/face_verification.py)
- [face_detection.py](file://backend/routes/face_detection.py)
- [resize.py](file://backend/routes/resize.py)
- [model_utils.py](file://backend/utils/model_utils.py)
- [image_utils.py](file://backend/utils/image_utils.py)
- [api.js](file://frontend/src/services/api.js)
- [DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
- [FaceVerification.jsx](file://frontend/src/pages/FaceVerification.jsx)
- [vite.config.js](file://frontend/vite.config.js)
- [App.jsx](file://frontend/src/App.jsx)
- [package.json](file://frontend/package.json)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [FAQ](#faq)
10. [Conclusion](#conclusion)

## Introduction
This document provides a comprehensive troubleshooting and FAQ guide for the Face Verification System. It covers backend and frontend issues, AI model-related concerns, CORS and connectivity problems, file upload failures, performance tuning, and operational best practices. It also includes actionable diagnostic steps, logging guidance, recovery procedures, and frequently asked questions.

## Project Structure
The system consists of:
- Backend: FastAPI application exposing three functional modules (Image Resizing, Face Detection, Face Verification), with utilities for image processing and AI model management.
- Frontend: React SPA using Vite, with routing, API service layer, and UI components for uploads and results.

```mermaid
graph TB
subgraph "Backend"
M["FastAPI App<br/>main.py"]
R1["/api/resize-image<br/>routes/resize.py"]
R2["/api/detect-face<br/>routes/face_detection.py"]
R3["/api/register-person<br/>/verify-person<br/>routes/face_verification.py"]
U1["image_utils.py"]
U2["model_utils.py"]
S1["Static /outputs"]
S2["Static /uploads"]
end
subgraph "Frontend"
V["Vite Dev Server<br/>vite.config.js"]
P1["Pages<br/>FaceVerification.jsx"]
C1["Components<br/>DragDropUpload.jsx"]
Svc["API Service<br/>api.js"]
end
V --> |proxy /api,/outputs,/uploads| M
P1 --> C1
P1 --> Svc
R1 --> U1
R2 --> U1
R3 --> U1
R2 --> U2
R3 --> U2
M --> S1
M --> S2
```

**Diagram sources**
- [main.py:28-51](file://backend/main.py#L28-L51)
- [resize.py:9-55](file://backend/routes/resize.py#L9-L55)
- [face_detection.py:10-80](file://backend/routes/face_detection.py#L10-L80)
- [face_verification.py:29-261](file://backend/routes/face_verification.py#L29-L261)
- [image_utils.py:10-135](file://backend/utils/image_utils.py#L10-L135)
- [model_utils.py:12-188](file://backend/utils/model_utils.py#L12-L188)
- [vite.config.js:7-24](file://frontend/vite.config.js#L7-L24)
- [FaceVerification.jsx:152-485](file://frontend/src/pages/FaceVerification.jsx#L152-L485)
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [api.js:4-99](file://frontend/src/services/api.js#L4-L99)

**Section sources**
- [main.py:13-75](file://backend/main.py#L13-L75)
- [resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)
- [vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)
- [App.jsx:1-31](file://frontend/src/App.jsx#L1-L31)
- [package.json:1-36](file://frontend/package.json#L1-L36)

## Core Components
- Backend API routers:
  - Image Resizer: Validates file types and dimensions, saves input, resizes via Pillow, writes outputs, and returns URLs.
  - Face Detection: Validates file types, detects faces using YOLO models, draws bounding boxes, crops faces, and returns metadata.
  - Face Verification: Registers persons by generating embeddings and storing them; verifies persons by comparing embeddings with configurable thresholds.
- Utilities:
  - Image utilities: Save uploads, resize, draw bounding boxes, crop faces, compute dimensions.
  - Model utilities: Lazy-load YOLO person detector, YOLO face detector, InsightFace recognizer, compute embeddings, and cosine similarity.
- Frontend:
  - API service: Axios client configured with base URL and long timeout for AI tasks; interceptors surface error messages.
  - UI components: Drag-and-drop upload supports JPG, PNG, WebP, BMP; verification page manages tabs, previews, thresholds, and results.

**Section sources**
- [resize.py:9-55](file://backend/routes/resize.py#L9-L55)
- [face_detection.py:10-80](file://backend/routes/face_detection.py#L10-L80)
- [face_verification.py:29-261](file://backend/routes/face_verification.py#L29-L261)
- [image_utils.py:10-135](file://backend/utils/image_utils.py#L10-L135)
- [model_utils.py:12-188](file://backend/utils/model_utils.py#L12-L188)
- [api.js:4-99](file://frontend/src/services/api.js#L4-L99)
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [FaceVerification.jsx:24-485](file://frontend/src/pages/FaceVerification.jsx#L24-L485)

## Architecture Overview
End-to-end flow for verification:
```mermaid
sequenceDiagram
participant FE as "Frontend Page<br/>FaceVerification.jsx"
participant SVC as "API Service<br/>api.js"
participant BE as "Backend Router<br/>face_verification.py"
participant IMG as "Image Utils<br/>image_utils.py"
participant MOD as "Model Utils<br/>model_utils.py"
FE->>SVC : "verifyPerson(file, threshold)"
SVC->>BE : "POST /api/verify-person"
BE->>IMG : "save_upload_file()"
BE->>MOD : "detect_persons()"
BE->>MOD : "detect_faces()"
BE->>MOD : "get_face_embedding()"
BE->>BE : "cosine_similarity()"
BE-->>SVC : "results + URLs"
SVC-->>FE : "results"
FE->>FE : "render detections and identities"
```

**Diagram sources**
- [FaceVerification.jsx:114-140](file://frontend/src/pages/FaceVerification.jsx#L114-L140)
- [api.js:65-74](file://frontend/src/services/api.js#L65-L74)
- [face_verification.py:97-227](file://backend/routes/face_verification.py#L97-L227)
- [image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)
- [model_utils.py:68-129](file://backend/utils/model_utils.py#L68-L129)

## Detailed Component Analysis

### Backend API Routers
- Image Resizer:
  - Validates content-type and dimensions, saves input, resizes with Pillow, writes output, returns original and resized URLs.
  - Common issues: invalid content-type, out-of-range dimensions, disk write failures.
- Face Detection:
  - Validates content-type, detects faces, draws boxes, crops faces, returns counts and URLs.
  - Common issues: unsupported formats, no faces detected, model loading failures.
- Face Verification:
  - Validates content-type, detects persons and faces, computes embeddings, compares with stored embeddings, applies threshold.
  - Common issues: missing embeddings file, no faces detected, InsightFace load failure, empty uploads.

**Section sources**
- [resize.py:20-32](file://backend/routes/resize.py#L20-L32)
- [face_detection.py:23-29](file://backend/routes/face_detection.py#L23-L29)
- [face_verification.py:108-114](file://backend/routes/face_verification.py#L108-L114)
- [face_verification.py:148-164](file://backend/routes/face_verification.py#L148-L164)

### Model Management and Embeddings
- Lazy-loading pattern ensures models are initialized on first use and reused across requests.
- Fallbacks:
  - Face detector falls back to person detector if face model is unavailable.
  - Embedding extractor falls back to histogram/HOG features if InsightFace fails.
- Persistence:
  - Embeddings stored in JSON under data/embeddings.json with per-person counts.

**Section sources**
- [model_utils.py:12-65](file://backend/utils/model_utils.py#L12-L65)
- [model_utils.py:132-168](file://backend/utils/model_utils.py#L132-L168)
- [face_verification.py:14-27](file://backend/routes/face_verification.py#L14-L27)

### Frontend API and Uploads
- Axios client configured with 2-minute timeout suitable for AI processing.
- Interceptors extract detailed error messages from backend responses.
- Drag-and-drop component enforces supported image formats and previews selections.
- Verification page manages thresholds, loading states, and result rendering.

**Section sources**
- [api.js:6-9](file://frontend/src/services/api.js#L6-L9)
- [api.js:20-25](file://frontend/src/services/api.js#L20-L25)
- [DragDropUpload.jsx:7-11](file://frontend/src/components/DragDropUpload.jsx#L7-L11)
- [FaceVerification.jsx:37-140](file://frontend/src/pages/FaceVerification.jsx#L37-L140)

## Dependency Analysis
- Backend depends on:
  - Ultralytics YOLO for detection.
  - InsightFace for embeddings (fallback available).
  - OpenCV and Pillow for image ops.
- Frontend depends on:
  - Axios for HTTP.
  - Vite proxy for local development to avoid CORS during dev.

```mermaid
graph LR
FE["Frontend<br/>api.js, components"] --> AX["Axios"]
AX --> BE["FastAPI<br/>main.py"]
BE --> RES["routes/resize.py"]
BE --> DET["routes/face_detection.py"]
BE --> VER["routes/face_verification.py"]
DET --> IU["utils/image_utils.py"]
VER --> IU
DET --> MU["utils/model_utils.py"]
VER --> MU
```

**Diagram sources**
- [api.js:2-99](file://frontend/src/services/api.js#L2-L99)
- [main.py:28-51](file://backend/main.py#L28-L51)
- [resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)

**Section sources**
- [package.json:12-34](file://frontend/package.json#L12-L34)
- [vite.config.js:7-24](file://frontend/vite.config.js#L7-L24)

## Performance Considerations
- Model initialization:
  - Lazy loading prevents cold-start latency on first request; subsequent calls reuse models.
  - Ensure sufficient RAM for YOLO and InsightFace models.
- Image processing:
  - Prefer JPEG/WebP for smaller uploads; avoid oversized inputs.
  - Resize early to reduce downstream computation.
- Embedding storage:
  - Keep embeddings.json compact; remove unused entries periodically.
- Frontend:
  - Use previews judiciously; large previews increase bandwidth.
  - Avoid excessive re-renders by managing state efficiently.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide

### Backend: Model Loading Problems
Symptoms:
- First inference takes very long.
- Errors indicating model not found or download blocked.
- Runtime warnings about InsightFace load failure.

Diagnostics:
- Confirm model files exist under backend/models or allow automatic download.
- Check filesystem permissions for backend/data and backend/models.
- Verify Python virtual environment and installed packages.

Recovery:
- Place yolov8n.pt and yolov8n-face.pt under backend/models or rely on automatic download.
- Install InsightFace if embedding accuracy is desired; otherwise, rely on fallback features.
- Restart backend after adding models.

**Section sources**
- [model_utils.py:12-65](file://backend/utils/model_utils.py#L12-L65)
- [main.py:19-25](file://backend/main.py#L19-L25)

### Backend: CORS Configuration Errors
Symptoms:
- Browser console shows CORS errors for /api/* endpoints.
- Frontend receives blocked responses despite running on localhost.

Diagnostics:
- Confirm CORS middleware allows origins and credentials.
- Verify frontend base URL matches backend origin.

Recovery:
- Keep current wildcard origins for development; tighten in production.
- Ensure frontend and backend ports match proxy configuration.

**Section sources**
- [main.py:35-42](file://backend/main.py#L35-L42)
- [vite.config.js:9-22](file://frontend/vite.config.js#L9-L22)

### Backend: File Upload Failures
Symptoms:
- 400 Bad Request for invalid content-type.
- Empty or corrupted saved files.
- Disk write errors.

Diagnostics:
- Check allowed content-types in routers.
- Verify upload directory permissions.
- Inspect save routine and file sizes.

Recovery:
- Restrict uploads to supported formats (JPG, PNG, WebP, BMP for verification/detection).
- Ensure backend has write access to uploads and outputs directories.
- Retry uploads with smaller files.

**Section sources**
- [face_verification.py:45-52](file://backend/routes/face_verification.py#L45-L52)
- [face_detection.py:23-29](file://backend/routes/face_detection.py#L23-L29)
- [image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)

### Backend: AI Model-Related Issues
Symptoms:
- No faces detected even with clear images.
- Embedding generation returns None.
- Threshold-based mismatches.

Diagnostics:
- Confirm face detector fallback to person detector is working.
- Check InsightFace availability and logs.
- Validate embeddings.json presence and structure.

Recovery:
- Register multiple clear face images per person.
- Lower threshold cautiously if strictness causes false negatives.
- Rebuild embeddings after correcting registrations.

**Section sources**
- [model_utils.py:110-129](file://backend/utils/model_utils.py#L110-L129)
- [model_utils.py:132-168](file://backend/utils/model_utils.py#L132-L168)
- [face_verification.py:14-27](file://backend/routes/face_verification.py#L14-L27)

### Backend: Memory Constraints
Symptoms:
- Out-of-memory errors during detection or embedding.
- Slow inference times.

Diagnostics:
- Monitor system memory during processing.
- Reduce batch size or image resolution.

Recovery:
- Use smaller input images.
- Limit concurrent requests.
- Offload heavy workloads to GPU-enabled environments if available.

[No sources needed since this section provides general guidance]

### Frontend: API Connectivity Issues
Symptoms:
- Network errors or timeouts.
- “An error occurred” messages.

Diagnostics:
- Check Vite proxy configuration for /api, /outputs, /uploads.
- Verify backend is running on http://localhost:8000.
- Inspect browser network tab for blocked requests.

Recovery:
- Start backend before frontend.
- Adjust proxy target if backend runs elsewhere.
- Increase timeout in Axios if needed.

**Section sources**
- [vite.config.js:7-24](file://frontend/vite.config.js#L7-L24)
- [api.js:6-9](file://frontend/src/services/api.js#L6-L9)
- [api.js:20-25](file://frontend/src/services/api.js#L20-L25)

### Frontend: Component Rendering Errors
Symptoms:
- Upload zone not responding.
- Preview not appearing.
- Tabs not switching.

Diagnostics:
- Ensure DragDropUpload props are passed correctly.
- Verify FileReader usage and state updates.
- Check React component lifecycle and event handlers.

Recovery:
- Reinitialize component state on file selection.
- Validate accepted file types and multiple selection behavior.
- Confirm routing and layout wrap pages.

**Section sources**
- [DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [FaceVerification.jsx:24-485](file://frontend/src/pages/FaceVerification.jsx#L24-L485)
- [App.jsx:11-27](file://frontend/src/App.jsx#L11-L27)

### Frontend: Browser Compatibility
Symptoms:
- Icons or modern JS features not rendering.
- Proxy not working in some browsers.

Diagnostics:
- Check browser support for ES modules and fetch.
- Verify Tailwind and polyfills if targeting older browsers.

Recovery:
- Use latest Chromium-based browsers for development.
- Add polyfills if legacy browser support is required.

**Section sources**
- [package.json:12-34](file://frontend/package.json#L12-L34)

### Logging Guidance
- Backend:
  - Startup/shutdown prints indicate lifecycle events.
  - Model utilities print load status and errors.
  - API routers raise HTTP exceptions with detailed messages.
- Frontend:
  - Axios response interceptor surfaces backend error.detail.
  - UI toast notifications display actionable feedback.

**Section sources**
- [main.py:22-25](file://backend/main.py#L22-L25)
- [model_utils.py:25](file://backend/utils/model_utils.py#L25)
- [model_utils.py:61-64](file://backend/utils/model_utils.py#L61-L64)
- [face_verification.py:93-94](file://backend/routes/face_verification.py#L93-L94)
- [api.js:20-25](file://frontend/src/services/api.js#L20-L25)

## FAQ

Q: What image formats are supported?
A: Supported formats include JPG, PNG, WebP, BMP for verification and detection; GIF is allowed for resizing.

**Section sources**
- [face_verification.py:45-52](file://backend/routes/face_verification.py#L45-L52)
- [face_detection.py:23-29](file://backend/routes/face_detection.py#L23-L29)
- [resize.py:20-26](file://backend/routes/resize.py#L20-L26)

Q: How do I adjust the verification threshold?
A: Use the threshold slider in the verification tab; values range from 0.0 (lenient) to 1.0 (strict).

**Section sources**
- [FaceVerification.jsx:332-358](file://frontend/src/pages/FaceVerification.jsx#L332-L358)

Q: Why am I not seeing face detections?
A: Ensure images contain visible faces; try higher-resolution images and good lighting. The system falls back to a person detector if face detection yields none.

**Section sources**
- [model_utils.py:110-129](file://backend/utils/model_utils.py#L110-L129)

Q: How are embeddings stored and managed?
A: Embeddings are stored in JSON under data/embeddings.json with per-person lists and counts. You can view and delete registered persons from the UI.

**Section sources**
- [face_verification.py:14-27](file://backend/routes/face_verification.py#L14-L27)
- [face_verification.py:230-261](file://backend/routes/face_verification.py#L230-L261)

Q: What should I do if InsightFace fails to load?
A: The system automatically falls back to a histogram-based feature extraction. Accuracy may vary; install InsightFace for better embeddings.

**Section sources**
- [model_utils.py:56-65](file://backend/utils/model_utils.py#L56-L65)
- [model_utils.py:132-168](file://backend/utils/model_utils.py#L132-L168)

Q: How do I fix CORS errors in development?
A: Ensure Vite proxy forwards /api, /outputs, and /uploads to the backend. Keep wildcard origins acceptable for development.

**Section sources**
- [vite.config.js:9-22](file://frontend/vite.config.js#L9-L22)
- [main.py:35-42](file://backend/main.py#L35-L42)

Q: How long does verification take?
A: Expect 1–2 minutes depending on image size and model downloads. Subsequent runs reuse cached models.

**Section sources**
- [api.js:8](file://frontend/src/services/api.js#L8)
- [model_utils.py:12-26](file://backend/utils/model_utils.py#L12-L26)

Q: Can I run this in production?
A: Yes, but tighten CORS, secure endpoints, manage model persistence, and monitor resources.

[No sources needed since this section provides general guidance]

## Conclusion
This guide consolidates actionable steps to diagnose and resolve common issues across the Face Verification System. By validating model availability, ensuring proper CORS and upload handling, optimizing image sizes, and leveraging the provided logging and recovery procedures, most problems can be resolved quickly. For production deployments, harden security, monitor performance, and maintain model artifacts carefully.