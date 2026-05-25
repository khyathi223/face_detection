# Face Detection Workflow

<cite>
**Referenced Files in This Document**
- [README.md](file://README.md)
- [backend/main.py](file://backend/main.py)
- [backend/routes/face_detection.py](file://backend/routes/face_detection.py)
- [backend/utils/model_utils.py](file://backend/utils/model_utils.py)
- [backend/utils/image_utils.py](file://backend/utils/image_utils.py)
- [frontend/src/pages/FaceDetection.jsx](file://frontend/src/pages/FaceDetection.jsx)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/components/DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
- [frontend/src/components/ResultCard.jsx](file://frontend/src/components/ResultCard.jsx)
- [frontend/src/components/LoadingSpinner.jsx](file://frontend/src/components/LoadingSpinner.jsx)
- [backend/requirements.txt](file://backend/requirements.txt)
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
This document explains the complete user workflow for the Face Detection feature. It covers the end-to-end journey from image upload to detection results, including bounding box visualization and face cropping. It also documents the drag-and-drop upload process, real-time feedback, confidence thresholds, and backend API communication. Guidance on optimal image conditions, common issues, and troubleshooting is included.

## Project Structure
The Face Detection feature spans the frontend and backend:
- Frontend: React components for upload, preview, detection trigger, and result display
- Backend: FastAPI route for face detection, utilities for saving images, drawing bounding boxes, and cropping faces, and model management for YOLOv8-face

```mermaid
graph TB
subgraph "Frontend"
FD["FaceDetection.jsx"]
DDU["DragDropUpload.jsx"]
RC["ResultCard.jsx"]
LS["LoadingSpinner.jsx"]
API["api.js"]
end
subgraph "Backend"
MAIN["main.py"]
DET["routes/face_detection.py"]
MU["utils/model_utils.py"]
IU["utils/image_utils.py"]
end
FD --> DDU
FD --> API
FD --> RC
FD --> LS
API --> DET
DET --> IU
DET --> MU
MAIN --> DET
```

**Diagram sources**
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [frontend/src/pages/FaceDetection.jsx:1-219](file://frontend/src/pages/FaceDetection.jsx#L1-L219)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [frontend/src/components/DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)
- [frontend/src/components/ResultCard.jsx:1-62](file://frontend/src/components/ResultCard.jsx#L1-L62)
- [frontend/src/components/LoadingSpinner.jsx:1-69](file://frontend/src/components/LoadingSpinner.jsx#L1-L69)

**Section sources**
- [README.md:16-62](file://README.md#L16-L62)
- [backend/main.py:13-51](file://backend/main.py#L13-L51)

## Core Components
- Frontend Page: FaceDetection.jsx orchestrates upload, preview, detection trigger, and result rendering
- Upload Component: DragDropUpload.jsx provides drag-and-drop and click-to-upload with image preview
- API Service: api.js encapsulates HTTP requests to the backend with interceptors and helpers
- Backend Route: face_detection.py validates uploads, runs detection, draws boxes, crops faces, and returns structured results
- Utilities:
  - model_utils.py manages YOLO model loading and detection
  - image_utils.py handles saving, bounding box drawing, and face cropping
- Static File Serving: main.py mounts /outputs and /uploads for image delivery

**Section sources**
- [frontend/src/pages/FaceDetection.jsx:11-219](file://frontend/src/pages/FaceDetection.jsx#L11-L219)
- [frontend/src/components/DragDropUpload.jsx:5-104](file://frontend/src/components/DragDropUpload.jsx#L5-L104)
- [frontend/src/services/api.js:40-49](file://frontend/src/services/api.js#L40-L49)
- [backend/routes/face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)
- [backend/utils/image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)
- [backend/main.py:44-46](file://backend/main.py#L44-L46)

## Architecture Overview
The user triggers detection from the frontend, which sends the image to the backend. The backend validates the file, detects faces using YOLOv8-face, draws bounding boxes, crops faces, and returns a JSON response with URLs for original, detection, and cropped images along with face details.

```mermaid
sequenceDiagram
participant U as "User"
participant FE as "FaceDetection.jsx"
participant API as "api.js"
participant BE as "face_detection.py"
participant MU as "model_utils.py"
participant IU as "image_utils.py"
U->>FE : "Upload image (drag-and-drop)"
FE->>FE : "Show preview"
U->>FE : "Click Detect Faces"
FE->>API : "POST /api/detect-face (multipart/form-data)"
API->>BE : "Forward request"
BE->>IU : "save_upload_file()"
BE->>MU : "detect_faces(path)"
MU-->>BE : "faces list"
BE->>IU : "draw_bounding_boxes(path, faces)"
BE->>IU : "crop_faces(path, faces)"
BE-->>API : "JSON response (urls, counts, faces)"
API-->>FE : "Response data"
FE-->>U : "Display stats, images, and face details"
```

**Diagram sources**
- [frontend/src/pages/FaceDetection.jsx:30-50](file://frontend/src/pages/FaceDetection.jsx#L30-L50)
- [frontend/src/services/api.js:40-49](file://frontend/src/services/api.js#L40-L49)
- [backend/routes/face_detection.py:31-77](file://backend/routes/face_detection.py#L31-L77)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)
- [backend/utils/image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)

## Detailed Component Analysis

### Frontend: Face Detection Page
- Upload and Preview
  - Uses DragDropUpload.jsx to accept images and show a preview
  - handleFileSelect reads the selected file and sets a preview URL
- Detection Trigger
  - handleDetect checks for a selected file, sets loading state, calls detectFace, updates result, and shows toast notifications
- Results Rendering
  - Displays detection statistics (face count and best confidence)
  - Shows original and detection images via ResultCard.jsx
  - Lists face details with confidence bars
  - Renders cropped faces in a grid
  - Handles “no faces detected” messaging

```mermaid
flowchart TD
Start(["User opens Face Detection page"]) --> Upload["Drag-and-drop or select image"]
Upload --> Preview["Show image preview"]
Preview --> ClickDetect["Click 'Detect Faces'"]
ClickDetect --> Validate{"File selected?"}
Validate --> |No| ToastWarn["Show warning toast"]
Validate --> |Yes| CallAPI["Call detectFace()"]
CallAPI --> Loading["Show LoadingSpinner"]
Loading --> Response{"Success?"}
Response --> |Yes| Render["Render stats, images, face details"]
Response --> |No| ToastErr["Show error toast"]
Render --> Done(["User reviews results"])
ToastWarn --> Done
ToastErr --> Done
```

**Diagram sources**
- [frontend/src/pages/FaceDetection.jsx:18-50](file://frontend/src/pages/FaceDetection.jsx#L18-L50)
- [frontend/src/pages/FaceDetection.jsx:92-202](file://frontend/src/pages/FaceDetection.jsx#L92-L202)
- [frontend/src/components/LoadingSpinner.jsx:4-26](file://frontend/src/components/LoadingSpinner.jsx#L4-L26)

**Section sources**
- [frontend/src/pages/FaceDetection.jsx:18-50](file://frontend/src/pages/FaceDetection.jsx#L18-L50)
- [frontend/src/pages/FaceDetection.jsx:92-202](file://frontend/src/pages/FaceDetection.jsx#L92-L202)

### Frontend: Drag-and-Drop Upload Component
- Accepts image/* files
- Supports both drag-and-drop and click-to-open file dialog
- Provides live preview of the selected image
- Integrates with FaceDetection.jsx via onFileSelect callback

**Section sources**
- [frontend/src/components/DragDropUpload.jsx:5-104](file://frontend/src/components/DragDropUpload.jsx#L5-L104)

### Frontend: Result Card and Download
- ResultCard.jsx displays images with optional confidence badges and a download button
- Download triggers a browser download of the image from the backend-provided URL
- getImageUrl resolves relative backend paths to full URLs

**Section sources**
- [frontend/src/components/ResultCard.jsx:5-62](file://frontend/src/components/ResultCard.jsx#L5-L62)
- [frontend/src/services/api.js:92-97](file://frontend/src/services/api.js#L92-L97)

### Frontend: API Service
- Base URL configured to http://localhost:8000
- detectFace posts multipart/form-data to /api/detect-face
- Interceptors standardize error messages from backend responses

**Section sources**
- [frontend/src/services/api.js:4-25](file://frontend/src/services/api.js#L4-L25)
- [frontend/src/services/api.js:40-49](file://frontend/src/services/api.js#L40-L49)

### Backend: Face Detection Route
- Validates content type against JPEG, PNG, WebP, BMP
- Saves uploaded file to disk
- Runs detect_faces() to get bounding boxes and confidence scores
- Draws bounding boxes and crops faces
- Returns structured JSON with original, detection, and cropped image URLs, plus face details

```mermaid
flowchart TD
Req["POST /api/detect-face"] --> Validate["Validate content type"]
Validate --> Save["save_upload_file()"]
Save --> Detect["detect_faces(path)"]
Detect --> FacesFound{"Faces found?"}
FacesFound --> |No| NoFaces["Return success with face_count=0"]
FacesFound --> |Yes| Boxes["draw_bounding_boxes(path, faces)"]
Boxes --> Crop["crop_faces(path, faces)"]
Crop --> BuildResp["Build response with urls and faces"]
NoFaces --> Resp["Return JSON"]
BuildResp --> Resp
```

**Diagram sources**
- [backend/routes/face_detection.py:23-77](file://backend/routes/face_detection.py#L23-L77)
- [backend/utils/image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)

**Section sources**
- [backend/routes/face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)

### Backend: Model Management
- Lazy-loading of YOLO models with thread-safe locking
- get_face_detector() attempts yolov8n-face.pt; falls back to yolov8n.pt if unavailable
- detect_faces() returns bounding boxes and confidence scores; can optionally use InsightFace if available

**Section sources**
- [backend/utils/model_utils.py:29-47](file://backend/utils/model_utils.py#L29-L47)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)

### Backend: Image Utilities
- save_upload_file(): writes uploaded file to uploads/ with a UUID-based filename
- draw_bounding_boxes(): draws rectangles and labels with confidence on images
- crop_faces(): extracts face regions with small padding and saves to outputs/

**Section sources**
- [backend/utils/image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)
- [backend/utils/image_utils.py:59-101](file://backend/utils/image_utils.py#L59-L101)
- [backend/utils/image_utils.py:104-129](file://backend/utils/image_utils.py#L104-L129)

### Backend: Static File Serving
- /outputs and /uploads mounted for serving processed and uploaded images
- Frontend constructs full URLs via getImageUrl()

**Section sources**
- [backend/main.py:44-46](file://backend/main.py#L44-L46)
- [frontend/src/services/api.js:92-97](file://frontend/src/services/api.js#L92-L97)

## Dependency Analysis
- Frontend depends on:
  - React components for UI
  - Axios for HTTP requests
  - Tailwind CSS for styling
- Backend depends on:
  - FastAPI for routing and ASGI server
  - Ultralytics YOLO for detection
  - OpenCV and Pillow for image processing
  - InsightFace for embeddings (fallback available)

```mermaid
graph LR
FE["Frontend (React)"] --> AX["Axios"]
FE --> UI["Tailwind CSS"]
AX --> BE["FastAPI Backend"]
BE --> UL["Ultralytics YOLO"]
BE --> CV["OpenCV"]
BE --> PIL["Pillow"]
BE --> IF["InsightFace (optional)"]
```

**Diagram sources**
- [frontend/src/services/api.js:2-9](file://frontend/src/services/api.js#L2-L9)
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)

**Section sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)

## Performance Considerations
- Model Loading
  - Models are lazily loaded and cached globally to avoid repeated initialization overhead
  - Thread-safe locking prevents race conditions during first-load
- Detection Threshold
  - Detection uses a confidence threshold of 0.5; adjust as needed for stricter or looser detection
- Image Size
  - Very large images increase processing time; consider resizing upstream if needed
- Batch Processing
  - Current implementation processes one image at a time; batch support would require extending the route to accept arrays and iterating detection/cropping
- Network Latency
  - The API timeout is set to 2 minutes to accommodate model inference; ensure network stability for large images

**Section sources**
- [backend/utils/model_utils.py:12-26](file://backend/utils/model_utils.py#L12-L26)
- [backend/utils/model_utils.py:92-95](file://backend/utils/model_utils.py#L92-L95)
- [frontend/src/services/api.js:6-9](file://frontend/src/services/api.js#L6-L9)

## Troubleshooting Guide
- No faces detected
  - Ensure the image clearly shows faces with good lighting and minimal occlusion
  - Try a higher-resolution image
  - Confirm the file type is supported (JPEG, PNG, WebP, BMP)
- Slow detection
  - First inference downloads models automatically; subsequent runs will be faster
  - Reduce image resolution or ensure sufficient CPU/GPU resources
- Model not found
  - Place yolov8n-face.pt in backend/models/ or rely on auto-download on first use
- CORS errors
  - Backend allows all origins; ensure frontend and backend are running on the expected ports
- Download links not working
  - Confirm /outputs and /uploads are mounted and accessible; verify the returned URLs

**Section sources**
- [backend/routes/face_detection.py:23-29](file://backend/routes/face_detection.py#L23-L29)
- [backend/main.py:35-42](file://backend/main.py#L35-L42)
- [README.md:165-175](file://README.md#L165-L175)

## Conclusion
The Face Detection feature provides a streamlined workflow: upload an image, trigger detection, review results with confidence scores, and download cropped faces. The backend integrates YOLOv8-face with robust utilities for saving, drawing, and cropping images, while the frontend delivers a responsive UI with previews and feedback. Following the guidance on optimal image conditions and troubleshooting steps ensures reliable detection outcomes.