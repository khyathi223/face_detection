# Image Resizing Workflow

<cite>
**Referenced Files in This Document**
- [ImageResizer.jsx](file://frontend/src/pages/ImageResizer.jsx)
- [DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
- [ResultCard.jsx](file://frontend/src/components/ResultCard.jsx)
- [LoadingSpinner.jsx](file://frontend/src/components/LoadingSpinner.jsx)
- [api.js](file://frontend/src/services/api.js)
- [ToastContext.jsx](file://frontend/src/context/ToastContext.jsx)
- [App.jsx](file://frontend/src/App.jsx)
- [resize.py](file://backend/routes/resize.py)
- [image_utils.py](file://backend/utils/image_utils.py)
- [main.py](file://backend/main.py)
- [requirements.txt](file://backend/requirements.txt)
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
This document explains the complete user workflow for the Image Resizing feature, from uploading an image to downloading the resized result. It covers the drag-and-drop upload process, dimension configuration and validation, real-time preview, loading states, result visualization, acceptable formats and constraints, error handling, backend API integration, and best practices for quality and performance.

## Project Structure
The Image Resizing feature spans the frontend React application and the backend FastAPI server. The frontend handles user interactions, previews, and result presentation, while the backend validates inputs, performs resizing, and serves static assets.

```mermaid
graph TB
subgraph "Frontend"
IR["ImageResizer.jsx"]
DD["DragDropUpload.jsx"]
RC["ResultCard.jsx"]
LS["LoadingSpinner.jsx"]
API["api.js"]
TC["ToastContext.jsx"]
APP["App.jsx"]
end
subgraph "Backend"
MAIN["main.py"]
RESIZE["routes/resize.py"]
IU["utils/image_utils.py"]
end
APP --> IR
IR --> DD
IR --> RC
IR --> LS
IR --> API
IR --> TC
API --> MAIN
MAIN --> RESIZE
RESIZE --> IU
```

**Diagram sources**
- [ImageResizer.jsx:1-186](file://frontend/src/pages/ImageResizer.jsx#L1-L186)
- [DragDropUpload.jsx:1-104](file://frontend/src/components/DragDropUpload.jsx#L1-L104)
- [ResultCard.jsx:1-62](file://frontend/src/components/ResultCard.jsx#L1-L62)
- [LoadingSpinner.jsx:1-69](file://frontend/src/components/LoadingSpinner.jsx#L1-L69)
- [api.js:1-100](file://frontend/src/services/api.js#L1-L100)
- [ToastContext.jsx:1-37](file://frontend/src/context/ToastContext.jsx#L1-L37)
- [App.jsx:1-31](file://frontend/src/App.jsx#L1-L31)
- [main.py:1-75](file://backend/main.py#L1-L75)
- [resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)

**Section sources**
- [ImageResizer.jsx:1-186](file://frontend/src/pages/ImageResizer.jsx#L1-L186)
- [App.jsx:1-31](file://frontend/src/App.jsx#L1-L31)
- [main.py:1-75](file://backend/main.py#L1-L75)

## Core Components
- Frontend Page: ImageResizer orchestrates upload, validation, resizing, and result display.
- Drag-and-Drop Upload: Provides a preview and accepts image files.
- Result Card: Displays original and resized images with download capability.
- Loading Spinner: Visual feedback during processing.
- API Service: Encapsulates HTTP requests to the backend.
- Toast Context: Centralized notifications for user feedback.
- Backend Route: Validates inputs, saves uploads, resizes images, and serves results.
- Image Utilities: Handles saving, resizing, and dimension validation.

**Section sources**
- [ImageResizer.jsx:10-186](file://frontend/src/pages/ImageResizer.jsx#L10-L186)
- [DragDropUpload.jsx:5-104](file://frontend/src/components/DragDropUpload.jsx#L5-L104)
- [ResultCard.jsx:5-62](file://frontend/src/components/ResultCard.jsx#L5-L62)
- [LoadingSpinner.jsx:4-69](file://frontend/src/components/LoadingSpinner.jsx#L4-L69)
- [api.js:27-38](file://frontend/src/services/api.js#L27-L38)
- [ToastContext.jsx:8-37](file://frontend/src/context/ToastContext.jsx#L8-L37)
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [image_utils.py:10-47](file://backend/utils/image_utils.py#L10-L47)

## Architecture Overview
The frontend sends multipart form data containing the image and target dimensions to the backend. The backend validates the file type and dimensions, saves the uploaded file, resizes it, and returns metadata and URLs for the original and resized images. The frontend displays previews, loading states, and results, and allows downloads.

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "ImageResizer.jsx"
participant DD as "DragDropUpload.jsx"
participant API as "api.js"
participant BE as "FastAPI main.py"
participant R as "routes/resize.py"
participant IU as "utils/image_utils.py"
U->>DD : "Drag or select image"
DD-->>UI : "onFileSelect(file)"
UI->>UI : "Generate preview URL"
U->>UI : "Enter width/height"
U->>UI : "Click Resize"
UI->>UI : "Validate inputs"
UI->>API : "POST /api/resize-image (multipart)"
API->>BE : "Forward request"
BE->>R : "Route handler"
R->>IU : "save_upload_file()"
R->>IU : "resize_image()"
IU-->>R : "Result metadata"
R-->>API : "JSON response"
API-->>UI : "Response data"
UI->>UI : "Render stats and images"
U->>UI : "Click Download"
UI->>UI : "Trigger browser download"
```

**Diagram sources**
- [ImageResizer.jsx:19-61](file://frontend/src/pages/ImageResizer.jsx#L19-L61)
- [DragDropUpload.jsx:28-54](file://frontend/src/components/DragDropUpload.jsx#L28-L54)
- [api.js:28-38](file://frontend/src/services/api.js#L28-L38)
- [main.py:49-51](file://backend/main.py#L49-L51)
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [image_utils.py:10-47](file://backend/utils/image_utils.py#L10-L47)

## Detailed Component Analysis

### Frontend: ImageResizer Page
- State management: Tracks selected file, preview URL, width/height inputs, loading state, and result payload.
- Validation: Ensures both dimensions are present and positive, and within limits.
- Preview: Uses FileReader to render a preview immediately after selection.
- API call: Submits multipart form data with file and dimensions.
- Result rendering: Displays original and resized dimensions and images, plus download actions.

```mermaid
flowchart TD
Start(["User opens Image Resizer"]) --> Upload["Upload image<br/>Drag/Drop or click"]
Upload --> Preview["Generate preview URL"]
Preview --> EnterDims["Enter width and height"]
EnterDims --> Validate{"Inputs valid?"}
Validate --> |No| Notify["Show toast with error/warning"]
Validate --> |Yes| CallAPI["Call resizeImage()"]
CallAPI --> Loading["Show LoadingSpinner"]
Loading --> Success{"Success?"}
Success --> |Yes| Render["Render stats and images"]
Success --> |No| ErrorToast["Show error toast"]
Render --> Download["Download buttons"]
Download --> End(["Done"])
ErrorToast --> End
```

**Diagram sources**
- [ImageResizer.jsx:19-61](file://frontend/src/pages/ImageResizer.jsx#L19-L61)
- [ImageResizer.jsx:127-133](file://frontend/src/pages/ImageResizer.jsx#L127-L133)
- [ToastContext.jsx:11-17](file://frontend/src/context/ToastContext.jsx#L11-L17)

**Section sources**
- [ImageResizer.jsx:10-186](file://frontend/src/pages/ImageResizer.jsx#L10-L186)

### Frontend: Drag-and-Drop Upload
- Accepts image/* by default and supports replacing the preview.
- Provides visual feedback during drag events.
- Emits either a single file or multiple files depending on props.

```mermaid
flowchart TD
Drag["Drag over zone"] --> Active["Toggle active state"]
Drop["Drop files"] --> Emit["Emit selected file(s)"]
Click["Click zone"] --> Browse["Open file dialog"]
Browse --> Emit
Emit --> Preview["Set preview URL"]
```

**Diagram sources**
- [DragDropUpload.jsx:16-54](file://frontend/src/components/DragDropUpload.jsx#L16-L54)
- [DragDropUpload.jsx:73-83](file://frontend/src/components/DragDropUpload.jsx#L73-L83)

**Section sources**
- [DragDropUpload.jsx:5-104](file://frontend/src/components/DragDropUpload.jsx#L5-L104)

### Frontend: Result Visualization and Download
- Displays original and resized dimensions in a stats grid.
- Renders original and resized images in cards.
- Provides download action that triggers a browser download.

```mermaid
sequenceDiagram
participant UI as "ImageResizer.jsx"
participant RC as "ResultCard.jsx"
participant API as "api.js"
UI->>RC : "Pass original_image_url"
UI->>RC : "Pass resized_image_url"
RC->>API : "getImageUrl(path)"
API-->>RC : "Full URL"
RC-->>UI : "Render image"
UI->>UI : "Enable download buttons"
```

**Diagram sources**
- [ImageResizer.jsx:140-169](file://frontend/src/pages/ImageResizer.jsx#L140-L169)
- [ResultCard.jsx:5-62](file://frontend/src/components/ResultCard.jsx#L5-L62)
- [api.js:92-97](file://frontend/src/services/api.js#L92-L97)

**Section sources**
- [ResultCard.jsx:5-62](file://frontend/src/components/ResultCard.jsx#L5-L62)

### Frontend: Loading States and Notifications
- LoadingSpinner appears during processing.
- ToastContext provides centralized toasts for warnings, errors, and success messages.

```mermaid
flowchart TD
Start(["Action triggered"]) --> Check["Check conditions"]
Check --> |Invalid| Warn["Add warning/error toast"]
Check --> |Valid| Spin["Show LoadingSpinner"]
Spin --> API["Send request"]
API --> Done{"Response"}
Done --> |Success| SuccessToast["Add success toast"]
Done --> |Error| ErrorToast["Add error toast"]
SuccessToast --> Hide["Hide spinner"]
ErrorToast --> Hide
```

**Diagram sources**
- [ImageResizer.jsx:31-61](file://frontend/src/pages/ImageResizer.jsx#L31-L61)
- [LoadingSpinner.jsx:4-26](file://frontend/src/components/LoadingSpinner.jsx#L4-L26)
- [ToastContext.jsx:11-17](file://frontend/src/context/ToastContext.jsx#L11-L17)

**Section sources**
- [LoadingSpinner.jsx:4-69](file://frontend/src/components/LoadingSpinner.jsx#L4-L69)
- [ToastContext.jsx:8-37](file://frontend/src/context/ToastContext.jsx#L8-L37)

### Backend: API Route and Image Processing
- Validates file content type against allowed image MIME types.
- Validates dimensions using a dedicated validator.
- Saves uploaded file to disk.
- Resizes image using Pillow with high-quality resampling.
- Returns JSON with original and resized dimensions and URLs.

```mermaid
flowchart TD
Req["POST /api/resize-image"] --> ValidateType{"MIME type allowed?"}
ValidateType --> |No| ErrType["HTTP 400: Invalid file type"]
ValidateType --> |Yes| ValidateDims{"Dimensions valid?"}
ValidateDims --> |No| ErrDims["HTTP 400: Invalid dimensions"]
ValidateDims --> |Yes| Save["save_upload_file()"]
Save --> Resize["resize_image()"]
Resize --> Serve["Build URLs and return JSON"]
```

**Diagram sources**
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [image_utils.py:10-47](file://backend/utils/image_utils.py#L10-L47)

**Section sources**
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

### Backend: Static File Serving
- Serves resized and uploaded images from static directories.
- Mounts /outputs and /uploads for client access.

```mermaid
graph LR
FE["Frontend"] --> API["/api/resize-image"]
API --> OUT["/outputs (static)"]
API --> UP["/uploads (static)"]
```

**Diagram sources**
- [main.py:44-46](file://backend/main.py#L44-L46)

**Section sources**
- [main.py:44-46](file://backend/main.py#L44-L46)

## Dependency Analysis
- Frontend depends on React, Axios, and local components.
- Backend depends on FastAPI, Pillow, OpenCV, and NumPy.
- The frontend API service targets localhost:8000 and expects multipart form submissions.
- The backend route expects width and height as integers and validates them.

```mermaid
graph TB
subgraph "Frontend Dependencies"
AX["axios"]
RE["react"]
RI["react-icons"]
end
subgraph "Backend Dependencies"
FA["fastapi"]
UV["uvicorn"]
PIL["Pillow"]
CV["opencv-python"]
NP["numpy"]
end
AX --> FA
RE --> FA
RI --> RE
FA --> PIL
FA --> CV
FA --> NP
```

**Diagram sources**
- [requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [api.js:2-9](file://frontend/src/services/api.js#L2-L9)

**Section sources**
- [requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [api.js:2-9](file://frontend/src/services/api.js#L2-L9)

## Performance Considerations
- Quality: Pillow’s LANCZOS resampling is used for high-quality scaling.
- File sizes: Large images and high resolutions increase processing time and memory usage.
- Concurrency: The backend uses synchronous image operations; consider async IO for heavy loads.
- Caching: Serve static outputs via mounted directories to reduce repeated computation.
- Network: Timeout is configured for long-running operations; adjust as needed.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid file type: Ensure the image is one of the allowed types. The backend rejects unsupported MIME types.
- Invalid dimensions: Both width and height must be positive integers and not exceed the maximum limit.
- No file selected: Upload an image before resizing.
- Processing failures: Check backend logs and ensure required dependencies are installed.
- Download not working: Verify static file serving is enabled and the URLs are accessible.

**Section sources**
- [resize.py:20-26](file://backend/routes/resize.py#L20-L26)
- [resize.py:28-31](file://backend/routes/resize.py#L28-L31)
- [ImageResizer.jsx:32-49](file://frontend/src/pages/ImageResizer.jsx#L32-L49)
- [main.py:44-46](file://backend/main.py#L44-L46)

## Conclusion
The Image Resizing feature provides a smooth user experience with immediate preview, robust validation, and clear result visualization. The frontend and backend integrate cleanly via multipart form submission, with static file serving enabling efficient delivery of results. Following the guidelines below ensures reliable operation and optimal quality.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Acceptable Formats and Constraints
- Supported formats: JPEG, PNG, WebP, GIF, BMP.
- Dimension limits: Positive integers up to 10000 pixels for width and height.
- Backend mounts static directories for outputs and uploads.

**Section sources**
- [resize.py:20-26](file://backend/routes/resize.py#L20-L26)
- [resize.py:50-56](file://backend/routes/resize.py#L50-L56)
- [main.py:44-46](file://backend/main.py#L44-L46)

### API Definition
- Endpoint: POST /api/resize-image
- Content-Type: multipart/form-data
- Fields:
  - file: image file
  - width: integer target width
  - height: integer target height
- Response fields:
  - success: boolean
  - message: string
  - original_image_url: string
  - resized_image_url: string
  - original_dimensions: object with width and height
  - resized_dimensions: object with width and height

**Section sources**
- [api.js:28-38](file://frontend/src/services/api.js#L28-L38)
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)

### Best Practices
- Prefer high-quality resampling for crisp results.
- Keep target dimensions reasonable to avoid excessive processing time.
- Use modern formats like WebP or PNG for better compression where applicable.
- Ensure sufficient disk space for uploads and outputs.

[No sources needed since this section provides general guidance]