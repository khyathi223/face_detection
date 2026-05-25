# Development Guide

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
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/eslint.config.js](file://frontend/eslint.config.js)
- [frontend/tailwind.config.js](file://frontend/tailwind.config.js)
- [frontend/postcss.config.js](file://frontend/postcss.config.js)
- [frontend/index.html](file://frontend/index.html)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/pages/FaceVerification.jsx](file://frontend/src/pages/FaceVerification.jsx)
- [frontend/src/components/DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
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
9. [Contribution Workflow](#contribution-workflow)
10. [Build and Development Server](#build-and-development-server)
11. [Code Style and Testing](#code-style-and-testing)
12. [Extending Functionality](#extending-functionality)
13. [Conclusion](#conclusion)

## Introduction
This guide helps contributors develop the Face Verification System locally. It covers environment setup, hot reload, proxy configuration, debugging, code style, linting, testing, contribution workflow, build process, and best practices for extending features while maintaining quality.

## Project Structure
The project is a full-stack application:
- Backend: FastAPI application exposing REST endpoints for image resizing, face detection, and person verification.
- Frontend: React + Vite + Tailwind CSS single-page application communicating with the backend via Axios and a Vite proxy.

```mermaid
graph TB
subgraph "Frontend (React + Vite)"
FE_API["Axios client<br/>frontend/src/services/api.js"]
FE_VF["FaceVerification page<br/>frontend/src/pages/FaceVerification.jsx"]
FE_DD["DragDropUpload component<br/>frontend/src/components/DragDropUpload.jsx"]
FE_VITE["Vite dev server<br/>frontend/vite.config.js"]
FE_ESLINT["ESLint config<br/>frontend/eslint.config.js"]
FE_TAILWIND["Tailwind config<br/>frontend/tailwind.config.js"]
end
subgraph "Backend (FastAPI)"
BE_MAIN["FastAPI app<br/>backend/main.py"]
BE_RESIZE["Route: /api/resize-image<br/>backend/routes/resize.py"]
BE_FACEDET["Route: /api/detect-face<br/>backend/routes/face_detection.py"]
BE_VERIFY["Route: /api/register-person, /api/verify-person, /api/registered-persons<br/>backend/routes/face_verification.py"]
BE_IMGUTIL["Image utils<br/>backend/utils/image_utils.py"]
BE_MODEL["Model utils<br/>backend/utils/model_utils.py"]
BE_REQ["Dependencies<br/>backend/requirements.txt"]
end
FE_VF --> FE_API
FE_DD --> FE_API
FE_API --> FE_VITE
FE_VITE --> BE_MAIN
BE_MAIN --> BE_RESIZE
BE_MAIN --> BE_FACEDET
BE_MAIN --> BE_VERIFY
BE_RESIZE --> BE_IMGUTIL
BE_FACEDET --> BE_IMGUTIL
BE_FACEDET --> BE_MODEL
BE_VERIFY --> BE_IMGUTIL
BE_VERIFY --> BE_MODEL
```

**Diagram sources**
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [backend/routes/resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/routes/face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)
- [frontend/eslint.config.js:1-39](file://frontend/eslint.config.js#L1-L39)
- [frontend/tailwind.config.js:1-66](file://frontend/tailwind.config.js#L1-L66)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [frontend/src/pages/FaceVerification.jsx:1-486](file://frontend/src/pages/FaceVerification.jsx#L1-L486)
- [frontend/src/components/DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)

**Section sources**
- [README.md:1-191](file://README.md#L1-L191)
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)

## Core Components
- Backend FastAPI app initializes CORS, mounts static file serving, and registers routers for three modules.
- Frontend Axios client encapsulates API calls and response interception.
- Vite dev server proxies API and static image endpoints to the backend.

Key responsibilities:
- Backend routes implement image resizing, face detection, and person verification.
- Frontend pages orchestrate user interactions and render results.
- Utilities provide image processing and AI model management.

**Section sources**
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)

## Architecture Overview
High-level flow:
- Frontend requests are proxied to backend endpoints.
- Backend validates uploads, processes images, and returns structured results.
- Frontend renders results and handles user feedback.

```mermaid
sequenceDiagram
participant U as "User"
participant VF as "FaceVerification page<br/>frontend/src/pages/FaceVerification.jsx"
participant AX as "Axios client<br/>frontend/src/services/api.js"
participant VITE as "Vite dev server<br/>frontend/vite.config.js"
participant API as "FastAPI app<br/>backend/main.py"
participant RZ as "Resize route<br/>backend/routes/resize.py"
participant FD as "Face detection route<br/>backend/routes/face_detection.py"
participant VER as "Verification route<br/>backend/routes/face_verification.py"
participant IU as "Image utils<br/>backend/utils/image_utils.py"
participant MU as "Model utils<br/>backend/utils/model_utils.py"
U->>VF : "Select image and submit"
VF->>AX : "Call API endpoint"
AX->>VITE : "Send request"
VITE->>API : "Proxy to /api/*"
API->>RZ : "Route match"
API->>FD : "Route match"
API->>VER : "Route match"
RZ->>IU : "Save/upload, resize"
FD->>IU : "Save/upload, detect, draw, crop"
FD->>MU : "Detect faces"
VER->>MU : "Detect persons/faces, compute embeddings"
VER->>IU : "Draw bounding boxes"
API-->>AX : "JSON response"
AX-->>VF : "Result data"
VF-->>U : "Render results"
```

**Diagram sources**
- [frontend/src/pages/FaceVerification.jsx:1-486](file://frontend/src/pages/FaceVerification.jsx#L1-L486)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [backend/routes/resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/routes/face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)

## Detailed Component Analysis

### Backend: FastAPI Application
- Initializes CORS for frontend-origin communication.
- Serves static images from outputs and uploads directories.
- Registers routers for resize, face detection, and verification modules.
- Provides health checks.

```mermaid
flowchart TD
Start(["Startup"]) --> EnsureDirs["Ensure uploads/outputs/data dirs"]
EnsureDirs --> Lifespan["Startup/shutdown lifecycle"]
Lifespan --> CORS["Add CORS middleware"]
CORS --> MountStatic["Mount /outputs and /uploads"]
MountStatic --> IncludeRouters["Include API routers"]
IncludeRouters --> Root["GET / returns metadata"]
Root --> Health["GET /api/health returns status"]
Health --> End(["Ready"])
```

**Diagram sources**
- [backend/main.py:1-75](file://backend/main.py#L1-L75)

**Section sources**
- [backend/main.py:1-75](file://backend/main.py#L1-L75)

### Backend: Routes and Utilities

#### Image Resizing Route
- Validates file type and dimensions.
- Saves upload, resizes with high-quality sampling, and returns original and resized URLs.

```mermaid
flowchart TD
Entry(["POST /api/resize-image"]) --> ValidateType["Validate content-type"]
ValidateType --> ValidateDims["Validate width/height"]
ValidateDims --> Save["Save upload file"]
Save --> Resize["Resize image"]
Resize --> BuildResp["Build response with URLs"]
BuildResp --> Exit(["Return JSON"])
```

**Diagram sources**
- [backend/routes/resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [backend/utils/image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

**Section sources**
- [backend/routes/resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)

#### Face Detection Route
- Validates file type.
- Detects faces using YOLO model, draws bounding boxes, crops faces, and returns results.

```mermaid
flowchart TD
EntryFD(["POST /api/detect-face"]) --> ValidateFD["Validate content-type"]
ValidateFD --> SaveFD["Save upload file"]
SaveFD --> DetectFD["Detect faces via model"]
DetectFD --> BoxesFD["Draw bounding boxes"]
BoxesFD --> CropFD["Crop faces"]
CropFD --> BuildRespFD["Build response with URLs and details"]
BuildRespFD --> ExitFD(["Return JSON"])
```

**Diagram sources**
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)

**Section sources**
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)

#### Person Verification Route
- Supports registration and verification workflows.
- Embeddings persisted in JSON; verification compares embeddings using cosine similarity.

```mermaid
sequenceDiagram
participant FE as "Frontend"
participant API as "verify-person"
participant MU as "Model utils"
participant IU as "Image utils"
FE->>API : "Upload image + threshold"
API->>IU : "Save upload"
API->>MU : "Detect persons"
API->>MU : "Detect faces"
API->>MU : "Compute embeddings"
MU-->>API : "Embeddings"
API->>IU : "Draw bounding boxes"
API-->>FE : "Results with labels/confidence"
```

**Diagram sources**
- [backend/routes/face_verification.py:97-227](file://backend/routes/face_verification.py#L97-L227)
- [backend/utils/model_utils.py:132-188](file://backend/utils/model_utils.py#L132-L188)
- [backend/utils/image_utils.py:59-101](file://backend/utils/image_utils.py#L59-L101)

**Section sources**
- [backend/routes/face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)

### Frontend: API Client and Pages
- Axios client sets base URL and timeout, intercepts responses, and exposes typed API functions.
- Vite proxy forwards API and static image endpoints to backend.
- FaceVerification page orchestrates registration and verification flows with previews and results.

```mermaid
classDiagram
class APIService {
+resizeImage(file, width, height)
+detectFace(file)
+registerPerson(name, files)
+verifyPerson(file, threshold)
+getRegisteredPersons()
+deleteRegisteredPerson(name)
+checkHealth()
+getImageUrl(path)
}
class ViteConfig {
+server.port
+server.proxy
}
class FaceVerificationPage {
+activeTab
+loading
+handleRegister()
+handleVerify()
+handleDeletePerson(name)
}
APIService <.. ViteConfig : "proxied by"
FaceVerificationPage --> APIService : "consumes"
```

**Diagram sources**
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)
- [frontend/src/pages/FaceVerification.jsx:1-486](file://frontend/src/pages/FaceVerification.jsx#L1-L486)

**Section sources**
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)
- [frontend/src/pages/FaceVerification.jsx:1-486](file://frontend/src/pages/FaceVerification.jsx#L1-L486)

## Dependency Analysis
- Backend depends on FastAPI, Uvicorn, OpenCV, NumPy, Ultralytics, InsightFace, ONNX Runtime, and Pydantic.
- Frontend depends on React, React DOM, Axios, Tailwind CSS, and Vite.

```mermaid
graph LR
subgraph "Backend"
FASTAPI["FastAPI"]
UVICORN["Uvicorn"]
CV2["OpenCV"]
NP["NumPy"]
ULTRALYTICS["Ultralytics"]
INSIGHTFACE["InsightFace"]
ONNX["ONNX Runtime"]
PYD["Pydantic"]
end
subgraph "Frontend"
REACT["React"]
AXIOS["Axios"]
TAILWIND["Tailwind CSS"]
VITE["Vite"]
end
REACT --> AXIOS
AXIOS --> VITE
VITE --> FASTAPI
FASTAPI --> CV2
FASTAPI --> NP
FASTAPI --> ULTRALYTICS
FASTAPI --> INSIGHTFACE
FASTAPI --> ONNX
FASTAPI --> PYD
VITE -.proxy.-> FASTAPI
```

**Diagram sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [frontend/package.json:1-36](file://frontend/package.json#L1-L36)

**Section sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [frontend/package.json:1-36](file://frontend/package.json#L1-L36)

## Performance Considerations
- Model loading is lazy and thread-safe; avoid repeated initialization.
- Image processing uses high-quality resampling and efficient bounding box drawing.
- Large images and multiple embeddings increase processing time; consider reducing resolution or limiting concurrent requests.
- Static image serving via mounted directories reduces overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Backend not reachable from frontend:
  - Ensure Vite proxy targets the backend host/port and that CORS allows the frontend origin.
- Model download failures:
  - First-run downloads occur automatically; verify network connectivity and model paths.
- No faces detected:
  - Improve image quality, lighting, and ensure faces are frontal and visible.
- Slow verification:
  - Reduce image resolution, limit number of registered embeddings per person, or adjust thresholds.
- Static images not loading:
  - Confirm mounted static directories exist and are readable.

**Section sources**
- [backend/main.py:35-46](file://backend/main.py#L35-L46)
- [frontend/vite.config.js:7-23](file://frontend/vite.config.js#L7-L23)
- [backend/utils/model_utils.py:12-65](file://backend/utils/model_utils.py#L12-L65)

## Contribution Workflow
- Fork and branch from the default branch.
- Make focused commits with clear messages.
- Run linter and formatter before opening a pull request.
- Include screenshots or short videos for UI changes.
- Reference related issues in commit messages and PR descriptions.
- Expect reviews and be prepared to iterate.

[No sources needed since this section summarizes general practices]

## Build and Development Server
- Backend:
  - Install dependencies and start with hot reload.
  - Health check endpoint available at /api/health.
- Frontend:
  - Install dependencies and start the Vite dev server.
  - Vite proxy forwards /api, /outputs, and /uploads to the backend.
  - Tailwind CSS configured via PostCSS pipeline.

```mermaid
flowchart TD
DevStart["Developer runs scripts"] --> BackendStart["Start backend with hot reload"]
DevStart --> FrontendStart["Start Vite dev server"]
FrontendStart --> Proxy["Vite proxy to backend"]
BackendStart --> Ready["Ready for development"]
Proxy --> Ready
```

**Diagram sources**
- [README.md:102-163](file://README.md#L102-L163)
- [backend/main.py:64-74](file://backend/main.py#L64-L74)
- [frontend/vite.config.js:7-23](file://frontend/vite.config.js#L7-L23)

**Section sources**
- [README.md:102-163](file://README.md#L102-L163)
- [backend/main.py:64-74](file://backend/main.py#L64-L74)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)

## Code Style and Testing
- Linting:
  - ESLint configured with React, Hooks, and Refresh plugins.
  - Run the lint script to check for issues.
- Formatting:
  - Use the project’s ESLint configuration; formatting is enforced by the linter.
- Testing:
  - No dedicated test suite was found in the repository. Consider adding unit tests for utility functions and integration tests for API endpoints using FastAPI’s test client.

**Section sources**
- [frontend/eslint.config.js:1-39](file://frontend/eslint.config.js#L1-L39)
- [frontend/package.json:6-11](file://frontend/package.json#L6-L11)

## Extending Functionality
Recommended practices:
- Keep routes modular and delegate heavy work to utilities.
- Add new endpoints under the existing /api prefix with clear tags.
- Extend UI pages with minimal, reusable components.
- Persist data consistently (e.g., embeddings JSON) and handle missing files gracefully.
- Add validation early in routes to fail fast.
- Document new endpoints and parameters in the API table.

[No sources needed since this section provides general guidance]

## Conclusion
This guide outlined local development setup, hot reload, proxy configuration, debugging, code style, testing, contribution workflow, and extension practices for the Face Verification System. Follow the sections above to contribute effectively and maintain high-quality code.