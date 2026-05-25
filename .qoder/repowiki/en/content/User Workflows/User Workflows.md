# User Workflows

<cite>
**Referenced Files in This Document**
- [backend/main.py](file://backend/main.py)
- [backend/routes/resize.py](file://backend/routes/resize.py)
- [backend/routes/face_detection.py](file://backend/routes/face_detection.py)
- [backend/routes/face_verification.py](file://backend/routes/face_verification.py)
- [backend/utils/image_utils.py](file://backend/utils/image_utils.py)
- [backend/utils/model_utils.py](file://backend/utils/model_utils.py)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/pages/ImageResizer.jsx](file://frontend/src/pages/ImageResizer.jsx)
- [frontend/src/pages/FaceDetection.jsx](file://frontend/src/pages/FaceDetection.jsx)
- [frontend/src/pages/FaceVerification.jsx](file://frontend/src/pages/FaceVerification.jsx)
- [frontend/src/components/DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
- [frontend/src/components/ResultCard.jsx](file://frontend/src/components/ResultCard.jsx)
- [frontend/src/components/LoadingSpinner.jsx](file://frontend/src/components/LoadingSpinner.jsx)
- [frontend/src/context/ToastContext.jsx](file://frontend/src/context/ToastContext.jsx)
- [frontend/src/App.jsx](file://frontend/src/App.jsx)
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
This document explains the end-to-end user workflows for the Face Verification System. It covers three major features:
- Image Resizing workflow: upload → configure → process → download
- Face Detection workflow: upload → detect → preview → download faces
- Person Verification workflow: register → verify → identify → review results

It also documents drag-and-drop uploads, real-time previews, loading states, result visualization, error handling, and the integration between frontend components and backend APIs, including request/response handling and progress indication.

## Project Structure
The system consists of:
- Frontend (React/Vite): Pages, components, services, and contexts for user interactions and API communication.
- Backend (FastAPI): Routers for resizing, face detection, and face verification, plus utilities for image processing and AI model orchestration.

```mermaid
graph TB
subgraph "Frontend"
FE_App["App.jsx"]
FE_Resizer["ImageResizer.jsx"]
FE_Detector["FaceDetection.jsx"]
FE_Verifier["FaceVerification.jsx"]
FE_API["api.js"]
FE_DD["DragDropUpload.jsx"]
FE_RC["ResultCard.jsx"]
FE_LS["LoadingSpinner.jsx"]
FE_TC["ToastContext.jsx"]
end
subgraph "Backend"
BE_Main["main.py"]
BE_RouteResize["routes/resize.py"]
BE_RouteDetect["routes/face_detection.py"]
BE_RouteVerify["routes/face_verification.py"]
BE_UtilsImg["utils/image_utils.py"]
BE_UtilsModel["utils/model_utils.py"]
end
FE_App --> FE_Resizer
FE_App --> FE_Detector
FE_App --> FE_Verifier
FE_Resizer --> FE_DD
FE_Detector --> FE_DD
FE_Verifier --> FE_DD
FE_Resizer --> FE_API
FE_Detector --> FE_API
FE_Verifier --> FE_API
FE_API --> BE_Main
BE_Main --> BE_RouteResize
BE_Main --> BE_RouteDetect
BE_Main --> BE_RouteVerify
BE_RouteResize --> BE_UtilsImg
BE_RouteDetect --> BE_UtilsImg
BE_RouteDetect --> BE_UtilsModel
BE_RouteVerify --> BE_UtilsImg
BE_RouteVerify --> BE_UtilsModel
```

**Diagram sources**
- [frontend/src/App.jsx:1-31](file://frontend/src/App.jsx#L1-L31)
- [frontend/src/pages/ImageResizer.jsx:1-186](file://frontend/src/pages/ImageResizer.jsx#L1-L186)
- [frontend/src/pages/FaceDetection.jsx:1-219](file://frontend/src/pages/FaceDetection.jsx#L1-L219)
- [frontend/src/pages/FaceVerification.jsx:1-486](file://frontend/src/pages/FaceVerification.jsx#L1-L486)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [frontend/src/components/DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)
- [frontend/src/components/ResultCard.jsx:1-62](file://frontend/src/components/ResultCard.jsx#L1-L62)
- [frontend/src/components/LoadingSpinner.jsx:1-69](file://frontend/src/components/LoadingSpinner.jsx#L1-L69)
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [backend/routes/resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/routes/face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)

**Section sources**
- [frontend/src/App.jsx:1-31](file://frontend/src/App.jsx#L1-L31)
- [backend/main.py:1-75](file://backend/main.py#L1-L75)

## Core Components
- Drag-and-drop upload: Accepts images, supports single or multiple files, previews selected images, and triggers callbacks to parent pages.
- API service: Centralized Axios client with interceptors, timeouts, and helpers for image URLs.
- Result visualization: Cards for original, processed, and cropped results with download actions.
- Loading indicators: Spinner with customizable messages for long-running AI tasks.
- Notifications: Toast context for user feedback on success, warnings, and errors.

**Section sources**
- [frontend/src/components/DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [frontend/src/components/ResultCard.jsx:1-62](file://frontend/src/components/ResultCard.jsx#L1-L62)
- [frontend/src/components/LoadingSpinner.jsx:1-69](file://frontend/src/components/LoadingSpinner.jsx#L1-L69)
- [frontend/src/context/ToastContext.jsx:1-37](file://frontend/src/context/ToastContext.jsx#L1-L37)

## Architecture Overview
The frontend communicates with the backend via REST endpoints. The backend orchestrates AI models and image processing utilities to produce results and static assets served by FastAPI’s static file mounts.

```mermaid
sequenceDiagram
participant U as "User"
participant P as "Page Component"
participant D as "DragDropUpload"
participant S as "API Service"
participant A as "FastAPI App"
participant R1 as "Resize Router"
participant R2 as "Face Detection Router"
participant R3 as "Face Verification Router"
participant U1 as "Image Utils"
participant U2 as "Model Utils"
U->>P : "Open Feature Page"
P->>D : "Render upload zone"
U->>D : "Drag/Drop or select files"
D-->>P : "Callback with files"
U->>P : "Click Process"
P->>S : "POST multipart/form-data"
S->>A : "HTTP request"
alt "Resize"
A->>R1 : "/api/resize-image"
R1->>U1 : "Save file, resize image"
U1-->>R1 : "Paths and metadata"
R1-->>S : "JSON result"
else "Face Detection"
A->>R2 : "/api/detect-face"
R2->>U2 : "Detect faces"
R2->>U1 : "Draw boxes, crop faces"
U1-->>R2 : "Paths and metadata"
R2-->>S : "JSON result"
else "Face Verification"
A->>R3 : "/api/register-person or /api/verify-person"
R3->>U2 : "Detect persons/faces, embeddings"
R3->>U1 : "Draw boxes"
U1-->>R3 : "Paths and metadata"
R3-->>S : "JSON result"
end
S-->>P : "Response payload"
P-->>U : "Show results and downloads"
```

**Diagram sources**
- [frontend/src/pages/ImageResizer.jsx:1-186](file://frontend/src/pages/ImageResizer.jsx#L1-L186)
- [frontend/src/pages/FaceDetection.jsx:1-219](file://frontend/src/pages/FaceDetection.jsx#L1-L219)
- [frontend/src/pages/FaceVerification.jsx:1-486](file://frontend/src/pages/FaceVerification.jsx#L1-L486)
- [frontend/src/components/DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [backend/routes/resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/routes/face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)

## Detailed Component Analysis

### Image Resizing Workflow
End-to-end user journey:
1. Upload: Use the drag-and-drop zone to select an image. A real-time preview appears immediately.
2. Configure: Enter target width and height. Validation ensures positive, reasonable dimensions.
3. Process: Submit the form. A loading spinner indicates processing. The backend validates file type and dimensions, saves the upload, resizes the image, and returns URLs for original and resized images.
4. Download: View results and download either image using the ResultCard action.

```mermaid
sequenceDiagram
participant U as "User"
participant PR as "ImageResizer.jsx"
participant DD as "DragDropUpload.jsx"
participant API as "api.js"
participant RZ as "routes/resize.py"
participant IU as "utils/image_utils.py"
U->>PR : "Open Image Resizer"
PR->>DD : "Render upload zone"
U->>DD : "Select image"
DD-->>PR : "Set preview and file"
U->>PR : "Enter width/height and click Resize"
PR->>API : "POST /api/resize-image (multipart)"
API->>RZ : "Dispatch"
RZ->>IU : "Save file, resize image"
IU-->>RZ : "Original and resized paths"
RZ-->>API : "{original_image_url, resized_image_url, dimensions}"
API-->>PR : "Result payload"
PR-->>U : "Show stats and images"
U->>PR : "Download resized image"
```

**Diagram sources**
- [frontend/src/pages/ImageResizer.jsx:1-186](file://frontend/src/pages/ImageResizer.jsx#L1-L186)
- [frontend/src/components/DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)
- [frontend/src/services/api.js:27-38](file://frontend/src/services/api.js#L27-L38)
- [backend/routes/resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [backend/utils/image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

User guidance and expectations:
- Supported formats: JPEG, PNG, WebP, GIF, BMP.
- Dimensions: Positive integers; maximum 10000×10000.
- Preview updates instantly after selection.
- On success, original and resized dimensions are shown, and both images are downloadable.

Error scenarios and best practices:
- Missing file or invalid dimensions show a warning toast.
- Invalid file type triggers an error toast.
- Very large images may take longer to process; keep dimensions reasonable.
- Prefer high-contrast, centered faces for best verification results in downstream steps.

**Section sources**
- [frontend/src/pages/ImageResizer.jsx:19-61](file://frontend/src/pages/ImageResizer.jsx#L19-L61)
- [frontend/src/components/DragDropUpload.jsx:16-54](file://frontend/src/components/DragDropUpload.jsx#L16-L54)
- [frontend/src/services/api.js:27-38](file://frontend/src/services/api.js#L27-L38)
- [backend/routes/resize.py:20-31](file://backend/routes/resize.py#L20-L31)
- [backend/utils/image_utils.py:24-56](file://backend/utils/image_utils.py#L24-L56)

### Face Detection Workflow
End-to-end user journey:
1. Upload: Select an image via drag-and-drop; preview appears.
2. Detect: Click “Detect Faces.” A loader shows while the backend runs YOLOv8-face detection.
3. Preview: Results include face count, best confidence, original image, detection image with bounding boxes, per-face details, and cropped faces.
4. Download: Download individual cropped faces or the detection image.

```mermaid
sequenceDiagram
participant U as "User"
participant PD as "FaceDetection.jsx"
participant DD as "DragDropUpload.jsx"
participant API as "api.js"
participant FD as "routes/face_detection.py"
participant MU as "utils/model_utils.py"
participant IU as "utils/image_utils.py"
U->>PD : "Open Face Detection"
PD->>DD : "Render upload zone"
U->>DD : "Select image"
DD-->>PD : "Set preview and file"
U->>PD : "Click Detect Faces"
PD->>API : "POST /api/detect-face (multipart)"
API->>FD : "Dispatch"
FD->>MU : "detect_faces()"
MU-->>FD : "Faces with bboxes and confidences"
FD->>IU : "draw_bounding_boxes(), crop_faces()"
IU-->>FD : "Detection and cropped paths"
FD-->>API : "{face_count, faces[], detection_image_url, cropped_faces[]}"
API-->>PD : "Result payload"
PD-->>U : "Show stats, detection image, cropped faces"
U->>PD : "Download cropped faces"
```

**Diagram sources**
- [frontend/src/pages/FaceDetection.jsx:1-219](file://frontend/src/pages/FaceDetection.jsx#L1-L219)
- [frontend/src/components/DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)
- [frontend/src/services/api.js:40-49](file://frontend/src/services/api.js#L40-L49)
- [backend/routes/face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)
- [backend/utils/image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)

User guidance and expectations:
- Detection image overlays bounding boxes with confidence labels.
- Cropped faces are thumbnails with face numbering.
- If no faces are detected, a friendly message is shown.

Error scenarios and best practices:
- Invalid file type triggers an error toast.
- Poor lighting, low resolution, or non-frontal faces may reduce detection accuracy.
- Use higher-resolution images for better results.

**Section sources**
- [frontend/src/pages/FaceDetection.jsx:30-50](file://frontend/src/pages/FaceDetection.jsx#L30-L50)
- [frontend/src/services/api.js:40-49](file://frontend/src/services/api.js#L40-L49)
- [backend/routes/face_detection.py:23-47](file://backend/routes/face_detection.py#L23-L47)
- [backend/utils/model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)

### Person Verification Workflow
End-to-end user journey:
1. Register:
   - Switch to the “Register Person” tab.
   - Upload multiple face images; previews appear.
   - Enter a person name and submit. The backend generates embeddings and stores them.
2. Verify:
   - Switch to the “Verify Person” tab.
   - Upload an image to verify; adjust the confidence threshold slider.
   - The backend detects persons and faces, computes embeddings, and matches against registered persons.
3. Review results:
   - See counts of persons and faces.
   - View detection image with labeled bounding boxes.
   - Review identification results per face with confidence and known/unknown status.
   - Download original and detection images.

```mermaid
sequenceDiagram
participant U as "User"
participant PV as "FaceVerification.jsx"
participant DD as "DragDropUpload.jsx"
participant API as "api.js"
participant RV as "routes/face_verification.py"
participant MU as "utils/model_utils.py"
participant IU as "utils/image_utils.py"
U->>PV : "Open Person Verification"
U->>PV : "Switch to Register"
PV->>DD : "Multiple file upload"
U->>DD : "Select face images"
DD-->>PV : "Previews and files"
U->>PV : "Enter name and click Register"
PV->>API : "POST /api/register-person (multipart)"
API->>RV : "Dispatch"
RV->>MU : "get_face_embedding() for each image"
RV->>RV : "Persist embeddings"
RV-->>API : "{message, total_embeddings}"
API-->>PV : "Registration result"
PV-->>U : "Success and stats"
U->>PV : "Switch to Verify"
PV->>DD : "Single file upload"
U->>DD : "Select image"
DD-->>PV : "Preview"
U->>PV : "Adjust threshold and click Verify"
PV->>API : "POST /api/verify-person (multipart)"
API->>RV : "Dispatch"
RV->>MU : "detect_persons(), detect_faces()"
RV->>MU : "get_face_embedding(), cosine_similarity()"
RV->>IU : "draw_bounding_boxes()"
IU-->>RV : "Detection image path"
RV-->>API : "{person_count, face_count, identified_persons[]}"
API-->>PV : "Verification result"
PV-->>U : "Show detections and identifications"
```

**Diagram sources**
- [frontend/src/pages/FaceVerification.jsx:1-486](file://frontend/src/pages/FaceVerification.jsx#L1-L486)
- [frontend/src/components/DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)
- [frontend/src/services/api.js:51-84](file://frontend/src/services/api.js#L51-L84)
- [backend/routes/face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262)
- [backend/utils/model_utils.py:68-189](file://backend/utils/model_utils.py#L68-L189)
- [backend/utils/image_utils.py:59-101](file://backend/utils/image_utils.py#L59-L101)

User guidance and expectations:
- Registration requires at least one face image; multiple images improve robustness.
- Verification supports adjustable threshold to balance strictness vs. recall.
- Known persons are highlighted with green; unknown persons are red.
- Detection image shows person and face bounding boxes with labels.

Error scenarios and best practices:
- No valid faces in registration images leads to an error toast.
- Unknown persons are returned when similarity falls below threshold.
- Keep registered images consistent in pose and lighting for better matching.

**Section sources**
- [frontend/src/pages/FaceVerification.jsx:59-150](file://frontend/src/pages/FaceVerification.jsx#L59-L150)
- [frontend/src/services/api.js:51-84](file://frontend/src/services/api.js#L51-L84)
- [backend/routes/face_verification.py:40-94](file://backend/routes/face_verification.py#L40-L94)
- [backend/routes/face_verification.py:97-227](file://backend/routes/face_verification.py#L97-L227)

## Dependency Analysis
High-level dependencies:
- Frontend pages depend on DragDropUpload, API service, ResultCard, LoadingSpinner, and ToastContext.
- API service depends on backend routers and FastAPI app.
- Backend routers depend on image utilities and model utilities.
- Model utilities lazily load YOLO and InsightFace models and cache them.

```mermaid
graph LR
FE_Resizer["ImageResizer.jsx"] --> FE_DD["DragDropUpload.jsx"]
FE_Detector["FaceDetection.jsx"] --> FE_DD
FE_Verifier["FaceVerification.jsx"] --> FE_DD
FE_Resizer --> FE_API["api.js"]
FE_Detector --> FE_API
FE_Verifier --> FE_API
FE_API --> BE_Main["main.py"]
BE_Main --> BE_RouteResize["routes/resize.py"]
BE_Main --> BE_RouteDetect["routes/face_detection.py"]
BE_Main --> BE_RouteVerify["routes/face_verification.py"]
BE_RouteResize --> BE_UtilsImg["utils/image_utils.py"]
BE_RouteDetect --> BE_UtilsImg
BE_RouteDetect --> BE_UtilsModel["utils/model_utils.py"]
BE_RouteVerify --> BE_UtilsImg
BE_RouteVerify --> BE_UtilsModel
```

**Diagram sources**
- [frontend/src/pages/ImageResizer.jsx:1-186](file://frontend/src/pages/ImageResizer.jsx#L1-L186)
- [frontend/src/pages/FaceDetection.jsx:1-219](file://frontend/src/pages/FaceDetection.jsx#L1-L219)
- [frontend/src/pages/FaceVerification.jsx:1-486](file://frontend/src/pages/FaceVerification.jsx#L1-L486)
- [frontend/src/components/DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)
- [frontend/src/services/api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [backend/main.py:1-75](file://backend/main.py#L1-L75)
- [backend/routes/resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [backend/routes/face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [backend/routes/face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [backend/utils/image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [backend/utils/model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)

**Section sources**
- [backend/main.py:48-51](file://backend/main.py#L48-L51)
- [backend/routes/resize.py:3-6](file://backend/routes/resize.py#L3-L6)
- [backend/routes/face_detection.py:3-7](file://backend/routes/face_detection.py#L3-L7)
- [backend/routes/face_verification.py:4-8](file://backend/routes/face_verification.py#L4-L8)

## Performance Considerations
- AI model loading: Models are lazily loaded and cached globally. Expect a cold-start delay on first use; subsequent requests are faster.
- Long-running tasks: Resize and verification can take several seconds depending on image size and device performance. The frontend sets a generous timeout for AI processing.
- Image sizes: Larger images increase processing time. Use the Resizer to scale down before verification for quicker results.
- Embeddings storage: Persisted in a JSON file; adding many images increases lookup time. Keep registrations organized.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid file type: Ensure images are JPEG, PNG, WebP, GIF, BMP (or supported subset for specific routes). Error toast will indicate allowed types.
- Missing or invalid dimensions: Provide positive integers within limits. A warning toast prompts correction.
- No faces detected: Improve image quality, contrast, and ensure frontal visibility. Retry with higher-quality photos.
- No valid faces during registration: Upload clearer face images with good exposure and centered faces.
- Slow performance: Reduce image size beforehand using the Resizer, or lower the number of registered images.
- Network errors: Confirm backend is running and reachable at the configured base URL. Health checks can verify service status.

**Section sources**
- [backend/routes/resize.py:20-31](file://backend/routes/resize.py#L20-L31)
- [backend/routes/face_detection.py:23-29](file://backend/routes/face_detection.py#L23-L29)
- [backend/routes/face_verification.py:40-52](file://backend/routes/face_verification.py#L40-L52)
- [frontend/src/services/api.js:8-9](file://frontend/src/services/api.js#L8-L9)
- [backend/main.py:64-75](file://backend/main.py#L64-L75)

## Conclusion
The Face Verification System provides a cohesive user experience across three workflows: resizing images, detecting and cropping faces, and registering and verifying identities. The frontend offers intuitive drag-and-drop uploads, real-time previews, loading states, and result visualization, while the backend leverages AI models and image utilities to deliver accurate and efficient results. Following the best practices outlined above will help achieve optimal outcomes across all features.