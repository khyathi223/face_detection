# Page Components

<cite>
**Referenced Files in This Document**
- [Home.jsx](file://frontend/src/pages/Home.jsx)
- [ImageResizer.jsx](file://frontend/src/pages/ImageResizer.jsx)
- [FaceDetection.jsx](file://frontend/src/pages/FaceDetection.jsx)
- [FaceVerification.jsx](file://frontend/src/pages/FaceVerification.jsx)
- [DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
- [ResultCard.jsx](file://frontend/src/components/ResultCard.jsx)
- [api.js](file://frontend/src/services/api.js)
- [App.jsx](file://frontend/src/App.jsx)
- [Layout.jsx](file://frontend/src/components/Layout.jsx)
- [main.py](file://backend/main.py)
- [resize.py](file://backend/routes/resize.py)
- [face_detection.py](file://backend/routes/face_detection.py)
- [face_verification.py](file://backend/routes/face_verification.py)
- [image_utils.py](file://backend/utils/image_utils.py)
- [model_utils.py](file://backend/utils/model_utils.py)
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
This document provides comprehensive documentation for all page components in the application. It covers the Home dashboard, Image Resizer, Face Detection, and Face Verification pages. For each page, we explain features, user interactions, component props/state, and backend API integrations. We also include diagrams, usage examples, and common implementation patterns to help developers understand and extend the system effectively.

## Project Structure
The application follows a React frontend and FastAPI backend architecture. Pages are organized under a routing layout with shared components and services. Backend routes expose REST endpoints for image resizing, face detection, and face verification, backed by AI models and image processing utilities.

```mermaid
graph TB
subgraph "Frontend"
A_App["App.jsx"]
A_Layout["Layout.jsx"]
A_Home["Home.jsx"]
A_Resizer["ImageResizer.jsx"]
A_Detector["FaceDetection.jsx"]
A_Verifier["FaceVerification.jsx"]
A_API["api.js"]
A_DD["DragDropUpload.jsx"]
A_RC["ResultCard.jsx"]
end
subgraph "Backend"
B_Main["main.py"]
B_Resize["routes/resize.py"]
B_Detect["routes/face_detection.py"]
B_Verify["routes/face_verification.py"]
B_Utils_IMG["utils/image_utils.py"]
B_Utils_Model["utils/model_utils.py"]
end
A_App --> A_Layout
A_Layout --> A_Home
A_Layout --> A_Resizer
A_Layout --> A_Detector
A_Layout --> A_Verifier
A_Resizer --> A_DD
A_Resizer --> A_RC
A_Resizer --> A_API
A_Detector --> A_DD
A_Detector --> A_RC
A_Detector --> A_API
A_Verifier --> A_DD
A_Verifier --> A_RC
A_Verifier --> A_API
A_API --> B_Main
B_Main --> B_Resize
B_Main --> B_Detect
B_Main --> B_Verify
B_Resize --> B_Utils_IMG
B_Detect --> B_Utils_IMG
B_Detect --> B_Utils_Model
B_Verify --> B_Utils_IMG
B_Verify --> B_Utils_Model
```

**Diagram sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [FaceDetection.jsx:11-218](file://frontend/src/pages/FaceDetection.jsx#L11-L218)
- [FaceVerification.jsx:24-484](file://frontend/src/pages/FaceVerification.jsx#L24-L484)
- [api.js:27-100](file://frontend/src/services/api.js#L27-L100)
- [main.py:48-51](file://backend/main.py#L48-L51)
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262)
- [image_utils.py:10-136](file://backend/utils/image_utils.py#L10-L136)
- [model_utils.py:12-189](file://backend/utils/model_utils.py#L12-L189)

**Section sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [main.py:48-51](file://backend/main.py#L48-L51)

## Core Components
- Home page: A dashboard that lists modules (Image Resizer, Face Detection, Face Verification) with feature highlights and navigation links.
- Image Resizer page: Handles image upload, dimension inputs, resizing, and displays original/resized previews with download capability.
- Face Detection page: Uploads an image, runs face detection, shows detection statistics, bounding boxes overlay, cropped faces, and confidence metrics.
- Face Verification page: Supports person registration (multiple images) and verification (single image) with configurable confidence threshold, plus registered persons management.

**Section sources**
- [Home.jsx:13-44](file://frontend/src/pages/Home.jsx#L13-L44)
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [FaceDetection.jsx:11-218](file://frontend/src/pages/FaceDetection.jsx#L11-L218)
- [FaceVerification.jsx:24-484](file://frontend/src/pages/FaceVerification.jsx#L24-L484)

## Architecture Overview
The frontend communicates with the backend via Axios API service. Each page invokes specific endpoints depending on the operation:
- Image Resizer: POST /api/resize-image
- Face Detection: POST /api/detect-face
- Face Verification: POST /api/register-person, POST /api/verify-person, GET /api/registered-persons, DELETE /api/registered-persons/{name}

Backend routes orchestrate AI model inference and image processing utilities, returning structured results for the frontend to render.

```mermaid
sequenceDiagram
participant U as "User"
participant P as "Page Component"
participant S as "API Service (api.js)"
participant R as "FastAPI Router"
participant M as "Model Utils"
participant IMG as "Image Utils"
U->>P : "Trigger action (upload/resize/detect/verify)"
P->>S : "Call API function"
S->>R : "HTTP POST/GET/DELETE"
R->>IMG : "Save/read/process images"
R->>M : "Run YOLO/AI inference"
M-->>R : "Model results"
IMG-->>R : "Processed image paths"
R-->>S : "JSON response"
S-->>P : "Return data"
P-->>U : "Render results/previews"
```

**Diagram sources**
- [api.js:27-100](file://frontend/src/services/api.js#L27-L100)
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262)
- [image_utils.py:10-136](file://backend/utils/image_utils.py#L10-L136)
- [model_utils.py:68-189](file://backend/utils/model_utils.py#L68-L189)

## Detailed Component Analysis

### Home Page Component
- Purpose: Entry dashboard showcasing three modules with feature highlights and navigation links.
- Features:
  - Hero section with platform description and badges.
  - Stats cards highlighting AI capabilities.
  - Module cards with icons, descriptions, feature tags, and animated gradient accents.
  - Navigation via react-router Link to module routes.
- Props and state:
  - None (static rendering).
- User interactions:
  - Clickable cards navigate to respective pages (/resize, /face-detection, /face-verification).
- Integration:
  - Uses react-icons for icons and Tailwind classes for theming.
- Usage example:
  - Accessible at the root route "/" and serves as the landing page.

```mermaid
flowchart TD
Start(["Open Home"]) --> Hero["Display hero + stats"]
Hero --> Modules["Render module cards"]
Modules --> Click{"User clicks a module?"}
Click --> |Yes| Navigate["Navigate to /resize or /face-detection or /face-verification"]
Click --> |No| Wait["Wait for interaction"]
```

**Diagram sources**
- [Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)

**Section sources**
- [Home.jsx:13-44](file://frontend/src/pages/Home.jsx#L13-L44)
- [Home.jsx:52-131](file://frontend/src/pages/Home.jsx#L52-L131)
- [App.jsx:17-22](file://frontend/src/App.jsx#L17-L22)

### Image Resizer Page
- Purpose: Resize uploaded images to target dimensions with quality interpolation.
- Props and state:
  - file: selected image file.
  - preview: base64 preview URL.
  - width/height: numeric inputs for target dimensions.
  - loading: indicates async operation.
  - result: response payload from backend.
- User interactions:
  - Drag-and-drop upload via DragDropUpload.
  - Enter width/height and click Resize.
  - View original vs resized dimensions and previews.
  - Download buttons per result card.
- Validation:
  - Ensures file selection, positive integer dimensions, and upper bounds.
- Backend integration:
  - Calls resizeImage(file, width, height) mapped to POST /api/resize-image.
  - Receives original/resized URLs and dimensions.
- Usage example:
  - Upload an image, set 800x600, click Resize, review previews, download results.

```mermaid
sequenceDiagram
participant U as "User"
participant P as "ImageResizer"
participant DD as "DragDropUpload"
participant API as "api.js"
participant R as "routes/resize.py"
participant IMG as "image_utils.py"
U->>DD : "Select image"
DD-->>P : "onFileSelect(file)"
P->>P : "Set preview + state"
U->>P : "Enter width/height"
U->>P : "Click Resize"
P->>API : "resizeImage(file, width, height)"
API->>R : "POST /api/resize-image"
R->>IMG : "save_upload_file + resize_image"
IMG-->>R : "Paths + dimensions"
R-->>API : "{original,resized URLs, sizes}"
API-->>P : "result"
P-->>U : "Show previews + stats"
```

**Diagram sources**
- [ImageResizer.jsx:19-61](file://frontend/src/pages/ImageResizer.jsx#L19-L61)
- [DragDropUpload.jsx:5-12](file://frontend/src/components/DragDropUpload.jsx#L5-L12)
- [api.js:28-38](file://frontend/src/services/api.js#L28-L38)
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

**Section sources**
- [ImageResizer.jsx:10-185](file://frontend/src/pages/ImageResizer.jsx#L10-L185)
- [DragDropUpload.jsx:5-12](file://frontend/src/components/DragDropUpload.jsx#L5-L12)
- [api.js:28-38](file://frontend/src/services/api.js#L28-L38)
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

### Face Detection Page
- Purpose: Detect faces in an image using YOLOv8-face, draw bounding boxes, and crop faces.
- Props and state:
  - file, preview, loading, result.
- User interactions:
  - Upload image via DragDropUpload.
  - Click Detect Faces to run inference.
  - View detection stats, original image, detection overlay, face details, and cropped faces.
- Backend integration:
  - Calls detectFace(file) mapped to POST /api/detect-face.
  - Receives face_count, faces metadata, detection overlay URL, and cropped faces URLs.
- Usage example:
  - Upload a selfie, click Detect Faces, review bounding boxes and confidence bars, download cropped faces.

```mermaid
sequenceDiagram
participant U as "User"
participant P as "FaceDetection"
participant DD as "DragDropUpload"
participant API as "api.js"
participant R as "routes/face_detection.py"
participant IMG as "image_utils.py"
participant MOD as "model_utils.py"
U->>DD : "Select image"
DD-->>P : "onFileSelect(file)"
P->>P : "Set preview + state"
U->>P : "Click Detect Faces"
P->>API : "detectFace(file)"
API->>R : "POST /api/detect-face"
R->>MOD : "detect_faces()"
MOD-->>R : "Faces list"
R->>IMG : "draw_bounding_boxes + crop_faces"
IMG-->>R : "Detection + crops paths"
R-->>API : "{face_count, faces, URLs}"
API-->>P : "result"
P-->>U : "Render stats + overlays + crops"
```

**Diagram sources**
- [FaceDetection.jsx:18-50](file://frontend/src/pages/FaceDetection.jsx#L18-L50)
- [api.js:41-49](file://frontend/src/services/api.js#L41-L49)
- [face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)
- [model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)

**Section sources**
- [FaceDetection.jsx:11-218](file://frontend/src/pages/FaceDetection.jsx#L11-L218)
- [api.js:41-49](file://frontend/src/services/api.js#L41-L49)
- [face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)
- [model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)

### Face Verification Page
- Purpose: Register persons with multiple face images and verify identities in new images using embeddings and similarity thresholds.
- Tabs:
  - Register Person: upload multiple images, enter name, submit registration.
  - Verify Person: upload single image, adjust threshold, run verification.
- Props and state:
  - activeTab: register or verify.
  - Registration: regName, regFiles, regPreviews, regResult.
  - Verification: verifyFile, verifyPreview, threshold, verifyResult.
  - persons: list of registered persons fetched on mount.
- User interactions:
  - Switch tabs, upload images, preview selections, configure threshold, submit actions.
  - Manage registered persons (delete).
- Backend integration:
  - Registration: POST /api/register-person (name, files).
  - Verification: POST /api/verify-person (file, threshold).
  - List/delete persons: GET /api/registered-persons, DELETE /api/registered-persons/{name}.
- Usage example:
  - Register "John" with 3 images → Verify "John" in a new image with threshold 0.6 → Review identification results and confidence.

```mermaid
sequenceDiagram
participant U as "User"
participant P as "FaceVerification"
participant API as "api.js"
participant R1 as "routes/face_verification.py"
participant R2 as "routes/face_verification.py"
participant IMG as "image_utils.py"
participant MOD as "model_utils.py"
Note over P : "Registration Tab"
U->>P : "Select multiple images + enter name"
U->>P : "Click Register"
P->>API : "registerPerson(name, files)"
API->>R1 : "POST /api/register-person"
R1->>IMG : "save_upload_file x N"
R1->>MOD : "get_face_embedding() x N"
MOD-->>R1 : "Embeddings"
R1-->>API : "{success, counts}"
API-->>P : "regResult"
P-->>U : "Show registration summary"
Note over P : "Verification Tab"
U->>P : "Upload image + adjust threshold"
U->>P : "Click Verify"
P->>API : "verifyPerson(file, threshold)"
API->>R2 : "POST /api/verify-person"
R2->>MOD : "detect_persons() + detect_faces()"
MOD-->>R2 : "Boxes + embeddings"
R2->>IMG : "draw_bounding_boxes()"
IMG-->>R2 : "Overlay path"
R2-->>API : "{results, overlays, persons}"
API-->>P : "verifyResult"
P-->>U : "Show identification list + stats"
```

**Diagram sources**
- [FaceVerification.jsx:59-150](file://frontend/src/pages/FaceVerification.jsx#L59-L150)
- [api.js:52-84](file://frontend/src/services/api.js#L52-L84)
- [face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262)
- [image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)
- [model_utils.py:68-189](file://backend/utils/model_utils.py#L68-L189)

**Section sources**
- [FaceVerification.jsx:24-484](file://frontend/src/pages/FaceVerification.jsx#L24-L484)
- [api.js:52-84](file://frontend/src/services/api.js#L52-L84)
- [face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262)
- [image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)
- [model_utils.py:68-189](file://backend/utils/model_utils.py#L68-L189)

## Dependency Analysis
- Frontend dependencies:
  - Pages depend on DragDropUpload and ResultCard for UI and image previews.
  - All pages depend on api.js for HTTP requests to backend endpoints.
  - App.jsx defines routing and wraps pages with theme and toast providers.
- Backend dependencies:
  - Routes depend on image_utils for saving, resizing, drawing boxes, and cropping.
  - Routes depend on model_utils for YOLO and embedding operations.
  - main.py mounts static directories and registers routers.

```mermaid
graph LR
subgraph "Frontend Pages"
HR["ImageResizer.jsx"]
FD["FaceDetection.jsx"]
FV["FaceVerification.jsx"]
end
DD["DragDropUpload.jsx"]
RC["ResultCard.jsx"]
API["api.js"]
subgraph "Backend"
MR["routes/resize.py"]
MD["routes/face_detection.py"]
MV["routes/face_verification.py"]
IU["utils/image_utils.py"]
MU["utils/model_utils.py"]
MA["main.py"]
end
HR --> DD
HR --> RC
HR --> API
FD --> DD
FD --> RC
FD --> API
FV --> DD
FV --> RC
FV --> API
API --> MA
MA --> MR
MA --> MD
MA --> MV
MR --> IU
MD --> IU
MD --> MU
MV --> IU
MV --> MU
```

**Diagram sources**
- [ImageResizer.jsx:4-8](file://frontend/src/pages/ImageResizer.jsx#L4-L8)
- [FaceDetection.jsx:4-9](file://frontend/src/pages/FaceDetection.jsx#L4-L9)
- [FaceVerification.jsx:12-22](file://frontend/src/pages/FaceVerification.jsx#L12-L22)
- [api.js:27-100](file://frontend/src/services/api.js#L27-L100)
- [main.py:48-51](file://backend/main.py#L48-L51)
- [resize.py:3-4](file://backend/routes/resize.py#L3-L4)
- [face_detection.py:3-5](file://backend/routes/face_detection.py#L3-L5)
- [face_verification.py:4-6](file://backend/routes/face_verification.py#L4-L6)
- [image_utils.py:2-7](file://backend/utils/image_utils.py#L2-L7)
- [model_utils.py:1-9](file://backend/utils/model_utils.py#L1-L9)

**Section sources**
- [App.jsx:11-28](file://frontend/src/App.jsx#L11-L28)
- [Layout.jsx:6-18](file://frontend/src/components/Layout.jsx#L6-L18)
- [main.py:48-51](file://backend/main.py#L48-L51)

## Performance Considerations
- Model loading: Backend loads YOLO and InsightFace models lazily and safely; initial requests may incur latency while models warm up.
- Image processing: OpenCV and Pillow operations can be CPU-intensive; avoid excessively large dimensions and batch operations where possible.
- Network timeouts: API client sets a generous timeout to accommodate AI model processing; ensure backend remains responsive.
- UI responsiveness: Debounce or disable repeated submissions during long-running tasks; show loading spinners and disable controls as implemented.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Common frontend errors:
  - Empty or invalid file types: Ensure supported image formats are used; validation messages guide users.
  - Missing inputs: Width/height must be positive integers and within limits; warnings prompt correction.
  - API failures: Response interceptor surfaces meaningful error messages; check backend logs.
- Backend errors:
  - Invalid file types: Routes reject unsupported content types and return detailed messages.
  - Model loading issues: Fallbacks exist for face detection and embedding extraction; check logs for fallback behavior.
  - Health checks: Use GET /api/health to confirm backend status and module availability.

**Section sources**
- [ImageResizer.jsx:31-61](file://frontend/src/pages/ImageResizer.jsx#L31-L61)
- [FaceDetection.jsx:30-50](file://frontend/src/pages/FaceDetection.jsx#L30-L50)
- [FaceVerification.jsx:75-150](file://frontend/src/pages/FaceVerification.jsx#L75-L150)
- [resize.py:20-31](file://backend/routes/resize.py#L20-L31)
- [face_detection.py:23-29](file://backend/routes/face_detection.py#L23-L29)
- [face_verification.py:45-52](file://backend/routes/face_verification.py#L45-L52)
- [main.py:64-74](file://backend/main.py#L64-L74)

## Conclusion
The application provides a cohesive set of pages for image resizing, face detection, and face verification, integrated with robust backend APIs and AI utilities. Pages share common UI components and follow consistent patterns for uploads, previews, and result visualization. The documented props, state, interactions, and backend integrations enable reliable development and extension of the system.