# Backend API Reference

<cite>
**Referenced Files in This Document**
- [main.py](file://backend/main.py)
- [resize.py](file://backend/routes/resize.py)
- [face_detection.py](file://backend/routes/face_detection.py)
- [face_verification.py](file://backend/routes/face_verification.py)
- [image_utils.py](file://backend/utils/image_utils.py)
- [model_utils.py](file://backend/utils/model_utils.py)
- [requirements.txt](file://backend/requirements.txt)
- [README.md](file://README.md)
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
This document provides comprehensive API documentation for the Face Verification System backend. It covers all REST API endpoints, including POST /api/resize-image, POST /api/detect-face, POST /api/register-person, POST /api/verify-person, GET /api/registered-persons, DELETE /api/registered-persons/{name}, and GET /api/health. For each endpoint, you will find HTTP methods, URL patterns, request/response schemas, multipart form data handling, authentication requirements, and error responses. The document also explains file upload handling, image processing workflows, and AI model integration patterns.

## Project Structure
The backend is built with FastAPI and organized into modular routes and utilities:
- Routes: Separate modules for image resizing, face detection, and face verification
- Utils: Image processing utilities and AI model management
- Static file serving: Outputs and uploads directories are mounted for frontend access
- Model storage: YOLO model weights are stored under models/ and auto-downloaded if missing

```mermaid
graph TB
subgraph "Backend"
A["FastAPI App<br/>main.py"]
B["Routes"]
C["Utils"]
D["Static Files"]
E["Models"]
end
A --> B
A --> C
A --> D
C --> E
```

**Diagram sources**
- [main.py:28-51](file://backend/main.py#L28-L51)
- [resize.py:1-56](file://backend/routes/resize.py#L1-L56)
- [face_detection.py:1-81](file://backend/routes/face_detection.py#L1-L81)
- [face_verification.py:1-262](file://backend/routes/face_verification.py#L1-L262)
- [image_utils.py:1-136](file://backend/utils/image_utils.py#L1-L136)
- [model_utils.py:1-189](file://backend/utils/model_utils.py#L1-L189)

**Section sources**
- [main.py:13-46](file://backend/main.py#L13-L46)
- [README.md:16-62](file://README.md#L16-L62)

## Core Components
- FastAPI application with CORS enabled and static file mounting for uploads and outputs
- Modular routers for image resizing, face detection, and face verification
- Utility modules for image processing and AI model management
- Embeddings storage for registered persons under data/embeddings.json

Key capabilities:
- Image resizing with dimension validation
- Face detection using YOLOv8-face with fallback to InsightFace/HOG
- Person registration with embedding generation
- Person verification with cosine similarity matching
- Health checks and static file serving

**Section sources**
- [main.py:28-75](file://backend/main.py#L28-L75)
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [face_verification.py:29-262](file://backend/routes/face_verification.py#L29-L262)
- [image_utils.py:10-136](file://backend/utils/image_utils.py#L10-L136)
- [model_utils.py:12-189](file://backend/utils/model_utils.py#L12-L189)

## Architecture Overview
The backend follows a layered architecture:
- Entry point initializes FastAPI app, loads AI models lazily, and mounts static files
- Routers handle specific API groups and delegate to utilities
- Utilities encapsulate image processing and AI model interactions
- Static file serving exposes processed outputs and uploads to clients

```mermaid
graph TB
Client["Client"]
App["FastAPI App<br/>main.py"]
Resize["Route: /api/resize-image<br/>routes/resize.py"]
Detect["Route: /api/detect-face<br/>routes/face_detection.py"]
Verify["Route: /api/verify-person<br/>routes/face_verification.py"]
Images["Utils: image_utils.py"]
Models["Utils: model_utils.py"]
Client --> App
App --> Resize
App --> Detect
App --> Verify
Resize --> Images
Detect --> Images
Detect --> Models
Verify --> Images
Verify --> Models
```

**Diagram sources**
- [main.py:28-51](file://backend/main.py#L28-L51)
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [face_verification.py:97-228](file://backend/routes/face_verification.py#L97-L228)
- [image_utils.py:10-136](file://backend/utils/image_utils.py#L10-L136)
- [model_utils.py:12-189](file://backend/utils/model_utils.py#L12-L189)

## Detailed Component Analysis

### POST /api/resize-image
- Purpose: Resize an uploaded image to specified width and height
- Authentication: Not required
- Request
  - Method: POST
  - URL: /api/resize-image
  - Content-Type: multipart/form-data
  - Body fields:
    - file: Image file (allowed types: image/jpeg, image/png, image/webp, image/gif, image/bmp)
    - width: Target width in pixels (positive integer)
    - height: Target height in pixels (positive integer)
- Response
  - Success: 200 OK with JSON containing:
    - success: Boolean
    - message: String
    - original_image_url: String (URL to original image)
    - resized_image_url: String (URL to resized image)
    - original_dimensions: Object with width and height
    - resized_dimensions: Object with width and height
  - Error: 400 Bad Request for invalid file type or invalid dimensions
  - Error: 500 Internal Server Error for processing failures
- Notes
  - Validates dimensions using utility function
  - Uses Pillow for high-quality resizing with LANCZOS resampling
  - Saves original and resized images to outputs directory
  - Returns static URLs for frontend consumption

**Section sources**
- [resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)
- [image_utils.py:50-56](file://backend/utils/image_utils.py#L50-L56)

### POST /api/detect-face
- Purpose: Detect human faces in an uploaded image using YOLOv8-face
- Authentication: Not required
- Request
  - Method: POST
  - URL: /api/detect-face
  - Content-Type: multipart/form-data
  - Body fields:
    - file: Image file (allowed types: image/jpeg, image/png, image/webp, image/bmp)
- Response
  - Success: 200 OK with JSON containing:
    - success: Boolean
    - message: String
    - face_count: Integer
    - original_image_url: String (URL to original image)
    - detection_image_url: String or null (URL to annotated image)
    - cropped_faces: Array of strings (URLs to cropped face images)
    - faces: Array of objects with:
      - face_id: Integer
      - bbox: Array of four integers [x1, y1, x2, y2]
      - confidence: Number (rounded to four decimals)
  - Error: 400 Bad Request for invalid file type
  - Error: 500 Internal Server Error for processing failures
- Notes
  - Draws bounding boxes and crops faces using utilities
  - Returns empty arrays and zero count when no faces detected
  - Annotated image URL is null when no faces are detected

**Section sources**
- [face_detection.py:10-81](file://backend/routes/face_detection.py#L10-L81)
- [image_utils.py:59-129](file://backend/utils/image_utils.py#L59-L129)
- [model_utils.py:92-129](file://backend/utils/model_utils.py#L92-L129)

### POST /api/register-person
- Purpose: Register a person by storing face embeddings generated from uploaded images
- Authentication: Not required
- Request
  - Method: POST
  - URL: /api/register-person
  - Content-Type: multipart/form-data
  - Body fields:
    - name: Person’s name (non-empty string)
    - files: Array of image files (allowed types: image/jpeg, image/png, image/webp, image/bmp)
- Response
  - Success: 200 OK with JSON containing:
    - success: Boolean
    - message: String
    - name: String (person’s name)
    - total_embeddings: Integer (total embeddings stored for the person)
    - new_embeddings_added: Integer (count of newly added embeddings)
    - registered_persons: Array of strings (names of all registered persons)
  - Error: 400 Bad Request for invalid name or invalid file type
  - Error: 400 Bad Request when no valid face is found in uploaded images
  - Error: 500 Internal Server Error for processing failures
- Notes
  - Stores embeddings in data/embeddings.json
  - Generates embeddings using InsightFace or HOG fallback
  - Updates image_count for the person
  - Returns list of all registered persons

**Section sources**
- [face_verification.py:29-95](file://backend/routes/face_verification.py#L29-L95)
- [model_utils.py:132-168](file://backend/utils/model_utils.py#L132-L168)
- [image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)

### POST /api/verify-person
- Purpose: Verify/identify persons in an uploaded image using YOLOv8 for detection and embeddings for matching
- Authentication: Not required
- Request
  - Method: POST
  - URL: /api/verify-person
  - Content-Type: multipart/form-data
  - Body fields:
    - file: Image file (allowed types: image/jpeg, image/png, image/webp, image/bmp)
    - threshold: Matching confidence threshold (float, default 0.5, range 0–1)
- Response
  - Success: 200 OK with JSON containing:
    - success: Boolean
    - message: String
    - original_image_url: String (URL to original image)
    - detection_image_url: String or null (URL to annotated image)
    - person_count: Integer
    - face_count: Integer
    - identified_persons: Array of objects with:
      - face_id: Integer
      - bbox: Array of four integers [x1, y1, x2, y2]
      - identified_as: String (name or "Unknown Person")
      - confidence: Number (rounded to four decimals)
      - is_known: Boolean (true if match meets threshold)
    - registered_persons: Array of strings (names of registered persons)
  - Error: 400 Bad Request for invalid file type
  - Error: 500 Internal Server Error for processing failures
- Notes
  - Uses YOLOv8 for person and face detection
  - Generates face embeddings and compares with registered persons using cosine similarity
  - Labels unknown faces as "Unknown Person" when similarity is below threshold
  - Annotated image URL is null when no detections are present

**Section sources**
- [face_verification.py:97-228](file://backend/routes/face_verification.py#L97-L228)
- [model_utils.py:68-129](file://backend/utils/model_utils.py#L68-L129)
- [model_utils.py:171-189](file://backend/utils/model_utils.py#L171-L189)
- [image_utils.py:59-101](file://backend/utils/image_utils.py#L59-L101)

### GET /api/registered-persons
- Purpose: Retrieve the list of all registered persons
- Authentication: Not required
- Request
  - Method: GET
  - URL: /api/registered-persons
- Response
  - Success: 200 OK with JSON containing:
    - success: Boolean
    - persons: Array of objects with:
      - name: String
      - embedding_count: Integer (stored image count)
    - total: Integer (total number of registered persons)
  - Error: 500 Internal Server Error for processing failures

**Section sources**
- [face_verification.py:230-244](file://backend/routes/face_verification.py#L230-L244)

### DELETE /api/registered-persons/{name}
- Purpose: Delete a registered person by name
- Authentication: Not required
- Request
  - Method: DELETE
  - URL: /api/registered-persons/{name}
  - Path parameter: name (string)
- Response
  - Success: 200 OK with JSON containing:
    - success: Boolean
    - message: String
    - remaining_persons: Array of strings (names of remaining registered persons)
  - Error: 404 Not Found when person is not found
  - Error: 500 Internal Server Error for processing failures

**Section sources**
- [face_verification.py:247-262](file://backend/routes/face_verification.py#L247-L262)

### GET /api/health
- Purpose: Health check endpoint
- Authentication: Not required
- Request
  - Method: GET
  - URL: /api/health
- Response
  - Success: 200 OK with JSON containing:
    - status: String ("healthy")
    - modules: Object indicating module statuses
- Error: 500 Internal Server Error for processing failures

**Section sources**
- [main.py:64-75](file://backend/main.py#L64-L75)

## Dependency Analysis
The backend relies on external libraries for AI models and image processing:
- FastAPI for routing and ASGI server
- Ultralytics YOLO for object detection
- InsightFace for face embeddings
- OpenCV and Pillow for image processing
- Numpy for numerical operations

```mermaid
graph TB
FastAPI["FastAPI"]
Ultralytics["Ultralytics YOLO"]
InsightFace["InsightFace"]
OpenCV["OpenCV"]
Pillow["Pillow"]
Numpy["Numpy"]
FastAPI --> Ultralytics
FastAPI --> InsightFace
FastAPI --> OpenCV
FastAPI --> Pillow
FastAPI --> Numpy
```

**Diagram sources**
- [requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [model_utils.py:12-65](file://backend/utils/model_utils.py#L12-L65)
- [image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)

**Section sources**
- [requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [README.md:104-131](file://README.md#L104-L131)

## Performance Considerations
- Lazy loading of AI models reduces startup time and memory usage
- Embeddings are cached in memory during runtime; persistence occurs on disk
- Image processing uses efficient libraries (Pillow, OpenCV) with high-quality resampling
- Threshold tuning affects verification speed and accuracy trade-offs
- Static file serving minimizes application overhead for image delivery

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Invalid file type errors: Ensure uploads use allowed MIME types
- Dimension validation errors: Confirm width and height are positive and within limits
- No faces detected: Use clearer images with frontal faces
- Model download delays: First-time usage may trigger model downloads
- Unknown person labels: Lower threshold or improve registered person images

**Section sources**
- [resize.py:20-32](file://backend/routes/resize.py#L20-L32)
- [face_detection.py:23-29](file://backend/routes/face_detection.py#L23-L29)
- [face_verification.py:108-114](file://backend/routes/face_verification.py#L108-L114)
- [image_utils.py:50-56](file://backend/utils/image_utils.py#L50-L56)

## Conclusion
The Face Verification System backend provides a robust set of APIs for image resizing, face detection, and person verification. It integrates AI models efficiently, manages file uploads and outputs, and exposes clear endpoints for frontend consumption. The modular design and utility functions ensure maintainability and scalability.

[No sources needed since this section summarizes without analyzing specific files]