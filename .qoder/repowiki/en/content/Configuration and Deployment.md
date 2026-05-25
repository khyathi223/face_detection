# Configuration and Deployment

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [backend/main.py](file://backend/main.py)
- [backend/requirements.txt](file://backend/requirements.txt)
- [backend/utils/model_utils.py](file://backend/utils/model_utils.py)
- [backend/utils/image_utils.py](file://backend/utils/image_utils.py)
- [backend/routes/resize.py](file://backend/routes/resize.py)
- [backend/routes/face_detection.py](file://backend/routes/face_detection.py)
- [backend/routes/face_verification.py](file://backend/routes/face_verification.py)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/tailwind.config.js](file://frontend/tailwind.config.js)
- [frontend/package.json](file://frontend/package.json)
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
10. [Appendices](#appendices)

## Introduction
This document provides comprehensive configuration and deployment guidance for the Face Verification System. It covers environment configuration (development vs production), CORS setup, static file serving, model management (installation, auto-download, manual placement), deployment strategies (local, Docker, and cloud), performance optimization, resource requirements, monitoring, maintenance, and troubleshooting.

## Project Structure
The system consists of:
- Backend: FastAPI application with three functional modules (image resizing, face detection/cropping, person verification), model utilities, and image processing utilities.
- Frontend: React + Vite application with Tailwind CSS, configured with a development proxy to the backend.

Key runtime directories:
- uploads: temporary storage for uploaded images.
- outputs: generated detection/cropped/resized images served statically.
- data: persisted JSON database of registered person embeddings.
- models: YOLO model weights (auto-downloaded; optional manual placement).

```mermaid
graph TB
subgraph "Backend"
A["FastAPI App<br/>main.py"]
B["Routes"]
C["Utils"]
D["Models Dir"]
E["Static Outputs (/outputs, /uploads)"]
end
subgraph "Frontend"
F["Vite Dev Server<br/>vite.config.js"]
end
F --> |"HTTP /api/*"| A
F --> |"HTTP /outputs, /uploads"| E
A --> B
A --> C
A --> D
A --> E
```

**Diagram sources**
- [backend/main.py:28-51](file://backend/main.py#L28-L51)
- [backend/routes/resize.py:9-55](file://backend/routes/resize.py#L9-L55)
- [backend/routes/face_detection.py:10-80](file://backend/routes/face_detection.py#L10-L80)
- [backend/routes/face_verification.py:29-261](file://backend/routes/face_verification.py#L29-L261)
- [frontend/vite.config.js:7-24](file://frontend/vite.config.js#L7-L24)

**Section sources**
- [README.md:16-62](file://README.md#L16-L62)
- [backend/main.py:13-46](file://backend/main.py#L13-L46)

## Core Components
- Environment and lifecycle management:
  - Creates required directories at startup.
  - Registers CORS middleware allowing all origins/methods/headers.
  - Serves static files from outputs and uploads under /outputs and /uploads.
  - Includes three API routers under /api prefix.
- Model management:
  - Lazy-loading of YOLO person and face detection models.
  - Optional InsightFace-based face recognition with fallback to HOG features.
  - Auto-download of models on first use if not present locally.
- Image processing utilities:
  - Save uploads, resize images, draw bounding boxes, crop faces, and compute dimensions.
- API modules:
  - Image Resizer: validates file types and dimensions, resizes via Pillow, returns URLs.
  - Face Detection: validates file types, detects faces, draws boxes, crops faces, returns metadata.
  - Face Verification: registers persons by storing embeddings, verifies persons by comparing embeddings with cosine similarity.

**Section sources**
- [backend/main.py:13-75](file://backend/main.py#L13-L75)
- [backend/utils/model_utils.py:12-189](file://backend/utils/model_utils.py#L12-L189)
- [backend/utils/image_utils.py:10-136](file://backend/utils/image_utils.py#L10-L136)
- [backend/routes/resize.py:9-55](file://backend/routes/resize.py#L9-L55)
- [backend/routes/face_detection.py:10-80](file://backend/routes/face_detection.py#L10-L80)
- [backend/routes/face_verification.py:29-261](file://backend/routes/face_verification.py#L29-L261)

## Architecture Overview
High-level flow:
- Frontend runs on Vite dev server and proxies API and static asset requests to the backend.
- Backend FastAPI app exposes REST endpoints and serves static outputs/uploads.
- Models are lazily loaded and cached after first use.
- Image processing utilities handle IO and transformations.

```mermaid
graph TB
FE["Frontend Vite Dev Server<br/>vite.config.js"]
API["FastAPI App<br/>main.py"]
RES["Route: Resize<br/>routes/resize.py"]
DET["Route: Face Detection<br/>routes/face_detection.py"]
VER["Route: Face Verification<br/>routes/face_verification.py"]
IMG["Image Utils<br/>utils/image_utils.py"]
MOD["Model Utils<br/>utils/model_utils.py"]
OUT["Static Outputs (/outputs)"]
UPL["Static Uploads (/uploads)"]
FE --> |"/api/*"| API
FE --> |"/outputs"| OUT
FE --> |"/uploads"| UPL
API --> RES
API --> DET
API --> VER
RES --> IMG
DET --> IMG
DET --> MOD
VER --> IMG
VER --> MOD
MOD --> MOD
```

**Diagram sources**
- [frontend/vite.config.js:7-24](file://frontend/vite.config.js#L7-L24)
- [backend/main.py:28-51](file://backend/main.py#L28-L51)
- [backend/routes/resize.py:9-55](file://backend/routes/resize.py#L9-L55)
- [backend/routes/face_detection.py:10-80](file://backend/routes/face_detection.py#L10-L80)
- [backend/routes/face_verification.py:29-261](file://backend/routes/face_verification.py#L29-L261)
- [backend/utils/image_utils.py:10-136](file://backend/utils/image_utils.py#L10-L136)
- [backend/utils/model_utils.py:12-189](file://backend/utils/model_utils.py#L12-L189)

## Detailed Component Analysis

### Environment Configuration: Development vs Production
- Development:
  - Backend: uvicorn with reload enabled, host 0.0.0.0, port 8000.
  - Frontend: Vite dev server on port 5173 with proxy to backend and static assets.
  - CORS: permissive configuration for local development.
  - Static files: served under /outputs and /uploads.
- Production:
  - Host and port should be configured via environment variables or process manager.
  - CORS should be restricted to trusted origins.
  - Static files should be served via a reverse proxy or CDN.
  - Logging and health checks should be enabled.

Operational references:
- Backend startup and CORS configuration.
- Static file mounting for outputs and uploads.
- Frontend proxy configuration for API and static assets.

**Section sources**
- [README.md:109-145](file://README.md#L109-L145)
- [backend/main.py:28-46](file://backend/main.py#L28-L46)
- [frontend/vite.config.js:7-24](file://frontend/vite.config.js#L7-L24)

### CORS Configuration
- Middleware allows all origins, credentials, methods, and headers.
- For production, restrict allow_origins to specific domains and limit methods/headers as needed.

```mermaid
flowchart TD
Start(["Incoming Request"]) --> CheckOrigin["Check Origin Against allow_origins"]
CheckOrigin --> Allowed{"Allowed?"}
Allowed --> |Yes| Proceed["Proceed to Route Handler"]
Allowed --> |No| Block["Reject Request"]
Proceed --> End(["Response Sent"])
Block --> End
```

**Diagram sources**
- [backend/main.py:35-42](file://backend/main.py#L35-L42)

**Section sources**
- [backend/main.py:35-42](file://backend/main.py#L35-L42)

### Static File Serving Setup
- Mounted under /outputs and /uploads pointing to backend outputs and uploads directories respectively.
- Frontend proxies /outputs and /uploads to the backend during development.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "FastAPI"
participant FS as "Filesystem"
FE->>API : GET /outputs/<file>
API->>FS : Serve file from "outputs/"
FS-->>API : File content
API-->>FE : 200 OK
FE->>API : GET /uploads/<file>
API->>FS : Serve file from "uploads/"
FS-->>API : File content
API-->>FE : 200 OK
```

**Diagram sources**
- [backend/main.py:44-46](file://backend/main.py#L44-L46)
- [frontend/vite.config.js:14-22](file://frontend/vite.config.js#L14-L22)

**Section sources**
- [backend/main.py:44-46](file://backend/main.py#L44-L46)
- [frontend/vite.config.js:14-22](file://frontend/vite.config.js#L14-L22)

### Model Management
- YOLO models:
  - yolov8n.pt (person detection): auto-downloaded on first use.
  - yolov8n-face.pt (face detection): placed under models/ or auto-downloaded; fallback to person model if unavailable.
- Face recognition:
  - InsightFace buffalo_l model for embeddings; fallback to HOG-based features if InsightFace is unavailable.
- Lazy loading and caching:
  - Thread-safe singleton pattern with lock to avoid concurrent initialization.

```mermaid
flowchart TD
A["get_yolo_person_model()"] --> B{"Model exists in models/ ?"}
B --> |Yes| C["Load from disk"]
B --> |No| D["Auto-download on first use"]
A --> E["Cache in global variable"]
F["get_face_detector()"] --> G{"yolov8n-face.pt exists?"}
G --> |Yes| H["Load yolov8n-face.pt"]
G --> |No| I["Try yolov8n-face.pt or fallback to person model"]
F --> J["Cache in global variable"]
K["get_face_recognizer()"] --> L{"InsightFace available?"}
L --> |Yes| M["Initialize buffalo_l"]
L --> |No| N["Fallback to HOG features"]
K --> O["Cache in global variable"]
```

**Diagram sources**
- [backend/utils/model_utils.py:12-65](file://backend/utils/model_utils.py#L12-L65)

**Section sources**
- [backend/utils/model_utils.py:12-189](file://backend/utils/model_utils.py#L12-L189)
- [README.md:165-175](file://README.md#L165-L175)

### API Workflows

#### Image Resizing Workflow
```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Resize Route"
participant IMG as "Image Utils"
participant FS as "Filesystem"
FE->>API : POST /api/resize-image (multipart)
API->>IMG : save_upload_file()
IMG->>FS : Write to "uploads/"
API->>IMG : validate_dimensions()
API->>IMG : resize_image()
IMG->>FS : Write to "outputs/"
API-->>FE : {original_url, resized_url, dimensions}
```

**Diagram sources**
- [backend/routes/resize.py:9-55](file://backend/routes/resize.py#L9-L55)
- [backend/utils/image_utils.py:10-47](file://backend/utils/image_utils.py#L10-L47)

**Section sources**
- [backend/routes/resize.py:9-55](file://backend/routes/resize.py#L9-L55)
- [backend/utils/image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

#### Face Detection Workflow
```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Face Detection Route"
participant IMG as "Image Utils"
participant MOD as "Model Utils"
participant FS as "Filesystem"
FE->>API : POST /api/detect-face (multipart)
API->>IMG : save_upload_file()
IMG->>FS : Write to "uploads/"
API->>MOD : detect_faces()
MOD->>MOD : get_face_detector()
MOD->>FS : Load yolov8n-face.pt or fallback
MOD-->>API : [{bbox, confidence}, ...]
API->>IMG : draw_bounding_boxes()
IMG->>FS : Write detection image to "outputs/"
API->>IMG : crop_faces()
IMG->>FS : Write cropped faces to "outputs/"
API-->>FE : {face_count, urls, faces}
```

**Diagram sources**
- [backend/routes/face_detection.py:10-80](file://backend/routes/face_detection.py#L10-L80)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)
- [backend/utils/model_utils.py:29-47](file://backend/utils/model_utils.py#L29-L47)

**Section sources**
- [backend/routes/face_detection.py:10-80](file://backend/routes/face_detection.py#L10-L80)
- [backend/utils/model_utils.py:29-47](file://backend/utils/model_utils.py#L29-L47)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)

#### Face Verification Workflow
```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "Face Verification Route"
participant IMG as "Image Utils"
participant MOD as "Model Utils"
participant FS as "Filesystem"
FE->>API : POST /api/register-person (multipart)
API->>IMG : save_upload_file()
IMG->>FS : Write to "uploads/"
API->>MOD : get_face_embedding()
MOD->>FS : Load InsightFace buffalo_l or HOG
MOD-->>API : embedding[]
API->>FS : Append to data/embeddings.json
FE->>API : POST /api/verify-person (multipart)
API->>IMG : save_upload_file()
IMG->>FS : Write to "uploads/"
API->>MOD : detect_persons(), detect_faces()
MOD->>FS : Load models if needed
API->>MOD : cosine_similarity()
MOD-->>API : scores
API->>IMG : draw_bounding_boxes()
IMG->>FS : Write detection image to "outputs/"
API-->>FE : {identified_persons, urls}
```

**Diagram sources**
- [backend/routes/face_verification.py:29-261](file://backend/routes/face_verification.py#L29-L261)
- [backend/utils/image_utils.py:10-136](file://backend/utils/image_utils.py#L10-L136)
- [backend/utils/model_utils.py:50-189](file://backend/utils/model_utils.py#L50-L189)

**Section sources**
- [backend/routes/face_verification.py:29-261](file://backend/routes/face_verification.py#L29-L261)
- [backend/utils/model_utils.py:50-189](file://backend/utils/model_utils.py#L50-L189)
- [backend/utils/image_utils.py:10-136](file://backend/utils/image_utils.py#L10-L136)

### Deployment Strategies

#### Local Development
- Backend:
  - Create and activate a virtual environment.
  - Install dependencies from requirements.txt.
  - Run uvicorn with host 0.0.0.0, port 8000, reload enabled.
- Frontend:
  - Install dependencies via package.json.
  - Start Vite dev server; proxy configured to backend and static assets.

Environment references:
- Backend startup command and port.
- Frontend dev server and proxy configuration.

**Section sources**
- [README.md:109-145](file://README.md#L109-L145)
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-13)
- [frontend/package.json:6-11](file://frontend/package.json#L6-L11)
- [frontend/vite.config.js:7-24](file://frontend/vite.config.js#L7-L24)

#### Production Deployment
- Reverse proxy:
  - Use nginx/Apache to serve static files from outputs/uploads and proxy /api to the backend.
  - Configure CORS to allow only trusted origins.
- Process management:
  - Use systemd or similar to manage uvicorn workers.
- Static assets:
  - Serve /outputs and /uploads via the reverse proxy for performance and security.
- Health checks:
  - Use the /api/health endpoint for readiness/liveness probes.

References:
- Static file mounting and CORS middleware.
- Health check endpoint.

**Section sources**
- [backend/main.py:44-46](file://backend/main.py#L44-L46)
- [backend/main.py:35-42](file://backend/main.py#L35-L42)
- [backend/main.py:64-75](file://backend/main.py#L64-L75)

#### Docker Containerization
- Multi-stage build:
  - Build frontend artifacts with Vite.
  - Copy frontend dist into a static server (nginx) or serve via backend.
  - Run backend with uvicorn inside the container.
- Environment variables:
  - Configure host/port, CORS origins, and model paths via env vars.
- Volumes:
  - Mount outputs, uploads, and data directories for persistence.
- Health checks:
  - Use /api/health for container health probes.

Note: The repository does not include Docker configuration files. The above outlines recommended practices based on the existing setup.

[No sources needed since this section provides general guidance]

### Cloud Deployment Considerations
- Platform options:
  - Kubernetes: Deploy backend as a Stateful workload with persistent volumes for outputs, uploads, and data.
  - Platform-as-a-Service: Use managed platforms supporting Python and static file serving.
- Model availability:
  - Ensure models are downloaded at container startup or pre-baked into the image.
- Networking:
  - Restrict CORS origins to the frontend domain.
  - Use HTTPS termination at the ingress/load balancer.
- Monitoring:
  - Enable logging and integrate with platform observability tools.

[No sources needed since this section provides general guidance]

## Dependency Analysis
External libraries and their roles:
- FastAPI/Uvicorn: Web framework and ASGI server.
- Ultralytics YOLO: Computer vision models for detection.
- InsightFace: Face recognition and embeddings.
- OpenCV/Pillow: Image processing.
- aiofiles/python-multipart/pydantic: Async file handling and request parsing.

```mermaid
graph TB
APP["FastAPI App"]
REQ["requirements.txt"]
YOLO["Ultralytics YOLO"]
IFACE["InsightFace"]
CV["OpenCV"]
PIL["Pillow"]
UVICORN["Uvicorn"]
APP --> REQ
APP --> UVICORN
APP --> YOLO
APP --> IFACE
APP --> CV
APP --> PIL
```

**Diagram sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [backend/main.py:1-11](file://backend/main.py#L1-L11)

**Section sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [backend/main.py:1-11](file://backend/main.py#L1-L11)

## Performance Considerations
- Model loading:
  - Lazy loading reduces cold-start latency; cache models in memory after first use.
- Image processing:
  - Prefer Pillow for resizing to maintain quality; OpenCV for drawing and cropping.
- Embeddings:
  - Store multiple embeddings per person to improve robustness; normalize and cap similarity thresholds.
- Static serving:
  - Offload static file serving to a reverse proxy or CDN to reduce backend load.
- Concurrency:
  - Use multiple uvicorn workers behind a reverse proxy; ensure thread-safe model access.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- CORS errors in development:
  - Confirm frontend proxy targets the backend host/port and that CORS allows the origin.
- Static files not loading:
  - Verify mount points for /outputs and /uploads and that the reverse proxy serves them.
- Model download failures:
  - Ensure network connectivity; pre-download models into models/ or run a one-time initialization script.
- No faces detected:
  - Validate input image quality and type; confirm model availability; adjust confidence thresholds.
- Health check failures:
  - Check backend logs and ensure all modules are initialized.

**Section sources**
- [backend/main.py:35-42](file://backend/main.py#L35-L42)
- [backend/main.py:44-46](file://backend/main.py#L44-L46)
- [backend/utils/model_utils.py:12-65](file://backend/utils/model_utils.py#L12-L65)
- [backend/main.py:64-75](file://backend/main.py#L64-L75)

## Conclusion
This guide outlined environment configuration, CORS and static file serving, model management, and deployment strategies for the Face Verification System. By following the recommendations—restricting CORS in production, persisting required directories, optimizing static serving, and preparing models—you can deploy a reliable, scalable system.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Environment Variables and Ports
- Backend:
  - Host: 0.0.0.0
  - Port: 8000
  - CORS: permissive by default
- Frontend:
  - Dev server port: 5173
  - Proxy: /api, /outputs, /uploads to backend

**Section sources**
- [README.md:126-144](file://README.md#L126-L144)
- [frontend/vite.config.js:7-24](file://frontend/vite.config.js#L7-L24)

### Model Installation and Placement
- Auto-download:
  - yolov8n.pt and yolov8n-face.pt are auto-downloaded on first use.
- Manual placement:
  - Place yolov8n-face.pt in backend/models/ prior to first use.
- Initialization:
  - Run a one-time script to trigger model download if desired.

**Section sources**
- [backend/utils/model_utils.py:12-26](file://backend/utils/model_utils.py#L12-L26)
- [README.md:165-175](file://README.md#L165-L175)

### Monitoring and Maintenance
- Health checks:
  - Use /api/health to monitor service status.
- Logs:
  - Enable uvicorn logging and integrate with platform log aggregation.
- Data maintenance:
  - Periodically review and prune outputs/uploads/data directories as needed.

**Section sources**
- [backend/main.py:64-75](file://backend/main.py#L64-L75)