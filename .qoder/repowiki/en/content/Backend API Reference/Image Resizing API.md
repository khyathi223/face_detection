# Image Resizing API

<cite>
**Referenced Files in This Document**
- [backend/routes/resize.py](file://backend/routes/resize.py)
- [backend/utils/image_utils.py](file://backend/utils/image_utils.py)
- [backend/main.py](file://backend/main.py)
- [backend/requirements.txt](file://backend/requirements.txt)
- [frontend/src/services/api.js](file://frontend/src/services/api.js)
- [frontend/src/pages/ImageResizer.jsx](file://frontend/src/pages/ImageResizer.jsx)
- [frontend/src/components/DragDropUpload.jsx](file://frontend/src/components/DragDropUpload.jsx)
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
10. [Appendices](#appendices)

## Introduction
This document provides comprehensive API documentation for the Image Resizing endpoint. It covers the POST /api/resize-image endpoint, including multipart form data requirements, file upload handling, dimension validation, and response formats. The documentation also details request parameters, validation rules, error handling scenarios, successful response structure, practical usage examples, common error messages, and integration patterns with the frontend drag-and-drop upload system.

## Project Structure
The Image Resizing API is part of a larger full-stack application with separate frontend and backend components. The backend is built with FastAPI and handles image processing utilities, while the frontend provides a React-based interface with drag-and-drop upload capabilities.

```mermaid
graph TB
subgraph "Frontend"
FE_API["API Service<br/>(api.js)"]
FE_PAGE["Image Resizer Page<br/>(ImageResizer.jsx)"]
FE_UPLOAD["Drag & Drop Upload<br/>(DragDropUpload.jsx)"]
end
subgraph "Backend"
BE_APP["FastAPI App<br/>(main.py)"]
BE_ROUTE["Resize Route<br/>(routes/resize.py)"]
BE_UTILS["Image Utils<br/>(utils/image_utils.py)"]
end
subgraph "Static Files"
UPLOADS["/uploads<br/>(Uploaded Images)"]
OUTPUTS["/outputs<br/>(Processed Images)"]
end
FE_PAGE --> FE_API
FE_UPLOAD --> FE_PAGE
FE_API --> BE_APP
BE_APP --> BE_ROUTE
BE_ROUTE --> BE_UTILS
BE_APP --> UPLOADS
BE_APP --> OUTPUTS
```

**Diagram sources**
- [backend/main.py:44-46](file://backend/main.py#L44-L46)
- [backend/routes/resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [frontend/src/services/api.js:28-38](file://frontend/src/services/api.js#L28-L38)

**Section sources**
- [README.md:16-62](file://README.md#L16-L62)
- [backend/main.py:13-16](file://backend/main.py#L13-L16)

## Core Components
The Image Resizing API consists of several key components working together to process image resizing requests:

### Backend Route Handler
The primary endpoint is implemented as a FastAPI route that accepts multipart form data containing the image file and target dimensions.

### Image Processing Utilities
A dedicated utility module handles file saving, image resizing with high-quality interpolation, and dimension validation.

### Frontend Integration
The React frontend provides a complete user interface with drag-and-drop upload, real-time preview, and responsive design.

**Section sources**
- [backend/routes/resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [backend/utils/image_utils.py:10-47](file://backend/utils/image_utils.py#L10-L47)
- [frontend/src/pages/ImageResizer.jsx:10-186](file://frontend/src/pages/ImageResizer.jsx#L10-L186)

## Architecture Overview
The Image Resizing API follows a clean separation of concerns with clear boundaries between frontend presentation, backend processing, and file storage systems.

```mermaid
sequenceDiagram
participant Client as "Client Browser"
participant API as "API Service"
participant Route as "Resize Route"
participant Utils as "Image Utils"
participant FS as "File System"
Client->>API : POST /api/resize-image (multipart/form-data)
API->>Route : Forward request with file, width, height
Route->>Route : Validate file type (image/jpeg, png, webp, gif, bmp)
Route->>Route : Validate dimensions (positive, <= 10000px)
Route->>Utils : save_upload_file(file)
Utils->>FS : Write uploaded file to /uploads
Utils-->>Route : Return file path
Route->>Utils : resize_image(path, width, height)
Utils->>FS : Resize with Pillow LANCZOS
Utils-->>Route : Return dimensions and filenames
Route->>Route : Build URLs for /uploads and /outputs
Route-->>API : JSON response with URLs and dimensions
API-->>Client : Success response
Note over Route,Utils : Error handling for invalid types/dimensions
Note over Utils,FS : File system operations with proper cleanup
```

**Diagram sources**
- [backend/routes/resize.py:20-31](file://backend/routes/resize.py#L20-L31)
- [backend/utils/image_utils.py:10-47](file://backend/utils/image_utils.py#L10-L47)
- [backend/main.py:44-46](file://backend/main.py#L44-L46)

## Detailed Component Analysis

### API Endpoint Definition
The POST /api/resize-image endpoint accepts multipart form data with three required parameters:

#### Request Parameters
- **file** (required): Image file to resize (UploadFile)
- **width** (required): Target width in pixels (int)
- **height** (required): Target height in pixels (int)

#### Multipart Form Data Requirements
The frontend sends data as multipart/form-data with the following field names:
- `file`: The image file content
- `width`: Integer width value
- `height`: Integer height value

#### File Type Validation
The backend validates uploaded files against an allowed list of MIME types:
- image/jpeg
- image/png  
- image/webp
- image/gif
- image/bmp

#### Dimension Validation Rules
Dimensions must satisfy the following constraints:
- Must be positive integers (> 0)
- Cannot exceed 10000 pixels in either dimension
- Width and height are validated independently

**Section sources**
- [backend/routes/resize.py:11-13](file://backend/routes/resize.py#L11-L13)
- [backend/routes/resize.py:21-26](file://backend/routes/resize.py#L21-L26)
- [backend/routes/resize.py:28-31](file://backend/routes/resize.py#L28-L31)
- [backend/utils/image_utils.py:50-56](file://backend/utils/image_utils.py#L50-L56)

### Backend Implementation Details

#### File Upload Handling
The file upload process includes:
- Unique filename generation using UUID
- Automatic directory creation for uploads
- Binary content writing to disk
- Path resolution for subsequent processing

#### Image Resizing Process
The resizing operation uses high-quality interpolation:
- Pillow library with LANCZOS resampling for optimal quality
- Maintains aspect ratio during processing
- Saves output with 95% quality compression
- Generates descriptive filenames indicating dimensions

#### Response Structure
Successful responses include comprehensive metadata:
- `success`: Boolean flag indicating operation status
- `message`: Human-readable status description
- `original_image_url`: URL to the original uploaded image
- `resized_image_url`: URL to the processed resized image
- `original_dimensions`: Width and height of the original image
- `resized_dimensions`: Width and height of the resized image

**Section sources**
- [backend/utils/image_utils.py:10-21](file://backend/utils/image_utils.py#L10-L21)
- [backend/utils/image_utils.py:24-47](file://backend/utils/image_utils.py#L24-L47)
- [backend/routes/resize.py:45-52](file://backend/routes/resize.py#L45-L52)

### Frontend Integration Components

#### Drag-and-Drop Upload System
The frontend provides a robust upload interface with:
- Visual drag-and-drop feedback
- Real-time image preview
- File type filtering (image/*)
- Multiple file support capability
- Responsive design for all devices

#### API Service Integration
The frontend API service handles:
- Base URL configuration (http://localhost:8000)
- Multipart form data construction
- Request/response interceptors
- Error message propagation
- Image URL resolution

#### User Interface Components
The Image Resizer page includes:
- Dimension input validation with real-time feedback
- Loading states during processing
- Result cards displaying original and resized images
- Success/error toast notifications
- Responsive grid layout for results

**Section sources**
- [frontend/src/components/DragDropUpload.jsx:5-104](file://frontend/src/components/DragDropUpload.jsx#L5-L104)
- [frontend/src/services/api.js:28-38](file://frontend/src/services/api.js#L28-L38)
- [frontend/src/pages/ImageResizer.jsx:19-61](file://frontend/src/pages/ImageResizer.jsx#L19-L61)

### Error Handling and Validation

#### Backend Error Scenarios
- Invalid file type: Returns HTTP 400 with allowed types list
- Invalid dimensions: Returns HTTP 400 with validation message
- Processing errors: Returns HTTP 500 with error details
- File system errors: Returns HTTP 500 with error details

#### Frontend Error Handling
- Client-side validation prevents invalid submissions
- Toast notifications provide user feedback
- Loading states prevent duplicate submissions
- Graceful error recovery and user guidance

**Section sources**
- [backend/routes/resize.py:23-26](file://backend/routes/resize.py#L23-L26)
- [backend/routes/resize.py:31](file://backend/routes/resize.py#L31)
- [backend/routes/resize.py:54-55](file://backend/routes/resize.py#L54-L55)
- [frontend/src/pages/ImageResizer.jsx:32-49](file://frontend/src/pages/ImageResizer.jsx#L32-L49)

## Dependency Analysis

### Backend Dependencies
The image resizing functionality relies on several key libraries:

```mermaid
graph TB
subgraph "Core Framework"
FASTAPI["FastAPI 0.104.1"]
UVICORN["Uvicorn 0.24.0"]
end
subgraph "Image Processing"
PIl["Pillow 10.1.0"]
OPENCV["OpenCV 4.8.1.78"]
NUMPY["NumPy 1.24.3"]
end
subgraph "Utilities"
MULTIPART["python-multipart 0.0.6"]
PYDANTIC["Pydantic 2.5.2"]
AIOFILES["aiofiles 23.2.1"]
end
subgraph "AI Integration"
ULTRALYTICS["ultralytics 8.1.0"]
INSIGHTFACE["insightface 0.7.3"]
ONNX["onnxruntime 1.16.3"]
end
FASTAPI --> PIl
FASTAPI --> OPENCV
FASTAPI --> MULTIPART
FASTAPI --> PYDANTIC
FASTAPI --> AIOFILES
FASTAPI --> ULTRALYTICS
FASTAPI --> INSIGHTFACE
FASTAPI --> ONNX
```

**Diagram sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)

### Component Dependencies
The image resizing system demonstrates clear separation of concerns:

```mermaid
graph LR
subgraph "Frontend Layer"
API_CLIENT["API Client<br/>(api.js)"]
PAGE_COMPONENT["Page Component<br/>(ImageResizer.jsx)"]
UPLOAD_COMPONENT["Upload Component<br/>(DragDropUpload.jsx)"]
end
subgraph "Backend Layer"
MAIN_APP["Main App<br/>(main.py)"]
RESIZE_ROUTE["Resize Route<br/>(routes/resize.py)"]
IMAGE_UTILS["Image Utils<br/>(utils/image_utils.py)"]
end
subgraph "Infrastructure"
STATIC_UPLOADS["Static Files: /uploads"]
STATIC_OUTPUTS["Static Files: /outputs"]
end
PAGE_COMPONENT --> API_CLIENT
UPLOAD_COMPONENT --> PAGE_COMPONENT
API_CLIENT --> MAIN_APP
MAIN_APP --> RESIZE_ROUTE
RESIZE_ROUTE --> IMAGE_UTILS
MAIN_APP --> STATIC_UPLOADS
MAIN_APP --> STATIC_OUTPUTS
```

**Diagram sources**
- [backend/main.py:44-46](file://backend/main.py#L44-L46)
- [backend/routes/resize.py:9-56](file://backend/routes/resize.py#L9-L56)
- [frontend/src/services/api.js:28-38](file://frontend/src/services/api.js#L28-L38)

**Section sources**
- [backend/requirements.txt:1-13](file://backend/requirements.txt#L1-L13)
- [backend/main.py:44-46](file://backend/main.py#L44-L46)

## Performance Considerations

### Image Processing Performance
- **Quality vs Speed**: Uses LANCZOS resampling for optimal quality but requires more processing time
- **Memory Management**: Processes images in memory-efficient manner using streaming reads
- **File Size Limits**: No explicit file size limits in current implementation
- **Concurrent Processing**: Single-threaded processing may limit concurrent users

### Network Optimization
- **Multipart Form Data**: Efficient binary transfer without base64 encoding overhead
- **Static File Serving**: Direct file serving reduces application overhead
- **Response Caching**: No caching implemented for dynamic image processing

### Scalability Recommendations
- Implement rate limiting for API endpoints
- Add configurable file size limits
- Consider asynchronous processing for large images
- Implement CDN for static image delivery
- Add image format conversion options

## Troubleshooting Guide

### Common Error Scenarios

#### File Type Validation Errors
**Symptoms**: HTTP 400 error with invalid file type message
**Causes**: 
- Unsupported file format
- Corrupted file headers
- Incorrect MIME type detection
**Solutions**:
- Verify file extension matches content
- Convert to supported formats (JPEG, PNG, WebP, GIF, BMP)
- Check file integrity and headers

#### Dimension Validation Errors  
**Symptoms**: HTTP 400 error with dimension validation message
**Causes**:
- Non-positive integer values
- Values exceeding 10000 pixels
- Non-numeric input
**Solutions**:
- Ensure width and height are positive integers
- Keep dimensions within 1-10000 pixel range
- Use numeric input fields with proper validation

#### Processing Errors
**Symptoms**: HTTP 500 error with processing failure message
**Causes**:
- Insufficient disk space
- Permission issues with file directories
- Memory allocation failures
- Corrupted image files
**Solutions**:
- Check available disk space
- Verify write permissions for uploads/outputs directories
- Restart application server
- Re-upload corrupted files

#### Frontend Integration Issues
**Symptoms**: No response or error messages in UI
**Causes**:
- CORS configuration issues
- API base URL misconfiguration
- Network connectivity problems
- Component unmounting during processing
**Solutions**:
- Verify backend CORS settings allow frontend origin
- Check API_BASE_URL matches backend address
- Ensure network connectivity between frontend and backend
- Implement proper loading state management

**Section sources**
- [backend/routes/resize.py:23-26](file://backend/routes/resize.py#L23-L26)
- [backend/routes/resize.py:31](file://backend/routes/resize.py#L31)
- [backend/routes/resize.py:54-55](file://backend/routes/resize.py#L54-L55)
- [frontend/src/pages/ImageResizer.jsx:32-49](file://frontend/src/pages/ImageResizer.jsx#L32-L49)

## Conclusion
The Image Resizing API provides a robust, well-structured solution for image processing with clear validation, comprehensive error handling, and excellent frontend integration. The implementation demonstrates good separation of concerns with FastAPI backend, React frontend, and organized file management. The system supports high-quality image resizing with proper validation and user-friendly feedback mechanisms.

Key strengths include:
- Clear API contract with well-defined parameters
- Comprehensive validation at both frontend and backend levels
- High-quality image processing using industry-standard libraries
- Excellent user experience with drag-and-drop upload and real-time feedback
- Proper error handling and user notification system

Areas for potential improvement include adding file size limits, implementing asynchronous processing for large images, and adding response caching for frequently accessed results.

## Appendices

### API Usage Examples

#### Basic Usage Example
```javascript
// Frontend JavaScript example
const file = document.getElementById('fileInput').files[0];
const width = 800;
const height = 600;

try {
  const result = await resizeImage(file, width, height);
  console.log('Success:', result);
  // Access result.original_image_url and result.resized_image_url
} catch (error) {
  console.error('Error:', error.message);
}
```

#### Expected Response Format
```json
{
  "success": true,
  "message": "Image resized successfully",
  "original_image_url": "/uploads/abc123def456.png",
  "resized_image_url": "/outputs/photo_resized_800x600.png",
  "original_dimensions": {
    "width": 1920,
    "height": 1080
  },
  "resized_dimensions": {
    "width": 800,
    "height": 600
  }
}
```

### Integration Patterns

#### Drag-and-Drop Upload Integration
The frontend drag-and-drop system integrates seamlessly with the API:
- Supports multiple file uploads
- Provides real-time preview
- Handles file type validation
- Manages upload progress
- Displays appropriate error messages

#### Error Message Reference
Common error messages returned by the API:
- "Invalid file type: {content_type}. Allowed: {types}"
- "Width and height must be positive integers"
- "Dimensions cannot exceed 10000 pixels"
- "Error resizing image: {error_details}"

**Section sources**
- [frontend/src/services/api.js:28-38](file://frontend/src/services/api.js#L28-L38)
- [frontend/src/pages/ImageResizer.jsx:19-61](file://frontend/src/pages/ImageResizer.jsx#L19-L61)
- [backend/routes/resize.py:23-26](file://backend/routes/resize.py#L23-L26)