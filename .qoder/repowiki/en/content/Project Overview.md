# Project Overview

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [backend/main.py](file://backend/main.py)
- [backend/requirements.txt](file://backend/requirements.txt)
- [backend/routes/resize.py](file://backend/routes/resize.py)
- [backend/routes/face_detection.py](file://backend/routes/face_detection.py)
- [backend/routes/face_verification.py](file://backend/routes/face_verification.py)
- [backend/utils/image_utils.py](file://backend/utils/image_utils.py)
- [backend/utils/model_utils.py](file://backend/utils/model_utils.py)
- [frontend/package.json](file://frontend/package.json)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/pages/Home.jsx](file://frontend/src/pages/Home.jsx)
- [frontend/src/components/Layout.jsx](file://frontend/src/components/Layout.jsx)
- [frontend/src/components/Sidebar.jsx](file://frontend/src/components/Sidebar.jsx)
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
9. [Conclusion](#conclusion)

## Introduction
This Face Verification System is an AI-powered full-stack web application designed to deliver three primary capabilities:
- Image Resizing: High-quality resizing of uploaded images with dimension validation and preview.
- Face Detection & Cropping: Human face detection using YOLOv8-face, with bounding boxes drawn and individual faces cropped.
- Person Identification & Face Verification: Person registration with face embeddings and subsequent identity verification against registered individuals using cosine similarity.

The system integrates modern technologies:
- Backend built with FastAPI for robust REST API endpoints.
- Frontend built with React and Vite for a responsive, user-friendly interface.
- AI models powered by YOLOv8 for person and face detection, and InsightFace/ArcFace for face embeddings with a HOG fallback.
- Image processing handled by OpenCV and Pillow.

Key value propositions:
- End-to-end pipeline from upload to verified results.
- Real-time processing with clear feedback and confidence scores.
- Modular design enabling easy extension and maintenance.
- Developer-friendly setup with auto-downloading AI models on first use.

## Project Structure
The repository follows a clear separation of concerns:
- backend: FastAPI application, route handlers, utilities for image processing and model management, and static asset mounting for outputs/uploads.
- frontend: React application with routing, theme/context providers, UI components, and API service layer.

```mermaid
graph TB
subgraph "Backend"
M["FastAPI App<br/>backend/main.py"]
RZ["Routes<br/>backend/routes/resize.py"]
FD["Routes<br/>backend/routes/face_detection.py"]
FV["Routes<br/>backend/routes/face_verification.py"]
IU["Image Utils<br/>backend/utils/image_utils.py"]
MU["Model Utils<br/>backend/utils/model_utils.py"]
MOD["Models<br/>backend/models/"]
DATA["Embeddings Store<br/>backend/data/embeddings.json"]
end
subgraph "Frontend"
APP["React App<br/>frontend/src/App.jsx"]
LYT["Layout<br/>frontend/src/components/Layout.jsx"]
SB["Sidebar<br/>frontend/src/components/Sidebar.jsx"]
API["API Service<br/>frontend/src/services/api.js"]
HOME["Home Page<br/>frontend/src/pages/Home.jsx"]
end
APP --> API
API --> M
M --> RZ
M --> FD
M --> FV
RZ --> IU
FD --> IU
FD --> MU
FV --> IU
FV --> MU
FV --> DATA
M --> MOD
APP --> LYT --> SB
APP --> HOME
```

**Diagram sources**
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [backend/routes/resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/routes/face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)
- [frontend/src/App.jsx:1-31](file://frontend/src/App.jsx#L1-L31)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [frontend/src/pages/Home.jsx:1-132](file://frontend/src/pages/Home.jsx#L1-L132)
- [frontend/src/components/Layout.jsx:1-19](file://frontend/src/components/Layout.jsx#L1-L19)
- [frontend/src/components/Sidebar.jsx:1-120](file://frontend/src/components/Sidebar.jsx#L1-L120)

**Section sources**
- [README.md:16-62](file://README.md#L16-L62)
- [backend/main.py:13-51](file://backend/main.py#L13-L51)
- [frontend/src/App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)

## Core Components
This section outlines the three core modules and their responsibilities.

- Image Resizing Module
  - Purpose: Accepts an image and target dimensions, validates inputs, resizes the image using high-quality interpolation, and returns both original and resized images for preview and download.
  - Key behaviors: Dimension validation, safe file saving, high-quality resize, and URL generation for frontend previews.
  - Related files: [backend/routes/resize.py:9-56](file://backend/routes/resize.py#L9-L56), [backend/utils/image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47).

- Face Detection & Cropping Module
  - Purpose: Detects human faces using YOLOv8-face, draws bounding boxes, crops individual faces, and returns metadata including confidence scores and counts.
  - Key behaviors: Model loading and inference, bounding box drawing, per-face cropping, and structured response composition.
  - Related files: [backend/routes/face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81), [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129), [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129).

- Person Identification & Face Verification Module
  - Purpose: Registers persons by generating and storing face embeddings; verifies identities by comparing detected faces against registered embeddings using cosine similarity.
  - Key behaviors: Embedding persistence, person registration, verification with thresholds, labeling unknowns, and combined bounding box overlays.
  - Related files: [backend/routes/face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262), [backend/utils/model_utils.py:132-189](file://backend/utils/model_utils.py#L132-L189).

**Section sources**
- [README.md:64-89](file://README.md#L64-L89)
- [backend/routes/resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [backend/routes/face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [backend/routes/face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262)

## Architecture Overview
The system employs a clean separation between frontend and backend:
- Frontend (React) handles UI, routing, and user interactions, communicating with the backend via Axios.
- Backend (FastAPI) exposes REST endpoints, manages AI model lifecycle, performs image processing, and persists embeddings.
- Static assets for uploads and outputs are served directly by the backend.

```mermaid
sequenceDiagram
participant U as "User"
participant FE as "Frontend (React)"
participant API as "Axios Client<br/>frontend/src/services/api.js"
participant BE as "FastAPI App<br/>backend/main.py"
participant RZ as "Resize Router<br/>backend/routes/resize.py"
participant FD as "Face Detection Router<br/>backend/routes/face_detection.py"
participant FV as "Face Verification Router<br/>backend/routes/face_verification.py"
participant IU as "Image Utils<br/>backend/utils/image_utils.py"
participant MU as "Model Utils<br/>backend/utils/model_utils.py"
U->>FE : "Select module and upload image"
FE->>API : "Send multipart/form-data"
API->>BE : "HTTP POST /api/*"
alt Resize
BE->>RZ : "Dispatch to resize route"
RZ->>IU : "Save upload + resize image"
IU-->>RZ : "Paths and dimensions"
RZ-->>API : "Response with URLs"
else Face Detection
BE->>FD : "Dispatch to face detection route"
FD->>MU : "Detect faces (YOLOv8-face)"
FD->>IU : "Draw boxes + crop faces"
IU-->>FD : "Output paths"
FD-->>API : "Response with detections"
else Verification
BE->>FV : "Dispatch to verification route"
FV->>MU : "Detect persons + faces"
FV->>IU : "Draw combined boxes"
FV->>MU : "Compute embeddings + similarity"
MU-->>FV : "Matches and scores"
FV-->>API : "Response with identities"
end
API-->>FE : "JSON response"
FE-->>U : "Render results and downloads"
```

**Diagram sources**
- [frontend/src/services/api.js:27-90](file://frontend/src/services/api.js#L27-L90)
- [backend/main.py:48-51](file://backend/main.py#L48-L51)
- [backend/routes/resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [backend/routes/face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [backend/routes/face_verification.py:97-227](file://backend/routes/face_verification.py#L97-L227)
- [backend/utils/image_utils.py:10-136](file://backend/utils/image_utils.py#L10-L136)
- [backend/utils/model_utils.py:68-189](file://backend/utils/model_utils.py#L68-L189)

## Detailed Component Analysis

### Backend Application (FastAPI)
- Responsibilities:
  - Initialize directories for uploads, outputs, and data.
  - Configure CORS and mount static directories for serving images.
  - Register routers for the three modules.
  - Provide health checks and root endpoint.
- Design notes:
  - Uses lifespan for startup/shutdown logging.
  - Static file mounting enables direct image access via URLs.
- Related files: [backend/main.py:18-75](file://backend/main.py#L18-L75)

**Section sources**
- [backend/main.py:18-75](file://backend/main.py#L18-L75)

### Image Resizing Module
- Responsibilities:
  - Validate file type and dimensions.
  - Save uploaded file and resize using Pillow with high-quality resampling.
  - Return original and resized image URLs along with dimensions.
- Implementation highlights:
  - Dimension validation prevents invalid or excessive sizes.
  - Unique filenames generated to avoid collisions.
- Related files: [backend/routes/resize.py:9-56](file://backend/routes/resize.py#L9-L56), [backend/utils/image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

```mermaid
flowchart TD
Start(["Resize Request"]) --> ValidateType["Validate Content Type"]
ValidateType --> TypeOK{"Allowed Type?"}
TypeOK --> |No| ErrType["HTTP 400: Invalid Type"]
TypeOK --> |Yes| ValidateDim["Validate Dimensions"]
ValidateDim --> DimOK{"Valid Dimensions?"}
DimOK --> |No| ErrDim["HTTP 400: Invalid Dimensions"]
DimOK --> |Yes| Save["Save Upload File"]
Save --> Resize["Resize Image (Pillow)"]
Resize --> BuildURLs["Build Original/Resized URLs"]
BuildURLs --> Done(["Return Success"])
ErrType --> Done
ErrDim --> Done
```

**Diagram sources**
- [backend/routes/resize.py:20-32](file://backend/routes/resize.py#L20-L32)
- [backend/utils/image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)
- [backend/utils/image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

**Section sources**
- [backend/routes/resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [backend/utils/image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

### Face Detection & Cropping Module
- Responsibilities:
  - Validate image type.
  - Detect faces using YOLOv8-face, optionally fall back to InsightFace/HOG.
  - Draw bounding boxes and crop faces with padding.
  - Return detection image, cropped faces, counts, and confidence details.
- Implementation highlights:
  - Lazy-loading of YOLO and InsightFace models with thread-safe locking.
  - Robust fallback logic for face detection and embedding computation.
- Related files: [backend/routes/face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81), [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129), [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Axios"
participant BE as "Face Detection Router"
participant MU as "Model Utils"
participant IU as "Image Utils"
FE->>API : "POST /api/detect-face"
API->>BE : "FormData"
BE->>MU : "detect_faces(image_path)"
MU-->>BE : "Faces with bboxes and conf"
BE->>IU : "draw_bounding_boxes(image, faces)"
IU-->>BE : "Detection image path"
BE->>IU : "crop_faces(image, faces)"
IU-->>BE : "Cropped filenames"
BE-->>API : "Response with URLs and details"
API-->>FE : "Render detections"
```

**Diagram sources**
- [backend/routes/face_detection.py:35-58](file://backend/routes/face_detection.py#L35-L58)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)

**Section sources**
- [backend/routes/face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)

### Person Identification & Face Verification Module
- Responsibilities:
  - Registration: Accept multiple face images, compute embeddings, and persist them under a person’s name.
  - Verification: Detect persons and faces, compute embeddings, compare against stored embeddings, and label identities with confidence.
  - Management: List and delete registered persons.
- Implementation highlights:
  - Embeddings stored in a JSON file keyed by person name.
  - Threshold-based decision for known vs. unknown identities.
  - Combined bounding boxes for persons and faces in verification output.
- Related files: [backend/routes/face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262), [backend/utils/model_utils.py:132-189](file://backend/utils/model_utils.py#L132-L189)

```mermaid
flowchart TD
RegStart(["Registration"]) --> SaveImgs["Save Face Images"]
SaveImgs --> Extract["Extract Faces + Embeddings"]
Extract --> Store["Persist Embeddings (JSON)"]
Store --> RegDone(["Success"])
VerStart(["Verification"]) --> DetectPF["Detect Persons + Faces"]
DetectPF --> ForEachFace{"For each face"}
ForEachFace --> Emb["Compute Embedding"]
Emb --> Compare["Cosine Similarity vs Stored"]
Compare --> BestMatch{"Best Score >= Threshold?"}
BestMatch --> |Yes| LabelKnown["Label Known Identity"]
BestMatch --> |No| LabelUnknown["Label Unknown Person"]
LabelKnown --> Box["Add Labeled Box"]
LabelUnknown --> Box
Box --> ForEachFace
ForEachFace --> |Done| Draw["Draw Combined Boxes"]
Draw --> VerDone(["Return Results"])
```

**Diagram sources**
- [backend/routes/face_verification.py:97-227](file://backend/routes/face_verification.py#L97-L227)
- [backend/utils/model_utils.py:132-189](file://backend/utils/model_utils.py#L132-L189)

**Section sources**
- [backend/routes/face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262)
- [backend/utils/model_utils.py:132-189](file://backend/utils/model_utils.py#L132-L189)

### Frontend Application (React)
- Routing and Layout:
  - Central routing with nested layout and sidebar navigation.
  - Theme provider and toast container for UX enhancements.
- API Integration:
  - Axios client configured with base URL and extended timeout for AI tasks.
  - Helper functions for each module’s endpoints.
- Pages:
  - Home page presents module cards and statistics.
  - Dedicated pages for each module with upload and result rendering.
- Related files: [frontend/src/App.jsx:11-28](file://frontend/src/App.jsx#L11-L28), [frontend/src/components/Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18), [frontend/src/components/Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119), [frontend/src/services/api.js:27-90](file://frontend/src/services/api.js#L27-L90), [frontend/src/pages/Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)

**Section sources**
- [frontend/src/App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [frontend/src/components/Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [frontend/src/components/Sidebar.jsx:24-119](file://frontend/src/components/Sidebar.jsx#L24-L119)
- [frontend/src/services/api.js:27-90](file://frontend/src/services/api.js#L27-L90)
- [frontend/src/pages/Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)

## Dependency Analysis
- Backend dependencies (selected):
  - FastAPI, Uvicorn, Pillow, opencv-python, numpy, ultralytics, insightface, onnxruntime, pydantic, aiofiles.
- Frontend dependencies (selected):
  - React, react-dom, react-router-dom, axios, react-icons, react-webcam.
- Inter-module dependencies:
  - Routes depend on image_utils and model_utils.
  - Verification module depends on embeddings persisted in data/.
  - Frontend depends on backend endpoints and static image URLs.

```mermaid
graph LR
subgraph "Backend"
REQ["requirements.txt"]
MAIN["backend/main.py"]
RESIZE["routes/resize.py"]
FACEDET["routes/face_detection.py"]
FACEVER["routes/face_verification.py"]
IMGUTIL["utils/image_utils.py"]
MODELUT["utils/model_utils.py"]
end
subgraph "Frontend"
PKG["package.json"]
APP["src/App.jsx"]
API["src/services/api.js"]
end
REQ --> MAIN
MAIN --> RESIZE
MAIN --> FACEDET
MAIN --> FACEVER
RESIZE --> IMGUTIL
FACEDET --> IMGUTIL
FACEDET --> MODELUT
FACEVER --> IMGUTIL
FACEVER --> MODELUT
PKG --> APP
APP --> API
```

**Diagram sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [backend/main.py:9-11](file://backend/main.py#L9-L11)
- [backend/routes/resize.py:3-4](file://backend/routes/resize.py#L3-L4)
- [backend/routes/face_detection.py:3-5](file://backend/routes/face_detection.py#L3-L5)
- [backend/routes/face_verification.py:4-6](file://backend/routes/face_verification.py#L4-L6)
- [backend/utils/image_utils.py:2-7](file://backend/utils/image_utils.py#L2-L7)
- [backend/utils/model_utils.py:2-9](file://backend/utils/model_utils.py#L2-L9)
- [frontend/package.json:12-34](file://frontend/package.json#L12-L34)
- [frontend/src/App.jsx:2-5](file://frontend/src/App.jsx#L2-L5)
- [frontend/src/services/api.js:4](file://frontend/src/services/api.js#L4)

**Section sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-13)
- [frontend/package.json:12-34](file://frontend/package.json#L12-L34)

## Performance Considerations
- Model Loading:
  - Models are lazily loaded and cached globally with thread-safe locks to avoid redundant initialization and improve throughput under concurrent requests.
- Image Processing:
  - Pillow is used for high-quality resizing; OpenCV for bounding box drawing and cropping to maintain performance.
- Embedding Computation:
  - InsightFace is preferred for embeddings; a HOG-based fallback ensures resilience when InsightFace is unavailable.
- Network and Timeouts:
  - Frontend Axios client uses a generous timeout to accommodate AI model processing latency.
- Recommendations:
  - Pre-warm models by making an initial health check or first inference call during deployment.
  - Consider GPU acceleration for YOLO and InsightFace if available.
  - Monitor disk usage for uploads/outputs and periodically prune temporary files.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Backend startup and health:
  - Use the health endpoint to confirm all modules are active.
  - Ensure models directory contains required weights or allow auto-download on first use.
- Frontend connectivity:
  - Verify the backend URL matches the frontend base URL and ports.
  - Check CORS configuration if cross-origin requests fail.
- Image uploads:
  - Confirm supported content types and dimension limits.
  - Ensure sufficient disk space in uploads and outputs directories.
- Model availability:
  - If InsightFace fails to load, the system falls back to HOG-based embeddings; embeddings may be less accurate.
- Error handling:
  - API responses include detailed messages; frontend interceptors surface errors to users.

**Section sources**
- [backend/main.py:64-75](file://backend/main.py#L64-L75)
- [backend/routes/resize.py:20-32](file://backend/routes/resize.py#L20-L32)
- [backend/utils/model_utils.py:50-65](file://backend/utils/model_utils.py#L50-L65)
- [frontend/src/services/api.js:18-25](file://frontend/src/services/api.js#L18-L25)

## Conclusion
The Face Verification System delivers a cohesive, scalable solution for image resizing, face detection/cropping, and person identification/verification. Its modular backend and intuitive React frontend enable rapid iteration and deployment. By leveraging YOLOv8 and InsightFace with robust fallbacks, the system balances accuracy and reliability. Developers can extend modules, integrate additional models, or adapt the UI while maintaining clear separation of concerns and strong error handling.

[No sources needed since this section summarizes without analyzing specific files]