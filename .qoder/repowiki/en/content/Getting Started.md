# Getting Started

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
- [frontend/package.json](file://frontend/package.json)
- [frontend/vite.config.js](file://frontend/vite.config.js)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Project Structure](#project-structure)
4. [Backend Setup](#backend-setup)
5. [Frontend Setup](#frontend-setup)
6. [Quick Start](#quick-start)
7. [CORS and Proxy Configuration](#cors-and-proxy-configuration)
8. [Model Auto-Download](#model-auto-download)
9. [Initial Health Check](#initial-health-check)
10. [Verification Steps](#verification-steps)
11. [Troubleshooting Guide](#troubleshooting-guide)
12. [Conclusion](#conclusion)

## Introduction
This guide helps you set up and run the Face Verification System locally. It covers prerequisites, step-by-step installation for both backend and frontend, environment setup, dependency installation, server startup, CORS configuration, model auto-download, and health checks. The system consists of:
- Backend: FastAPI server with AI-powered image processing modules (image resizing, face detection, and person verification)
- Frontend: React application with Vite and Tailwind CSS for UI and API integration

## Prerequisites
Ensure your system meets the following requirements before proceeding:
- Python 3.9 or higher
- Node.js 18 or higher
- npm (Node Package Manager)

These requirements are enforced by the project’s backend and frontend configurations.

**Section sources**
- [README.md:104-107](file://README.md#L104-L107)

## Project Structure
The project is organized into two primary directories:
- backend: Python FastAPI application with routes, utilities, and AI model management
- frontend: React application with Vite, Tailwind CSS, and API service integration

```mermaid
graph TB
subgraph "Backend"
BM["backend/main.py"]
BR1["routes/resize.py"]
BR2["routes/face_detection.py"]
BR3["routes/face_verification.py"]
BU1["utils/image_utils.py"]
BU2["utils/model_utils.py"]
BReq["requirements.txt"]
end
subgraph "Frontend"
FPkg["frontend/package.json"]
FVite["frontend/vite.config.js"]
FAxios["frontend/src/services/api.js"]
end
BM --> BR1
BM --> BR2
BM --> BR3
BR1 --> BU1
BR2 --> BU1
BR3 --> BU1
BR3 --> BU2
FPkg --> FVite
FVite --> FAxios
```

**Diagram sources**
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [backend/routes/resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/routes/face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [frontend/package.json:1-36](file://frontend/package.json#L1-L36)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)

**Section sources**
- [README.md:16-62](file://README.md#L16-L62)

## Backend Setup
Follow these steps to set up the backend server:

1. Navigate to the backend directory
2. Create a virtual environment
3. Activate the virtual environment
4. Install Python dependencies
5. Start the backend server

Key details:
- Virtual environment activation differs by operating system (Windows vs. Linux/macOS)
- The backend server runs on port 8000 by default
- On first use, YOLO models are auto-downloaded by the Ultralytics library

```mermaid
flowchart TD
Start(["Start Backend Setup"]) --> CD["Change Directory to backend"]
CD --> Venv["Create Virtual Environment"]
Venv --> Activate["Activate Virtual Environment"]
Activate --> Install["Install Dependencies from requirements.txt"]
Install --> Run["Start Uvicorn Server on Port 8000"]
Run --> End(["Backend Ready"])
```

**Diagram sources**
- [README.md:109-128](file://README.md#L109-L128)
- [backend/main.py:28-33](file://backend/main.py#L28-L33)

**Section sources**
- [README.md:109-128](file://README.md#L109-L128)
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-13)

## Frontend Setup
Follow these steps to set up the frontend server:

1. Navigate to the frontend directory
2. Install Node.js dependencies
3. Start the development server

Key details:
- The frontend development server runs on port 5173 by default
- Vite proxies API requests to the backend automatically

```mermaid
flowchart TD
Start(["Start Frontend Setup"]) --> CD["Change Directory to frontend"]
CD --> Install["Install Dependencies from package.json"]
Install --> Run["Start Vite Dev Server on Port 5173"]
Run --> End(["Frontend Ready"])
```

**Diagram sources**
- [README.md:132-144](file://README.md#L132-L144)
- [frontend/package.json:6-11](file://frontend/package.json#L6-L11)
- [frontend/vite.config.js:7-24](file://frontend/vite.config.js#L7-L24)

**Section sources**
- [README.md:132-144](file://README.md#L132-L144)
- [frontend/package.json:1-36](file://frontend/package.json#L1-L36)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)

## Quick Start
Run both servers simultaneously using two terminal windows:

- Terminal 1 (Backend):
  - Navigate to backend
  - Activate virtual environment
  - Start Uvicorn server on port 8000

- Terminal 2 (Frontend):
  - Navigate to frontend
  - Start Vite development server on port 5173

Open the frontend in your browser at http://localhost:5173.

```mermaid
sequenceDiagram
participant Term1 as "Terminal 1 (Backend)"
participant Term2 as "Terminal 2 (Frontend)"
participant Browser as "Browser"
participant Backend as "FastAPI Server"
participant Frontend as "Vite Dev Server"
Term1->>Backend : Start uvicorn on port 8000
Term2->>Frontend : Start Vite dev server on port 5173
Browser->>Frontend : Access http : //localhost : 5173
Frontend->>Backend : Proxy API requests to http : //localhost : 8000
Backend-->>Frontend : Serve API responses
Frontend-->>Browser : Render UI and handle user interactions
```

**Diagram sources**
- [README.md:146-163](file://README.md#L146-L163)
- [frontend/vite.config.js:9-22](file://frontend/vite.config.js#L9-L22)
- [backend/main.py:54-61](file://backend/main.py#L54-L61)

**Section sources**
- [README.md:146-163](file://README.md#L146-L163)

## CORS and Proxy Configuration
The system handles cross-origin requests and local development proxying as follows:

- Backend CORS:
  - The backend enables CORS for all origins and methods to support frontend communication
  - This allows the frontend to call the backend API during development

- Frontend Proxy:
  - Vite proxies API requests under /api to the backend
  - Static asset routes (/outputs, /uploads) are also proxied to the backend
  - This avoids CORS issues in development and simplifies asset serving

```mermaid
graph LR
FE["Frontend (Vite)"] -- "Proxy /api" --> BE["Backend (FastAPI)"]
FE -- "Proxy /outputs" --> BE
FE -- "Proxy /uploads" --> BE
BE -- "CORS Allow All" --> FE
```

**Diagram sources**
- [backend/main.py:35-42](file://backend/main.py#L35-L42)
- [frontend/vite.config.js:9-22](file://frontend/vite.config.js#L9-L22)

**Section sources**
- [backend/main.py:35-42](file://backend/main.py#L35-L42)
- [frontend/vite.config.js:1-25](file://frontend/vite.config.js#L1-L25)

## Model Auto-Download
The system uses AI models that are lazily loaded and auto-downloaded on first use:

- YOLOv8 person detection model:
  - Auto-downloaded by Ultralytics on first use if not present locally
  - The backend ensures required directories exist before model initialization

- YOLOv8 face detection model:
  - Can be placed in the models directory or auto-downloaded on first use
  - If unavailable, the system falls back to using the person detection model for face detection

- Face recognition:
  - InsightFace ArcFace (buffalo_l) is preferred
  - If InsightFace is unavailable, a fallback embedding method is used

```mermaid
flowchart TD
Start(["First Use"]) --> CheckPerson["Check yolov8n.pt in models/"]
CheckPerson --> PersonFound{"Person model found?"}
PersonFound --> |Yes| UseLocalPerson["Use local yolov8n.pt"]
PersonFound --> |No| DownloadPerson["Auto-download yolov8n.pt"]
UseLocalPerson --> CheckFace["Check yolov8n-face.pt in models/"]
DownloadPerson --> CheckFace
CheckFace --> FaceFound{"Face model found?"}
FaceFound --> |Yes| UseLocalFace["Use local yolov8n-face.pt"]
FaceFound --> |No| TryFaceDefault["Try default yolov8n-face.pt"]
TryFaceDefault --> Fallback{"Fallback available?"}
Fallback --> |Yes| UsePersonModel["Use person detection model as fallback"]
Fallback --> |No| UseInsightFace["Attempt InsightFace recognition"]
UseInsightFace --> Success{"Recognition available?"}
Success --> |Yes| UseInsightFaceOK["Use InsightFace"]
Success --> |No| UseFallback["Use fallback embedding method"]
```

**Diagram sources**
- [backend/utils/model_utils.py:12-26](file://backend/utils/model_utils.py#L12-L26)
- [backend/utils/model_utils.py:29-47](file://backend/utils/model_utils.py#L29-L47)
- [backend/utils/model_utils.py:50-65](file://backend/utils/model_utils.py#L50-L65)
- [backend/main.py:13-16](file://backend/main.py#L13-L16)

**Section sources**
- [README.md:165-174](file://README.md#L165-L174)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)
- [backend/main.py:13-16](file://backend/main.py#L13-L16)

## Initial Health Check
Perform a health check to verify the backend is running correctly:

- Root endpoint: Returns basic system information
- Health endpoint: Returns detailed module status

Steps:
1. Open http://localhost:8000 in your browser or use curl
2. Call the health endpoint to confirm all modules are active

```mermaid
sequenceDiagram
participant Client as "Client"
participant Backend as "FastAPI Server"
participant Routes as "Routes"
Client->>Backend : GET /
Backend->>Routes : root handler
Routes-->>Client : {message, version, status}
Client->>Backend : GET /api/health
Backend->>Routes : health_check handler
Routes-->>Client : {status, modules}
```

**Diagram sources**
- [backend/main.py:54-74](file://backend/main.py#L54-L74)

**Section sources**
- [backend/main.py:54-74](file://backend/main.py#L54-L74)

## Verification Steps
After starting both servers, verify the setup:

- Backend:
  - Confirm the server is listening on port 8000
  - Access the root and health endpoints to ensure they respond

- Frontend:
  - Open http://localhost:5173
  - Verify that the UI loads without errors
  - Test API calls through the UI (image resizing, face detection, person verification)

- Model readiness:
  - Trigger a face detection or verification operation to initiate model loading
  - Wait for the first-time model download and initialization to complete

**Section sources**
- [README.md:132-144](file://README.md#L132-L144)
- [backend/main.py:54-74](file://backend/main.py#L54-L74)

## Troubleshooting Guide
Common setup issues and resolutions:

- Python version mismatch:
  - Ensure Python 3.9+ is installed
  - Recreate the virtual environment with the correct interpreter

- Node.js or npm issues:
  - Ensure Node.js 18+ and npm are installed
  - Clear npm cache if dependency installation fails

- Port conflicts:
  - Backend runs on port 8000; change if in use
  - Frontend runs on port 5173; change if in use

- CORS errors in development:
  - Confirm Vite proxy is configured for /api, /outputs, and /uploads
  - Ensure the backend CORS middleware allows requests from the frontend origin

- Model download failures:
  - Check network connectivity
  - Manually trigger model download using the provided command in the README
  - Verify sufficient disk space in the models directory

- Permission errors:
  - Ensure write permissions for uploads, outputs, and data directories
  - Re-run with elevated privileges if necessary

**Section sources**
- [README.md:104-107](file://README.md#L104-L107)
- [README.md:146-163](file://README.md#L146-L163)
- [README.md:165-174](file://README.md#L165-L174)
- [frontend/vite.config.js:9-22](file://frontend/vite.config.js#L9-L22)
- [backend/main.py:35-42](file://backend/main.py#L35-L42)

## Conclusion
You now have a complete understanding of how to set up and run the Face Verification System locally. By following the steps outlined above—creating virtual environments, installing dependencies, configuring CORS and proxies, and performing health checks—you can confidently develop and test the system. For ongoing development, keep the backend and frontend servers running concurrently and use the health endpoints to verify system status.