# Architecture Overview

<cite>
**Referenced Files in This Document**
- [backend/main.py](file://backend/main.py)
- [backend/routes/resize.py](file://backend/routes/resize.py)
- [backend/routes/face_detection.py](file://backend/routes/face_detection.py)
- [backend/routes/face_verification.py](file://backend/routes/face_verification.py)
- [backend/utils/image_utils.py](file://backend/utils/image_utils.py)
- [backend/utils/model_utils.py](file://backend/utils/model_utils.py)
- [backend/requirements.txt](file://backend/requirements.txt)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/pages/ImageResizer.jsx](file://frontend/src/pages/ImageResizer.jsx)
- [frontend/src/pages/FaceDetection.jsx](file://frontend/src/pages/FaceDetection.jsx)
- [frontend/src/pages/FaceVerification.jsx](file://frontend/src/pages/FaceVerification.jsx)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/package.json](file://frontend/package.json)
- [frontend/src/components/DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
- [frontend/src/components/ResultCard.jsx](file://frontend/src/components/ResultCard.jsx)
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
This document presents the architecture of the Face Verification System, a modular web application integrating a FastAPI backend and a React SPA frontend. The system provides three primary capabilities:
- Image resizing with quality preservation
- Face detection and cropping using AI models
- Person registration and verification via face embeddings and similarity matching

The backend exposes RESTful APIs organized into three route modules, while the frontend offers a responsive user interface with drag-and-drop uploads, real-time feedback, and result visualization. Cross-cutting concerns include CORS configuration, static file serving, and proxying for development.

## Project Structure
The repository follows a clear separation of concerns:
- Backend: FastAPI application with route modules, shared utilities, and AI model management
- Frontend: React SPA with pages, components, services, and build configuration

```mermaid
graph TB
subgraph "Backend"
M["FastAPI App<br/>backend/main.py"]
RZ["Route: Image Resizer<br/>routes/resize.py"]
FD["Route: Face Detection<br/>routes/face_detection.py"]
FV["Route: Face Verification<br/>routes/face_verification.py"]
IU["Image Utils<br/>utils/image_utils.py"]
MU["Model Utils<br/>utils/model_utils.py"]
OUT["Outputs Directory<br/>static /outputs"]
UPL["Uploads Directory<br/>static /uploads"]
end
subgraph "Frontend"
APP["React App<br/>src/App.jsx"]
API["API Service<br/>src/services/api.js"]
VR["Vite Dev Server<br/>vite.config.js"]
RES["Page: Image Resizer<br/>src/pages/ImageResizer.jsx"]
DET["Page: Face Detection<br/>src/pages/FaceDetection.jsx"]
VER["Page: Face Verification<br/>src/pages/FaceVerification.jsx"]
DND["Component: DragDropUpload<br/>src/components/DragDropUpload.jsx"]
RC["Component: ResultCard<br/>src/components/ResultCard.jsx"]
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
M --> OUT
M --> UPL
VR -. proxies /api,/outputs,/uploads .-> M
RES --> DND
DET --> DND
VER --> DND
RES --> RC
DET --> RC
VER --> RC
```

**Diagram sources**
- [backend/main.py:28-51](file://backend/main.py#L28-L51)
- [backend/routes/resize.py:9-52](file://backend/routes/resize.py#L9-L52)
- [backend/routes/face_detection.py:10-77](file://backend/routes/face_detection.py#L10-L77)
- [backend/routes/face_verification.py:29-224](file://backend/routes/face_verification.py#L29-L224)
- [backend/utils/image_utils.py:10-129](file://backend/utils/image_utils.py#L10-L129)
- [backend/utils/model_utils.py:12-129](file://backend/utils/model_utils.py#L12-L129)
- [frontend/src/App.jsx:11-27](file://frontend/src/App.jsx#L11-L27)
- [frontend/src/services/api.js:28-89](file://frontend/src/services/api.js#L28-L89)
- [frontend/vite.config.js:7-22](file://frontend/vite.config.js#L7-L22)
- [frontend/src/pages/ImageResizer.jsx:10-184](file://frontend/src/pages/ImageResizer.jsx#L10-L184)
- [frontend/src/pages/FaceDetection.jsx:11-218](file://frontend/src/pages/FaceDetection.jsx#L11-L218)
- [frontend/src/pages/FaceVerification.jsx:24-483](file://frontend/src/pages/FaceVerification.jsx#L24-L483)
- [frontend/src/components/DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [frontend/src/components/ResultCard.jsx:5-61](file://frontend/src/components/ResultCard.jsx#L5-L61)

**Section sources**
- [backend/main.py:28-51](file://backend/main.py#L28-L51)
- [frontend/src/App.jsx:11-27](file://frontend/src/App.jsx#L11-L27)

## Core Components
- FastAPI application with:
  - CORS middleware configured for wildcard origins
  - Static file mounting for outputs and uploads
  - Three route modules registered under /api
- Route modules:
  - Image Resizer: validates file types and dimensions, resizes images, returns original and resized URLs
  - Face Detection: detects faces, draws bounding boxes, crops faces, returns metadata and URLs
  - Face Verification: registers persons with embeddings, verifies identities against registered persons
- Utility modules:
  - Image utilities: saving uploads, resizing, drawing boxes, cropping, dimension queries
  - Model utilities: lazy-loading YOLOv8 person/face detectors and InsightFace recognizer, embedding extraction, similarity computation
- Frontend:
  - React SPA with routing and theme/toast providers
  - API service using Axios with interceptors and long timeouts for AI tasks
  - Pages implementing module-specific workflows with reusable components

**Section sources**
- [backend/main.py:35-46](file://backend/main.py#L35-L46)
- [backend/routes/resize.py:20-32](file://backend/routes/resize.py#L20-L32)
- [backend/routes/face_detection.py:23-47](file://backend/routes/face_detection.py#L23-L47)
- [backend/routes/face_verification.py:45-76](file://backend/routes/face_verification.py#L45-L76)
- [backend/utils/image_utils.py:10-129](file://backend/utils/image_utils.py#L10-L129)
- [backend/utils/model_utils.py:12-129](file://backend/utils/model_utils.py#L12-L129)
- [frontend/src/services/api.js:6-25](file://frontend/src/services/api.js#L6-L25)

## Architecture Overview
The system employs a layered architecture:
- Presentation Layer (Frontend): React SPA with pages and components
- Business Logic Layer (Backend): Route handlers orchestrating image processing and AI workflows
- Data Layer (Backend): File storage for uploads and outputs, JSON persistence for embeddings

System boundaries:
- Backend API boundary: /api endpoints
- Static asset boundary: /outputs and /uploads mounted directories
- Frontend boundary: Vite dev server proxying API and static paths

Integration patterns:
- RESTful API with multipart/form-data for file uploads
- Static file serving for processed images
- Proxy configuration for seamless development

```mermaid
graph TB
FE["Frontend SPA<br/>React + Vite"]
API["Axios Client<br/>src/services/api.js"]
BE["FastAPI App<br/>backend/main.py"]
RZ["Route: /api/resize-image"]
FD["Route: /api/detect-face"]
FV["Route: /api/register-person<br/>/api/verify-person<br/>/api/registered-persons"]
IU["Image Utils"]
MU["Model Utils"]
FS_OUT["Static: /outputs"]
FS_UPL["Static: /uploads"]
FE --> API
API --> BE
BE --> RZ
BE --> FD
BE --> FV
RZ --> IU
FD --> IU
FD --> MU
FV --> IU
FV --> MU
BE --> FS_OUT
BE --> FS_UPL
```

**Diagram sources**
- [frontend/src/services/api.js:4-9](file://frontend/src/services/api.js#L4-L9)
- [backend/main.py:48-51](file://backend/main.py#L48-L51)
- [backend/routes/resize.py:9-52](file://backend/routes/resize.py#L9-L52)
- [backend/routes/face_detection.py:10-77](file://backend/routes/face_detection.py#L10-L77)
- [backend/routes/face_verification.py:29-224](file://backend/routes/face_verification.py#L29-L224)
- [backend/utils/image_utils.py:10-129](file://backend/utils/image_utils.py#L10-L129)
- [backend/utils/model_utils.py:12-129](file://backend/utils/model_utils.py#L12-L129)

## Detailed Component Analysis

### Backend Application Lifecycle and CORS
- Startup/shutdown lifecycle managed via lifespan context manager
- CORS enabled for wildcard origins, credentials, methods, and headers
- Static file serving for outputs and uploads directories
- Health checks exposed at root and /api/health

```mermaid
sequenceDiagram
participant Client as "Client"
participant App as "FastAPI App"
participant CORS as "CORS Middleware"
participant Router as "Route Handler"
Client->>App : GET /
App-->>Client : {message, version, status}
Client->>App : GET /api/health
App-->>Client : {status, modules}
Client->>CORS : Preflight/Request
CORS-->>Client : Allow-Origin/Credentials/Methods/Headers
```

**Diagram sources**
- [backend/main.py:54-74](file://backend/main.py#L54-L74)
- [backend/main.py:35-42](file://backend/main.py#L35-L42)

**Section sources**
- [backend/main.py:19-26](file://backend/main.py#L19-L26)
- [backend/main.py:35-46](file://backend/main.py#L35-L46)

### Image Resizer Workflow
- Validates file type and dimensions
- Saves uploaded file
- Resizes image using Pillow with high-quality sampling
- Returns original and resized URLs along with dimensions

```mermaid
sequenceDiagram
participant FE as "Frontend Page"
participant API as "API Service"
participant BE as "FastAPI App"
participant RZ as "Image Resizer Route"
participant IU as "Image Utils"
FE->>API : POST /api/resize-image (multipart)
API->>BE : Forward request
BE->>RZ : Route handler
RZ->>IU : save_upload_file()
RZ->>IU : resize_image()
IU-->>RZ : Result {dimensions, filenames}
RZ-->>API : JSON response {urls, sizes}
API-->>FE : Parsed data
```

**Diagram sources**
- [frontend/src/pages/ImageResizer.jsx:31-61](file://frontend/src/pages/ImageResizer.jsx#L31-L61)
- [frontend/src/services/api.js:28-38](file://frontend/src/services/api.js#L28-L38)
- [backend/routes/resize.py:9-52](file://backend/routes/resize.py#L9-L52)
- [backend/utils/image_utils.py:10-47](file://backend/utils/image_utils.py#L10-L47)

**Section sources**
- [backend/routes/resize.py:20-32](file://backend/routes/resize.py#L20-L32)
- [backend/utils/image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

### Face Detection Workflow
- Validates file type
- Saves uploaded file
- Detects faces using YOLOv8-face (with fallback to InsightFace)
- Draws bounding boxes and crops faces
- Returns counts, URLs, and per-face metadata

```mermaid
sequenceDiagram
participant FE as "Face Detection Page"
participant API as "API Service"
participant BE as "FastAPI App"
participant FD as "Face Detection Route"
participant MU as "Model Utils"
participant IU as "Image Utils"
FE->>API : POST /api/detect-face (multipart)
API->>BE : Forward request
BE->>FD : Route handler
FD->>MU : detect_faces()
MU-->>FD : Faces [{bbox, confidence}]
FD->>IU : draw_bounding_boxes()
FD->>IU : crop_faces()
IU-->>FD : Paths/URLs
FD-->>API : JSON {counts, urls, faces}
API-->>FE : Parsed data
```

**Diagram sources**
- [frontend/src/pages/FaceDetection.jsx:30-50](file://frontend/src/pages/FaceDetection.jsx#L30-L50)
- [frontend/src/services/api.js:40-49](file://frontend/src/services/api.js#L40-L49)
- [backend/routes/face_detection.py:10-77](file://backend/routes/face_detection.py#L10-L77)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)

**Section sources**
- [backend/routes/face_detection.py:23-47](file://backend/routes/face_detection.py#L23-L47)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)

### Face Verification Workflow
- Registration:
  - Validates names and file types
  - Extracts face embeddings (InsightFace or fallback)
  - Persists embeddings to JSON
- Verification:
  - Detects persons and faces
  - Embeds each face and compares against registered persons
  - Draws labeled bounding boxes and returns identification results

```mermaid
sequenceDiagram
participant FE as "Face Verification Page"
participant API as "API Service"
participant BE as "FastAPI App"
participant FV as "Face Verification Route"
participant MU as "Model Utils"
participant IU as "Image Utils"
FE->>API : POST /api/register-person (multipart)
API->>BE : Forward request
BE->>FV : Route handler
FV->>MU : get_face_embedding()
FV->>FV : Persist embeddings to JSON
FV-->>API : Registration result
FE->>API : POST /api/verify-person (multipart)
API->>BE : Forward request
BE->>FV : Route handler
FV->>MU : detect_persons()
FV->>MU : detect_faces()
FV->>MU : get_face_embedding()
FV->>MU : cosine_similarity()
FV->>IU : draw_bounding_boxes()
FV-->>API : Verification result {identifications}
API-->>FE : Parsed data
```

**Diagram sources**
- [frontend/src/pages/FaceVerification.jsx:75-99](file://frontend/src/pages/FaceVerification.jsx#L75-L99)
- [frontend/src/pages/FaceVerification.jsx:114-140](file://frontend/src/pages/FaceVerification.jsx#L114-L140)
- [frontend/src/services/api.js:52-84](file://frontend/src/services/api.js#L52-L84)
- [backend/routes/face_verification.py:29-224](file://backend/routes/face_verification.py#L29-L224)
- [backend/utils/model_utils.py:132-189](file://backend/utils/model_utils.py#L132-L189)
- [backend/utils/image_utils.py:59-101](file://backend/utils/image_utils.py#L59-L101)

**Section sources**
- [backend/routes/face_verification.py:14-27](file://backend/routes/face_verification.py#L14-L27)
- [backend/routes/face_verification.py:45-94](file://backend/routes/face_verification.py#L45-L94)
- [backend/routes/face_verification.py:108-224](file://backend/routes/face_verification.py#L108-L224)
- [backend/utils/model_utils.py:132-189](file://backend/utils/model_utils.py#L132-L189)

### Frontend Integration and Real-Time UX
- Routing with React Router and layout composition
- API service with request/response interceptors and extended timeout
- Drag-and-drop upload component supporting single/multiple files
- Result cards with download capability and confidence displays
- Vite proxy mapping /api, /outputs, and /uploads to backend

```mermaid
flowchart TD
Start(["User Action"]) --> Choose["Choose Module<br/>Image Resizer / Face Detection / Face Verification"]
Choose --> Upload["Drag/Drop or Browse<br/>DragDropUpload"]
Upload --> Validate["Client-side Validation<br/>Types, Dimensions, Presence"]
Validate --> Submit["Submit via Axios<br/>FormData"]
Submit --> Proxy["Vite Proxy<br/>/api → http://localhost:8000"]
Proxy --> Backend["FastAPI Routes"]
Backend --> Process["Process Image<br/>AI Models + Image Ops"]
Process --> Static["Write Outputs/Uploads"]
Static --> Response["JSON + Static URLs"]
Response --> Render["Render Results<br/>ResultCard, Stats, Images"]
Render --> Download{"Download?"}
Download --> |Yes| Fetch["GET Static URL"]
Download --> |No| End(["Done"])
Fetch --> End
```

**Diagram sources**
- [frontend/src/App.jsx:11-27](file://frontend/src/App.jsx#L11-L27)
- [frontend/src/services/api.js:6-25](file://frontend/src/services/api.js#L6-L25)
- [frontend/vite.config.js:7-22](file://frontend/vite.config.js#L7-L22)
- [frontend/src/components/DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [frontend/src/components/ResultCard.jsx:5-61](file://frontend/src/components/ResultCard.jsx#L5-L61)

**Section sources**
- [frontend/src/App.jsx:11-27](file://frontend/src/App.jsx#L11-L27)
- [frontend/src/services/api.js:6-25](file://frontend/src/services/api.js#L6-L25)
- [frontend/vite.config.js:7-22](file://frontend/vite.config.js#L7-L22)
- [frontend/src/components/DragDropUpload.jsx:5-103](file://frontend/src/components/DragDropUpload.jsx#L5-L103)
- [frontend/src/components/ResultCard.jsx:5-61](file://frontend/src/components/ResultCard.jsx#L5-L61)

## Dependency Analysis
External dependencies and runtime characteristics:
- Backend: FastAPI, Uvicorn, Pillow, OpenCV, NumPy, Ultralytics YOLO, InsightFace, ONNX Runtime, Pydantic, aiofiles
- Frontend: React, React Router, Axios, TailwindCSS via Vite

```mermaid
graph LR
subgraph "Backend"
FAST["FastAPI"]
UV["Uvicorn"]
PIL["Pillow"]
CV["OpenCV"]
NP["NumPy"]
UL["Ultralytics YOLO"]
IF["InsightFace"]
ORT["ONNX Runtime"]
PY["Pydantic"]
AF["aiofiles"]
end
subgraph "Frontend"
RE["React"]
RR["React Router"]
AX["Axios"]
VT["Vite/Tailwind"]
end
FAST --> UL
FAST --> IF
IF --> ORT
FAST --> CV
FAST --> NP
FAST --> PIL
FAST --> AF
RE --> RR
RE --> AX
AX --> FAST
VT --> RE
```

**Diagram sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [frontend/package.json:12-34](file://frontend/package.json#L12-L34)

**Section sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [frontend/package.json:12-34](file://frontend/package.json#L12-L34)

## Performance Considerations
- AI model initialization:
  - Lazy loading with thread-safe locks prevents redundant loads
  - Models are loaded on first use and reused during the process lifetime
- Image processing:
  - Pillow-based resizing ensures high-quality scaling
  - OpenCV-based bounding box drawing and cropping minimize overhead
- Network and I/O:
  - Static file serving reduces dynamic generation costs
  - Async file writes and streaming uploads improve throughput
- Frontend responsiveness:
  - Long timeouts accommodate AI processing latency
  - Progressive rendering of results and previews enhances UX

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and remedies:
- CORS errors:
  - Ensure frontend runs on a port proxied to backend (development) or origin matches backend configuration
- Model loading failures:
  - Verify model files exist in models/ or allow automatic downloads
  - Confirm InsightFace installation and ONNX Runtime availability
- File type or dimension errors:
  - Validate allowed content types and dimension bounds on client and server
- Static image not displaying:
  - Confirm /outputs and /uploads are mounted and files are written to expected paths
- Slow verification:
  - Adjust confidence threshold to reduce false positives
  - Ensure sufficient embeddings are registered for reliable matching

**Section sources**
- [backend/main.py:35-42](file://backend/main.py#L35-L42)
- [backend/utils/model_utils.py:12-65](file://backend/utils/model_utils.py#L12-L65)
- [backend/routes/resize.py:20-32](file://backend/routes/resize.py#L20-L32)
- [backend/routes/face_detection.py:23-29](file://backend/routes/face_detection.py#L23-L29)
- [backend/routes/face_verification.py:108-114](file://backend/routes/face_verification.py#L108-L114)

## Conclusion
The Face Verification System demonstrates a clean layered architecture with well-defined boundaries between presentation, business logic, and data. The modular route design, shared utilities, and AI model management enable scalable enhancements. The React frontend integrates seamlessly with the backend through REST APIs and static file serving, delivering a responsive and robust user experience. Cross-cutting concerns such as CORS, static serving, and development proxying are implemented to support smooth development and production deployment.